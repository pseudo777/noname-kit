// src/lib/core/cards/scrolls.ts
import type { CardDefinition } from '../types';
import { LIGHTNING_SKILL } from '../skills/tricks';
import { skillRegistry } from '../managers/SkillRegistry';

// 这一步很重要：先把技能注册进去
skillRegistry.register(LIGHTNING_SKILL);

export const LIGHTNING: CardDefinition = {
	name: 'lightning',
	displayName: '闪电',
	type: 'scroll',
	// 延时锦囊通常有个 subtype 标记
	// subtype: "delayed",
	description: '放在判定区...',

	// 使用逻辑：不是立即生效，而是放到判定区
	execute: async (ctx, targets) => {
		const user = ctx.player!;
		const card = ctx.data.card;

		// 闪电也是不能对自己用的，但它直接挂自己头上，所以不需要 targets
		// 或者规则是：对自己使用

		user.addToJudgeArea(ctx.game, card, 'lightning_skill');
	}
};
