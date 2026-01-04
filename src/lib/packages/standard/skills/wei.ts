import type { SkillDefinition } from '../../../core/types';
import { Logger } from '../../../core/kernel/Logger';

// 遗计逻辑
export const YIJI: SkillDefinition = {
	name: 'yiji',
	displayName: '遗计', // 这里的 displayName 其实可以省略，因为会从 characters.json 关联读取，但保留也没事
	description: '...',
	trigger: {
		Damage: async (ctx, owner) => {
			if (ctx.player === owner) {
				Logger.info(`⚡️ ${owner.id} 发动技能【遗计】`);
				await ctx.game.performDraw(owner, 2);
			}
		}
	}
};

// 奸雄逻辑 (先写个空的占位)
export const JIANXIONG: SkillDefinition = {
	name: 'jianxiong',
	displayName: '奸雄',
	description: '...',
	trigger: {}
};

// 天妒逻辑 (先写个空的占位)
export const TIANDU: SkillDefinition = {
	name: 'tiandu',
	displayName: '天妒',
	description: '...',
	trigger: {}
};
