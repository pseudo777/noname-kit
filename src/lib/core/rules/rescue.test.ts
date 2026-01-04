// src/lib/core/rules/rescue.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../kernel/Game';
import { Player } from '../entities/Player';
import { cardRegistry } from '../managers/CardRegistry';
import { SHA, TAO } from '../cards/basic';

describe('濒死救援系统', () => {
	let game: Game;
	let p1: Player; // 濒死者
	let p2: Player; // 路人
	let p3: Player; // 医生

	beforeEach(() => {
		game = new Game();
		p1 = new Player('p1', 3);
		p2 = new Player('p2', 3);
		p3 = new Player('p3', 3);
		game.addPlayer(p1);
		game.addPlayer(p2);
		game.addPlayer(p3);

		cardRegistry.register(TAO);
		cardRegistry.register(SHA);

		// 设置当前回合角色为 p2 (模拟 p2 杀 p1)
		game.currentTurnPlayerId = 'p2';
	});

	it('濒死时其他人出桃可以救回', async () => {
		// 1. 设置 P1 残血
		p1.hp = 1;

		// 2. 给 P3 发一张桃
		p3.gainCard({ id: 'tao-1', name: 'tao', suit: 'heart', point: 6 });

		// 3. P2 对 P1 使用杀 -> 导致 P1 掉血至 0 -> 触发濒死
		p2.gainCard({ id: 'sha-1', name: 'sha', suit: 'spade', point: 1 });
		await p2.useCard(game, 'sha-1', [p1]);

		// 4. 断言
		// P1 应该活下来了 (0 + 1 = 1)
		expect(p1.hp).toBe(1);
		// P3 的桃应该没了
		expect(p3.hand.length).toBe(0);
		// 弃牌堆应该有杀和桃
		expect(game.deck.discardPile.length).toBe(2);
	});

	it('没人有桃则阵亡', async () => {
		p1.hp = 1;
		// 谁都没桃

		p2.gainCard({ id: 'sha-1', name: 'sha', suit: 'spade', point: 1 });
		await p2.useCard(game, 'sha-1', [p1]);

		expect(p1.hp).toBe(0);
		// 这里我们还没有处理阵亡后的移除逻辑，所以 hp 停留在 0
	});
});
