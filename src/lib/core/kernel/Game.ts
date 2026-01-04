// src/lib/core/kernel/Game.ts
import { EventBus } from './EventBus';
import { Player } from '../entities/Player';
import { Logger } from './Logger';
import { setupDamageRules } from '../rules/damage';
import { PHASE_ORDER, type PhaseName } from '../constants'; // 引入常量
import { cardRegistry } from '../managers/CardRegistry';
import { Deck } from './Deck';
import { generateTestDeck } from '../utils/deckGenerator';
import type { CardInstance } from '../types';
//import type { EventName } from '../types'; // 引入类型

export class Game {
	// 记录当前回合信息
	currentTurnPlayerId: string | null = null;
	currentPhase: PhaseName = 'prepare';

	players: Player[] = [];
	events = new EventBus();
	deck = new Deck();
	winner: Player | null = null; // 记录赢家

	// [新增] 检查游戏是否结束
	checkGameOver(): boolean {
		// 简单逻辑：只剩一个人活着就结束
		const alivePlayers = this.players.filter((p) => p.hp > 0);

		if (alivePlayers.length <= 1) {
			this.winner = alivePlayers[0] || null;
			return true;
		}
		return false;
	}

	constructor() {
		// 在构造时就挂载核心规则
		setupDamageRules(this);
	}

	addPlayer(player: Player) {
		this.players.push(player);
	}

	getPlayer(id: string) {
		return this.players.find((p) => p.id === id);
	}

	// 核心流程：开始
	async start() {
		Logger.info('游戏启动...');
		// 初始化牌堆
		// 实际开发中这里会加载 standard_cards.json
		this.deck.init(generateTestDeck(50));
		// 初始化所有玩家的技能监听
		this.players.forEach((p) => p.initSkills(this));
		await this.events.emit('GameStart', { game: this });
		// 游戏循环：简单的轮流行动 (暂不考虑阵亡)
		// 实际开发中这里会是一个 while(!gameOver) 循环
		// 为了测试方便，我们先只跑第一名玩家的一个回合
		const firstPlayer = this.players[0];
		if (firstPlayer) {
			await this.runTurn(firstPlayer);
		}
	}
	// 核心：运行一个完整回合
	async runTurn(player: Player) {
		this.currentTurnPlayerId = player.id;
		Logger.phase(player.id, '回合开始');

		await this.events.emit('TurnStart', { game: this, player });

		for (const phase of PHASE_ORDER) {
			this.currentPhase = phase;
			Logger.phase(player.id, `${phase} 阶段`);

			// 1. 阶段开始事件
			await this.events.emit('PhaseStart', {
				game: this,
				player,
				data: { phase }
			});

			// 2. 处理阶段默认逻辑
			await this.handlePhaseLogic(player, phase);

			// 3. 阶段结束事件
			await this.events.emit('PhaseEnd', {
				game: this,
				player,
				data: { phase }
			});
		}

		Logger.phase(player.id, '回合结束');
		await this.events.emit('TurnEnd', { game: this, player });
	}

	// 处理每个阶段的默认行为
	private async handlePhaseLogic(player: Player, phase: string) {
		switch (phase) {
			case 'draw':
				// 默认摸两张牌
				Logger.info(`${player.id} 执行摸牌逻辑`);
				// 这里调用 player.draw(2)，但我们需要先给 Player 加这个方法
				await this.performDraw(player, 2);
				break;
			case 'play':
				// [修改] 调用 AI 出牌
				await player.aiPlay(this);
				break;
			case 'discard': // [新增] 简单的弃牌逻辑：弃到当前血量
			{
				const toDiscardCount = Math.max(0, player.hand.length - player.hp);
				if (toDiscardCount > 0) {
					const cards = player.hand.splice(0, toDiscardCount);
					this.deck.discard(cards);
					Logger.info(`🗑️ ${player.id} 弃置了 ${cards.length} 张牌`);
				}
				break;
			}
		}
	}

	// 封装摸牌动作，因为"摸牌"也是一个事件
	async performDraw(player: Player, count: number) {
		// 1. 从牌堆拿真实的牌
		const cards = this.deck.draw(count);

		if (cards.length > 0) {
			// 2. 放入玩家手牌
			player.hand.push(...cards);
			Logger.info(`🎴 ${player.id} 摸了 ${cards.length} 张牌`);
		}

		// 3. 触发事件 (供技能监听，如英姿)
		// 注意：data 里现在带上了具体的 cards，方便技能修改或查看
		await this.events.emit('DrawCard', {
			game: this,
			player,
			data: { count, cards }
		});
	}

	// 计算两个玩家之间的距离
	getDistance(from: Player, to: Player): number {
		if (from === to) return 0;

		// 1. 基础物理距离 (简化版：假设按数组索引排列，不做环形处理先)
		let dist = Math.abs(this.players.indexOf(from) - this.players.indexOf(to));
		// 环形修正 (比如 5 人局，1号和5号距离是 1)
		const n = this.players.length;
		if (dist > n / 2) {
			dist = n - dist;
		}

		// 2. 进攻马 (-1马)
		const hasOffHorse = from.equips.some((c) => cardRegistry.get(c.name)?.subtype === 'off_horse');
		if (hasOffHorse) dist = Math.max(1, dist - 1);

		// 3. 防御马 (+1马)
		const hasDefHorse = to.equips.some((c) => cardRegistry.get(c.name)?.subtype === 'def_horse');
		if (hasDefHorse) dist += 1;

		return dist;
	}

	// 判定是否在攻击范围内
	inAttackRange(from: Player, to: Player): boolean {
		const dist = this.getDistance(from, to);
		const range = from.getAttackRange();
		return dist <= range;
	}
	// [核心] 进行一次判定
	async judge(player: Player): Promise<CardInstance> {
		Logger.info(`⚖️ ${player.id} 开始判定...`);

		// 1. 从牌堆顶拿一张
		const cards = this.deck.draw(1);
		if (cards.length === 0) throw new Error('牌堆没牌了，无法判定'); // 理论上 deck.draw 会自动洗牌，这里防万一
		const judgeCard = cards[0];

		Logger.info(`🃏 判定结果：【${judgeCard.suit} ${judgeCard.point}】`);

		// 2. 触发 "Judge" 事件 (这是给司马懿/张角改判的机会)
		// 这里的 data.card 是引用，技能如果修改了 data.card，判定结果就会变
		const ctx = { game: this, player, data: { card: judgeCard } };
		await this.events.emit('Judge', ctx);

		// 3. 最终结果
		const finalCard = ctx.data.card;

		// 4. 判定牌通常进入弃牌堆
		this.deck.discard([finalCard]);

		return finalCard;
	}

	// [新增] 获取下家 (用于闪电移动)
	getNextPlayer(current: Player): Player {
		const idx = this.players.indexOf(current);
		return this.players[(idx + 1) % this.players.length];
	}
}
