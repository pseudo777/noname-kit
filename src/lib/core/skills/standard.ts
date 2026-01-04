// src/lib/core/skills/standard.ts
import type { SkillDefinition } from '../types';
import { Logger } from '../kernel/Logger';

export const YIJI: SkillDefinition = {
	name: 'yiji',
	displayName: '遗计',
	description: '受到伤害后，可以摸两张牌。',

	trigger: {
		// 监听 "Damage" 事件
		Damage: async (ctx, owner) => {
			// 关键判断：只有受伤的人是技能拥有者时，才触发
			// ctx.player 在 Damage 事件中代表“受伤害的人”
			if (ctx.player === owner) {
				Logger.info(`⚡️ ${owner.id} 发动技能【遗计】`);
				// 执行摸牌逻辑
				// 注意：这里演示用，简单 push。正规应该调用 game.performDraw
				await ctx.game.performDraw(owner, 2);
				//
				// owner.hand.push('遗计牌1', '遗计牌2');
			}
		}
	}
};
