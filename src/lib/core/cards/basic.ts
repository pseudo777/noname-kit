// src/lib/core/cards/basic.ts
import type { CardDefinition } from '../types';
import { Logger } from '../kernel/Logger';

export const SHA: CardDefinition = {
	name: 'sha',
	displayName: '杀',
	type: 'basic',
	description: '出牌阶段，对你攻击范围内的一名角色使用。',

	// 限制条件
	canUse: (ctx, targets) => {
		const game = ctx.game;
		const user = ctx.player!;

		// 1. 必须有目标
		if (targets.length !== 1) return false;

		const target = targets[0];

		// 2. 不能杀自己
		if (user === target) return false;

		// 3. 必须在攻击范围内
		// 使用我们在 Game 中刚写的 inAttackRange
		if (!game.inAttackRange(user, target)) {
			Logger.info(`❌ 目标 ${target.id} 不在 ${user.id} 的攻击范围内`);
			return false;
		}

		// 4. (可选) 检查是否受到“乐不思蜀”限制等
		// 5. (可选) 检查每回合使用次数限制 (诸葛连弩除外) -> 这个比较复杂，先略过

		return true;
	},

	execute: async (ctx, targets) => {
		const game = ctx.game;
		const source = ctx.player!;
		const target = targets[0];

		if (!target) return;

		Logger.info(`🗡️ [杀] 指向 -> ${target.id}，正在询问【闪】...`);

		// [核心修改] 询问目标打出闪
		const responseCard = await target.askForCard(game, (card) => card.name === 'shan');

		if (responseCard) {
			// 对方出了闪
			Logger.info(`🛡️ ${target.id} 躲过了攻击！`);
			// 杀被抵消，流程结束
		} else {
			// 对方没出闪
			Logger.info(`💔 ${target.id} 未能躲避，受到伤害`);

			await game.events.emit('Damage', {
				game,
				player: target,
				data: {
					amount: 1,
					source: source,
					card: ctx.data?.card
				}
			});
		}
	}
};

export const SHAN: CardDefinition = {
	name: 'shan',
	displayName: '闪',
	type: 'basic',
	description: '抵消【杀】的效果。',

	// 闪通常是被动打出的，主动使用通常没效果(或者只能在自己回合当废牌出)
	execute: async (ctx, targets) => {
		// 闪的主动逻辑一般为空
		Logger.info(
			`⚠️ ${ctx.player?.id} 主动使用了【闪】，但通常没有效果${targets.length > 0 ? '。' : '！'}`
		);
	}
};

export const TAO: CardDefinition = {
	name: 'tao',
	displayName: '桃',
	type: 'basic',
	description: '目标角色回复1点体力。',

	// 主动使用限制：只能对自己用，且自己没满血
	canUse: (ctx, targets) => {
		const user = ctx.player!;
		// 只能对自己使用 (濒死时的被动使用不走这个检查，走 askForCard 的 matcher)
		if (targets.length > 0 && targets[0] !== user) return false;

		// 满血不能吃桃
		return user.hp < user.maxHp;
	},

	execute: async (ctx, targets) => {
		const game = ctx.game;
		// 目标通常是自己 (除非有技能改变目标，或者濒死救援时指定了被救者)
		// 在濒死救援中，targets[0] 应该是濒死的那个人
		const target = targets[0] || ctx.player!;

		await game.events.emit('Recover', {
			game,
			player: target, // 回血的人
			data: { amount: 1, source: ctx.player, card: ctx.data?.card }
		});
	}
};
