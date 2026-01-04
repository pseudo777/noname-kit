import type { CardDefinition, SkillDefinition } from '../../../core/types';
import { Logger } from '../../../core/kernel/Logger';

// 闪电附带的技能逻辑
// 注意：我们要把这个技能注册进去，通常放在 loadStandardPackage 里统一处理
// 或者在这里导出，然后在 index.ts 里合并
export const LIGHTNING_SKILL: SkillDefinition = {
	name: 'lightning_skill',
	displayName: '闪电判定',
	description: '...',
	trigger: {
		PhaseStart: async (ctx, owner) => {
			if (ctx.data.phase !== 'judge') return;
			if (ctx.player !== owner) return;

			const lightningCard = owner.judgeArea.find((c) => c.name === 'lightning');
			if (!lightningCard) return;

			Logger.info(`⚡️ ${owner.id} 进行【闪电】判定`);
			const judgeCard = await ctx.game.judge(owner);

			const isSpade = judgeCard.suit === 'spade';
			const isHit = isSpade && judgeCard.point >= 2 && judgeCard.point <= 9;

			if (isHit) {
				Logger.info('💥 闪电炸了！');
				await ctx.game.events.emit('Damage', {
					game: ctx.game,
					player: owner,
					data: { amount: 3, type: 'thunder' }
				});
				owner.removeFromJudgeArea(lightningCard, 'lightning_skill');
				ctx.game.deck.discard([lightningCard]);
			} else {
				Logger.info('💨 闪电移动到下家');
				const nextPlayer = ctx.game.getNextPlayer(owner);
				owner.removeFromJudgeArea(lightningCard, 'lightning_skill');
				nextPlayer.addToJudgeArea(ctx.game, lightningCard, 'lightning_skill');
			}
		}
	}
};

// 闪电卡牌逻辑
export const LIGHTNING: Partial<CardDefinition> = {
	execute: async (ctx) => {
		const user = ctx.player!;
		const card = ctx.data.card;
		user.addToJudgeArea(ctx.game, card, 'lightning_skill');
	}
};
