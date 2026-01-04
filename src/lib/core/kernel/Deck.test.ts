// src/lib/core/kernel/Deck.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from './Game';
import { Player } from '../entities/Player';

describe('牌堆系统 (Deck System)', () => {
	let game: Game;
	let p1: Player;

	beforeEach(() => {
		game = new Game();
		p1 = new Player('p1', 4);
		game.addPlayer(p1);
		// 初始化一个只有 4 张牌的小牌堆，方便测洗牌
		// 牌堆: [0, 1, 2, 3]
		game.deck.init([
			{ id: 'c1', name: 'sha', suit: 'spade', point: 1 },
			{ id: 'c2', name: 'sha', suit: 'spade', point: 2 },
			{ id: 'c3', name: 'sha', suit: 'spade', point: 3 },
			{ id: 'c4', name: 'sha', suit: 'spade', point: 4 }
		]);
	});

	it('摸牌应减少牌堆数量', async () => {
		await game.performDraw(p1, 2);

		expect(p1.hand.length).toBe(2);
		expect(game.deck.drawPile.length).toBe(2);
	});

	it('牌堆耗尽应自动洗牌', async () => {
		// 1. 先把牌堆摸空 (摸4张)
		await game.performDraw(p1, 4);
		expect(game.deck.drawPile.length).toBe(0);
		expect(p1.hand.length).toBe(4);

		// 2. 把 p1 的牌弃掉 2 张到弃牌堆
		const discarded = p1.hand.splice(0, 2);
		game.deck.discard(discarded);
		expect(game.deck.discardPile.length).toBe(2);

		// 3. 再摸 1 张 -> 此时应触发洗牌 (将弃牌堆的2张洗回去)
		await game.performDraw(p1, 1);

		// 验证：
		// 手牌应该是 2(剩) + 1(新) = 3
		expect(p1.hand.length).toBe(3);
		// 牌堆应该是 2(洗回去) - 1(被摸走) = 1
		expect(game.deck.drawPile.length).toBe(1);
		// 弃牌堆应该是 0
		expect(game.deck.discardPile.length).toBe(0);
	});
});
