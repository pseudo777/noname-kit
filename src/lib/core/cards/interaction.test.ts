// src/lib/core/cards/interaction.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../kernel/Game';
import { Player } from '../entities/Player';
import { cardRegistry } from '../managers/CardRegistry';
import { SHA, SHAN } from './basic';

describe('攻防交互测试 (杀 vs 闪)', () => {
	let game: Game;
	let p1: Player;
	let p2: Player;

	beforeEach(() => {
		game = new Game();
		//setupDamageRules(game); // 在 Game 的构造函数 (constructor) 中调用了
		p1 = new Player('LuBu', 4);
		p2 = new Player('Soldier', 3);
		game.addPlayer(p1);
		game.addPlayer(p2);

		cardRegistry.register(SHA);
		cardRegistry.register(SHAN);
	});

	it('对方有闪时，应抵消伤害', async () => {
		// 1. 给 P2 一张闪
		p2.gainCard({ id: 'shan-1', name: 'shan', suit: 'diamond', point: 2 });
		expect(p2.hand.length).toBe(1);

		// 2. 给 P1 一张杀并使用
		p1.gainCard({ id: 'sha-1', name: 'sha', suit: 'spade', point: 7 });
		await p1.useCard(game, 'sha-1', [p2]);

		// 3. 断言
		expect(p2.hp).toBe(3); // 满血，没受伤
		expect(p2.hand.length).toBe(0); // 闪被打出去了
	});

	it('对方无闪时，应受到伤害', async () => {
		// P2 手里只有一张没用的牌（比如也是杀）
		p2.gainCard({ id: 'sha-dummy', name: 'sha', suit: 'club', point: 1 });

		// P1 杀 P2
		p1.gainCard({ id: 'sha-1', name: 'sha', suit: 'spade', point: 7 });
		await p1.useCard(game, 'sha-1', [p2]);

		// 断言
		expect(p2.hp).toBe(2); // 掉血了
		expect(p2.hand.length).toBe(1); // 手里的废牌还在(因为不是闪，没打出去)
	});
});
