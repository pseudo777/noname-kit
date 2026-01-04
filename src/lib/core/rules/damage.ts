// src/lib/core/rules/damage.ts
import type { Game } from '../kernel/Game';
import type { GameEventContext } from '../types';
import { Logger } from '../kernel/Logger';
import type { CardMatcher } from '../types';
import type { Player } from '../entities/Player';
import { cardRegistry } from '../managers/CardRegistry';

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

	// [新增] 监听回血
	game.events.on('Recover', async (ctx) => {
		const player = ctx.player!;
		const amount = ctx.data.amount || 1;

		// 只有没满血才能回
		if (player.hp < player.maxHp) {
			const oldHp = player.hp;
			// 限制不超过上限
			player.hp = Math.min(player.maxHp, player.hp + amount);
			Logger.info(`💚 ${player.id} 回复体力: ${oldHp} -> ${player.hp}`);
		}
	});
}

async function handleDying(game: Game, victim: Player) {
	Logger.info(`💀 ${victim.id} 进入濒死状态 (HP: ${victim.hp})`);

	await game.events.emit('Dying', { game, player: victim });

	// 濒死求桃循环
	// 规则：从当前回合行动者开始，按逆时针顺序依次询问
	const currentActor = game.getPlayer(game.currentTurnPlayerId!) || victim;
	const startIndex = game.players.indexOf(currentActor);

	// 只要 HP <= 0 就一直求桃
	while (victim.hp <= 0) {
		let saved = false;

		// 遍历所有玩家询问
		for (let i = 0; i < game.players.length; i++) {
			// 如果某人救了一口，血量回到 >0，立即停止询问
			if (victim.hp > 0) break;

			const askIdx = (startIndex + i) % game.players.length;
			const asker = game.players[askIdx];

			// 构造询问条件：需要一张【桃】(或者酒，但在濒死时通常只求桃，酒只能自救)
			const matcher: CardMatcher = (card) => {
				// 简单起见，只认名字叫 "tao" 的
				// 复杂情况：酒可以自救 (victim === asker && card.name === 'jiu')
				return card.name === 'tao';
			};

			// 询问玩家
			// 注意：这里我们还没给 askForCard 传提示文本，以后 UI 需要知道是“谁”快死了
			const card = await asker.askForCard(game, matcher);

			if (card) {
				Logger.info(`🚑 ${asker.id} 使用 【桃】 救援 ${victim.id}`);

				// 立即执行桃的效果
				// 注意：这里不走 asker.useCard 的完整流程（因为不是出牌阶段），
				// 而是直接 execute CardDefinition
				const def = cardRegistry.get(card.name);
				if (def) {
					await def.execute(
						{
							game,
							player: asker, // 使用者是 asker
							data: { card }
						},
						[victim]
					); // 目标是 victim
				}

				// 弃置这张桃 (简单处理：从手牌移除了，进弃牌堆)
				game.deck.discard([card]);
				saved = true;
			}
		}

		// 如果问了一圈没人救 (saved === false) 且血量依然 <= 0，那就是真的死了
		if (!saved && victim.hp <= 0) {
			break;
		}
	}

	// 最终判定
	if (victim.hp <= 0) {
		Logger.info(`⚰️ ${victim.id} 抢救无效，阵亡`);
		// TODO: 触发 "GameOver" 检查
	} else {
		Logger.info(`😅 ${victim.id} 脱离濒死状态 (HP: ${victim.hp})`);
	}
}
