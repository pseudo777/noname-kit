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

		Logger.info(`🗡️ [杀] 的效果指向 -> ${target.id}`);

		// 标准流程：
		// 1. 询问目标是否出【闪】(Headless 模式下这一步比较难模拟，我们先跳过，直接造成伤害)
		// 2. 只有没闪避才造成伤害

		// 简化版：直接造成伤害
		// 我们需要触发 Damage 事件
		await game.events.emit('Damage', {
			game,
			player: target, // 受伤的是目标
			data: {
				amount: 1,
				source: source, // 伤害来源是出牌者
				card: ctx.data?.card // 伤害来源的牌
			}
		});
	}
};
