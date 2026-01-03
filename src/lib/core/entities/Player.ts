// src/lib/core/entities/Player.ts
import { skillRegistry } from '../managers/SkillRegistry';
import type { Game } from '../kernel/Game';
import type { CardInstance } from '../types';
import { cardRegistry } from '../managers/CardRegistry';
import { Logger } from '../kernel/Logger';

export class Player {
	id: string;
	hp: number;
	maxHp: number;
	hand: CardInstance[] = [];
	skills: string[] = [];

	constructor(id: string, maxHp: number = 4) {
		this.id = id;
		this.maxHp = maxHp;
		this.hp = maxHp;
	}
	// 只有在游戏开始时，才把技能真正挂载到 EventBus 上
	initSkills(game: Game) {
		this.skills.forEach((skillName) => {
			const def = skillRegistry.get(skillName);
			if (!def || !def.trigger) return;

			// 遍历该技能监听的所有事件
			for (const [eventName, handler] of Object.entries(def.trigger)) {
				// 注册到游戏总线
				// 注意：这里需要把 this (player) 传进去，否则技能不知道是谁发动的
				game.events.on(eventName as any, async (ctx) => {
					await handler(ctx, this);
				});
			}
		});
	}

	// [核心] 主动使用卡牌
	async useCard(game: Game, cardId: string, targets: Player[] = []) {
		// 1. 找牌
		const cardIdx = this.hand.findIndex((c) => c.id === cardId);
		if (cardIdx === -1) {
			console.error(`玩家 ${this.id} 手里没有 ID 为 ${cardId} 的牌`);
			return;
		}
		const card = this.hand[cardIdx];

		// 2. 找定义
		const def = cardRegistry.get(card.name);
		if (!def) {
			console.error(`未知的卡牌定义: ${card.name}`);
			return;
		}

		Logger.info(`🎴 ${this.id} 使用了 【${def.displayName}】 ${card.suit}-${card.point}`);

		// 3. 触发 UseCard 事件 (供技能监听，如无懈可击)
		// 注意：此时牌还没进弃牌堆
		await game.events.emit('UseCard', {
			game,
			player: this,
			data: { card, targets }
		});

		// 4. 结算弃牌 (简单逻辑：从手牌移除)
		// 实际游戏中有些牌可能不进弃牌堆(如装备)，这里先简化
		this.hand.splice(cardIdx, 1);

		// 5. 执行卡牌具体效果
		await def.execute({ game, player: this, data: { card } }, targets);
	}

	// 辅助方法：模拟获得一张具体牌 (方便测试用)
	gainCard(card: CardInstance) {
		this.hand.push(card);
	}
}
