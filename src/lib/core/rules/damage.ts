// src/lib/core/rules/damage.ts
import type { Game } from '../kernel/Game';
import type { GameEventContext } from '../types';
import { Logger } from '../kernel/Logger';

export function setupDamageRules(game: Game) {
	// 监听 "Damage" 事件
	game.events.on('Damage', async (ctx: GameEventContext) => {
		const victim = ctx.player;
		// 这里的 data 需要断言，或者你在 types.ts 里定义具体的 DamageData 接口
		const data = ctx.data as { amount: number; source?: any; type?: string };
		const amount = data.amount || 1;

		if (!victim) return;

		// 1. 触发 "BeforeDamage" (预留给藤甲、仁王盾等防止伤害的技能)
		// await game.events.emit("BeforeDamage", ctx);

		// 2. 实际扣血逻辑
		const previousHp = victim.hp;
		victim.hp -= amount;
		Logger.info(`🩸 ${victim.id} 受到 ${amount} 点伤害，HP: ${previousHp} -> ${victim.hp}`);

		// 3. 触发 "AfterDamage" (预留给遗计、奸雄、反馈)
		// 注意：这里我们复用 ctx，这样技能能拿到伤害来源
		// 我们通常定义一个新的事件名，或者复用 Damage 但标记阶段
		// 为简单起见，我们这里假设 Damage 事件本身就是结算过程
		// 如果要分时机，可以 emit "DamageDone"

		// 4. 濒死检查 (Dying)
		if (victim.hp <= 0) {
			await handleDying(game, victim);
		}
	});
}

async function handleDying(game: Game, victim: any) {
	Logger.info(`💀 ${victim.id} 进入濒死状态`);

	// 触发濒死事件 (求桃)
	await game.events.emit('Dying', { game, player: victim });

	// 简单判定：如果没有回血到 > 0，则阵亡
	if (victim.hp <= 0) {
		Logger.info(`⚰️ ${victim.id} 阵亡`);
		// TODO: 处理阵亡逻辑 (弃牌、判定游戏结束)
	}
}
