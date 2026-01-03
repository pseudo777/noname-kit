// src/lib/core/cards/basic.ts
import type { CardDefinition } from '../types';
import { Logger } from '../kernel/Logger';

export const SHA: CardDefinition = {
	name: 'sha',
	displayName: '杀',
	type: 'basic',
	description: '出牌阶段，对你攻击范围内的一名角色使用。',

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
