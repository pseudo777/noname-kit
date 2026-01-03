// src/lib/core/cards/validity.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../kernel/Game';
import { Player } from '../entities/Player';
import { cardRegistry } from '../managers/CardRegistry';
import { SHA } from './basic';

describe('卡牌合法性检查 (Validity)', () => {
	let game: Game;
	let p1: Player;
	let p2: Player;
	let p3: Player; // 远处的敌人

	beforeEach(() => {
		game = new Game();
		p1 = new Player('p1', 4);
		p2 = new Player('p2', 4);
		p3 = new Player('p3', 4);

		// 布局：p1(0), p2(1), p3(2)
		// 3人局距离：p1->p2=1, p1->p3=1 (环形) ...
		// 等等，3人局任意两人距离都是1。我们需要4人局来制造"距离2"
		const p4 = new Player('p4', 4);

		game.addPlayer(p1);
		game.addPlayer(p2);
		game.addPlayer(p3);
		game.addPlayer(p4);

		cardRegistry.register(SHA);
	});

	it('攻击范围内可以使用杀', async () => {
		// P1 -> P2 距离 1
		p1.gainCard({ id: 'sha-1', name: 'sha', suit: 'spade', point: 7 });

		await p1.useCard(game, 'sha-1', [p2]);

		expect(p1.hand.length).toBe(0); // 成功打出
	});

	it('攻击范围外不能使用杀', async () => {
		// P1 -> P3 距离 2 (在4人局中)
		// P1 默认武器范围 1
		p1.gainCard({ id: 'sha-2', name: 'sha', suit: 'spade', point: 8 });

		await p1.useCard(game, 'sha-2', [p3]);

		// 断言：失败
		expect(p1.hand.length).toBe(1); // 牌还在手里
	});

	it('不能对自己使用杀', async () => {
		p1.gainCard({ id: 'sha-3', name: 'sha', suit: 'spade', point: 9 });

		await p1.useCard(game, 'sha-3', [p1]);

		expect(p1.hand.length).toBe(1); // 牌还在
	});
});
