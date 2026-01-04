import type { CardDefinition } from '../../../core/types';
import { Logger } from '../../../core/kernel/Logger';

// --- 杀 ---
export const SHA: Partial<CardDefinition> = {
	canUse: (ctx, targets) => {
		const game = ctx.game;
		const user = ctx.player!;
		if (targets.length !== 1) return false;
		const target = targets[0];
		if (user === target) return false;
		if (!game.inAttackRange(user, target)) return false;
		return true;
	},
	execute: async (ctx, targets) => {
		const game = ctx.game;
		const target = targets[0];
		if (!target) return;

		Logger.info(`🗡️ [杀] 指向 -> ${target.id}`);
		// 询问闪
		const response = await target.askForCard(game, (c) => c.name === 'shan');
		if (response) {
			Logger.info(`🛡️ ${target.id} 打出了闪`);
			game.deck.discard([response]); // 闪进弃牌堆
		} else {
			await game.events.emit('Damage', {
				game,
				player: target,
				data: { amount: 1, source: ctx.player, card: ctx.data?.card }
			});
		}
	}
};

// --- 闪 ---
export const SHAN: Partial<CardDefinition> = {
	// 闪通常是被动响应，canUse 默认返回 false (不能主动用)
	execute: async () => {}
};

// --- 桃 ---
export const TAO: Partial<CardDefinition> = {
	canUse: (ctx, targets) => {
		const user = ctx.player!;
		// 只能对自己用
		if (targets.length > 0 && targets[0] !== user) return false;
		return user.hp < user.maxHp;
	},
	execute: async (ctx, targets) => {
		const target = targets[0] || ctx.player!;
		await ctx.game.events.emit('Recover', {
			game: ctx.game,
			player: target,
			data: { amount: 1, source: ctx.player }
		});
	}
};
