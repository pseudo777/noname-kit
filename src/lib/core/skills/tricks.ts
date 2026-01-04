// src/lib/core/skills/tricks.ts
import type { SkillDefinition } from '../types';
import { Logger } from '../kernel/Logger';

export const LIGHTNING_SKILL: SkillDefinition = {
	name: 'lightning_skill',
	displayName: '闪电判定',
	description: '判定阶段进行判定：若为黑桃2~9则造成3点雷电伤害，否则移动到下家。',

	trigger: {
		PhaseStart: async (ctx, owner) => {
			// 1. 只有在判定阶段触发
			if (ctx.data.phase !== 'judge') return;

			// 2. 只有当前回合是自己的时候才触发！！！
			// 这一行可以防止 P1 回合时，P2 拿到闪电也跟着瞎起哄
			if (ctx.player !== owner) return;

			// 3. 检查拥有者判定区里有没有闪电牌
			const lightningCard = owner.judgeArea.find((c) => c.name === 'lightning');
			if (!lightningCard) return; // 容错：虽然有技能，但牌没了

			Logger.info(`⚡️ ${owner.id} 进行【闪电】判定`);

			// 3. 执行判定
			const judgeCard = await ctx.game.judge(owner);

			// 4. 检查结果 (黑桃 2~9)
			const isSpade = judgeCard.suit === 'spade';
			const isHit = isSpade && judgeCard.point >= 2 && judgeCard.point <= 9;

			if (isHit) {
				Logger.info('💥 闪电炸了！');
				// 造成 3 点伤害 (雷属性这里先用 normal 代替，或者扩展 damage 逻辑)
				await ctx.game.events.emit('Damage', {
					game: ctx.game,
					player: owner,
					data: { amount: 3, source: undefined, type: 'thunder' }
				});

				// 弃置闪电牌
				owner.removeFromJudgeArea(lightningCard, 'lightning_skill');
				ctx.game.deck.discard([lightningCard]);
			} else {
				Logger.info('💨 闪电未命中，移动到下家');
				// 移动逻辑
				const nextPlayer = ctx.game.getNextPlayer(owner);

				// 从当前玩家移除
				owner.removeFromJudgeArea(lightningCard, 'lightning_skill');

				// 加入下家
				nextPlayer.addToJudgeArea(ctx.game, lightningCard, 'lightning_skill');
			}
		}
	}
};
