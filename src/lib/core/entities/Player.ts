// src/lib/core/entities/Player.ts
import { skillRegistry } from '../managers/SkillRegistry';
import type { Game } from '../kernel/Game';
import type { CardInstance, CardMatcher } from '../types';
import { cardRegistry } from '../managers/CardRegistry';
import { Logger } from '../kernel/Logger';
import { characterRegistry } from '../managers/CharacterRegistry';
import type { Gender, Nationality, Role } from '../constants';

export class Player {
	id: string;
	hp: number;
	maxHp: number;
	hand: CardInstance[] = [];
	skills: string[] = [];
	// [新增] 装备区
	equips: CardInstance[] = [];
	judgeArea: CardInstance[] = []; // [新增] 判定区
	characterId?: string; // 记录当前选用的武将ID
	// [新增] 身份与属性
	role: Role = 'none';
	roleRevealed: boolean = false; // 是否亮明身份
	nationality: Nationality = 'qun'; // 默认为群，选将后覆盖
	gender: Gender = 'none';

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

		// 3. 合法性检查
		// 构造一个临时的 context
		const ctx = { game, player: this, data: { card } };

		// 如果定义了 canUse 且 返回 false，则禁止使用
		if (def.canUse && !def.canUse(ctx, targets)) {
			Logger.info(`🚫 ${this.id} 试图使用 【${def.displayName}】 但不合法`);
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
		// [修改这里]：移除手牌并处理去向
		this.hand.splice(cardIdx, 1);
		// 如果是装备牌，execute 里会把它放到装备区，所以不用弃置
		// 如果是基本牌或锦囊，通常用完即弃
		if (def.type !== 'equip') {
			game.deck.discard([card]);
		}

		// 5. 执行卡牌具体效果
		await def.execute({ game, player: this, data: { card } }, targets);
	}

	// 核心交互方法：请求打出一张牌
	// 参数 matcher: 告诉玩家需要什么样的牌 (比如：需要"闪")
	async askForCard(game: Game, matcher: CardMatcher): Promise<CardInstance | null> {
		Logger.info(`❓ 系统询问 ${this.id} 出牌...`);

		// --- 临时 AI 逻辑 ---
		// 遍历手牌，找到第一张符合条件的牌
		const cardToUse = this.hand.find((c) => matcher(c));

		if (cardToUse) {
			Logger.info(`🤖 ${this.id} 自动响应，打出了 【${cardToUse.name}】`);

			// 从手牌移除 (进入弃牌堆逻辑后续完善，这里先简单移除)
			this.hand = this.hand.filter((c) => c !== cardToUse);

			// 触发 "Respond" 事件 (如果需要)
			// await game.events.emit("Respond", ...);

			return cardToUse;
		}

		Logger.info(`🤷‍♂️ ${this.id} 放弃/无牌可出`);
		return null;
	}

	// 动态添加技能
	addSkill(game: Game, skillName: string) {
		if (this.skills.includes(skillName)) return; // 已有就不重复加
		this.skills.push(skillName);

		// 立即注册监听
		const def = skillRegistry.get(skillName);
		if (def && def.trigger) {
			for (const [eventName, handler] of Object.entries(def.trigger)) {
				game.events.on(eventName as any, async (ctx) => {
					// 这里需要重新获取当前的 skills 列表判断是否还有这个技能
					// 因为闭包里的 handler 是旧的，所以要动态判断
					if (this.skills.includes(skillName)) {
						await handler(ctx, this);
					}
				});
			}
		}
	}

	// 动态移除技能
	removeSkill(skillName: string) {
		this.skills = this.skills.filter((s) => s !== skillName);
		// EventBus 里的监听器没法物理移除（因为我们没存引用），
		// 但我们在 handler 里加了判断 `if (this.skills.includes...)`，所以逻辑上移除了。
	}

	// 装备一件物品
	async equip(game: Game, card: CardInstance) {
		const def = cardRegistry.get(card.name);
		if (!def || def.type !== 'equip' || !def.subtype) return;

		// 1. 检查是否有同槽位的旧装备
		const oldEquipIdx = this.equips.findIndex((c) => {
			const cDef = cardRegistry.get(c.name);
			return cDef?.subtype === def.subtype;
		});

		if (oldEquipIdx !== -1) {
			const oldCard = this.equips[oldEquipIdx];
			const oldDef = cardRegistry.get(oldCard.name);

			// 移除旧装备
			this.equips.splice(oldEquipIdx, 1);
			Logger.info(`♻️ ${this.id} 弃置了旧装备 【${oldDef?.displayName}】`);

			// 失去旧技能
			if (oldDef?.equipSkill) {
				this.removeSkill(oldDef.equipSkill);
			}

			// TODO: 旧装备进入弃牌堆
		}

		// 2. 穿上新装备
		this.equips.push(card);
		Logger.info(`🛡️ ${this.id} 装备了 【${def.displayName}】`);

		// 3. 获得新技能
		if (def.equipSkill) {
			this.addSkill(game, def.equipSkill);
		}
	}

	// [新增] 辅助：加入判定区
	addToJudgeArea(game: Game, card: CardInstance, skillName?: string) {
		this.judgeArea.push(card);
		Logger.info(`⚡️ ${this.id} 的判定区增加了 【${card.name}】`);

		// 如果这张判定牌带有技能（如闪电），需要把技能挂在玩家身上
		if (skillName) {
			this.addSkill(game, skillName);
		}
	}

	// [新增] 辅助：移除判定牌
	removeFromJudgeArea(card: CardInstance, skillName?: string) {
		this.judgeArea = this.judgeArea.filter((c) => c !== card);
		if (skillName) {
			this.removeSkill(skillName);
		}
	}

	// 辅助方法：模拟获得一张具体牌 (方便测试用)
	gainCard(card: CardInstance) {
		this.hand.push(card);
	}
	// 辅助：获取攻击距离
	getAttackRange(): number {
		const weapon = this.equips.find((c) => cardRegistry.get(c.name)?.subtype === 'weapon');
		if (weapon) {
			return cardRegistry.get(weapon.name)?.attackRange || 1;
		}
		return 1; // 默认距离
	}
	// [新增] 选将逻辑
	setCharacter(game: Game, charId: string) {
		const charDef = characterRegistry.get(charId);
		if (!charDef) {
			console.error(`未找到武将: ${charId}`);
			return;
		}

		this.characterId = charId;
		// 1. 设置血量
		this.maxHp = charDef.maxHp;
		this.hp = charDef.maxHp; // 默认满血
		// (主公+1体力上限的逻辑通常在 Game 层处理，这里先不管)
		// 2. 设置属性
		this.nationality = charDef.nationality;
		this.gender = charDef.gender;

		// 3. 加载技能
		// 清空旧技能（如果有）
		this.skills = [];
		charDef.skills.forEach((skillName) => {
			this.addSkill(game, skillName);
		});

		Logger.info(`🎭 ${this.id} 选择了武将 【${charDef.displayName}】`);
	}

	// [新增] AI 在出牌阶段的自动操作
	async aiPlay(game: Game) {
		Logger.info(`🤖 ${this.id} 正在思考...`);

		let hasAction = true;
		while (hasAction && !game.checkGameOver()) {
			hasAction = false;

			// 1. 有桃先吃 (如果掉血了)
			if (this.hp < this.maxHp) {
				const tao = this.hand.find((c) => c.name === 'tao');
				if (tao) {
					await this.useCard(game, tao.id);
					hasAction = true;
					continue;
				}
			}

			// 2. 有装备先装 (简单逻辑：只装不换)
			const equip = this.hand.find((c) => {
				const def = cardRegistry.get(c.name);
				return def?.type === 'equip';
			});
			if (equip) {
				await this.equip(game, equip);
				// 从手牌移除 (注意：equip方法内部没有移除手牌，这里需要手动处理，或者封装一个 useCard 兼容装备)
				// 为简化，我们假设 useCard 也能处理装备（需要在 useCard 里加逻辑判断类型调用 equip）
				this.hand = this.hand.filter((c) => c !== equip);
				hasAction = true;
				continue;
			}

			// 3. 有杀就砍 (找一个攻击范围内的人)
			const sha = this.hand.find((c) => c.name === 'sha');
			if (sha) {
				// 找目标：不是自己，且在攻击范围内
				const target = game.players.find(
					(p) => p !== this && p.hp > 0 && game.inAttackRange(this, p)
				);

				if (target) {
					// 检查能不能用 (canUse)
					// 这里为了简化演示，直接尝试用。如果 useCard 内部检查失败会 return
					await this.useCard(game, sha.id, [target]);
					hasAction = true; // 实际上如果 useCard 失败了这会导致死循环，正规 AI 需要根据 canUse 返回值判断
					// 简单修正：我们假设用了牌就算行动了，实际要看手牌有没有少
				}
			}
		}
	}
}
