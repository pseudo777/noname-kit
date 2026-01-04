// src/lib/core/kernel/TurnSystem.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Game } from './Game';
import { Player } from '../entities/Player';

describe('Turn System (Round Flow)', () => {
	let game: Game;
	let p1: Player;

	beforeEach(() => {
		game = new Game();
		p1 = new Player('caocao', 4);
		game.addPlayer(p1);
		game.deck.init([
			{ id: 'c1', name: 'sha', suit: 'spade', point: 1 },
			{ id: 'c2', name: 'sha', suit: 'spade', point: 2 },
			{ id: 'c3', name: 'sha', suit: 'spade', point: 3 },
			{ id: 'c4', name: 'sha', suit: 'spade', point: 4 },
			{ id: 'c5', name: 'sha', suit: 'spade', point: 5 },
			{ id: 'c6', name: 'sha', suit: 'spade', point: 6 }
		]);
	});

	it('should execute all 6 phases in order', async () => {
		const phaseLog: string[] = [];

		// 监听阶段开始事件，记录顺序
		game.events.on('PhaseStart', async (ctx) => {
			phaseLog.push(ctx.data.phase);
		});

		await game.runTurn(p1);

		// 断言顺序
		expect(phaseLog).toEqual(['prepare', 'judge', 'draw', 'play', 'discard', 'finish']);
	});

	it('should draw 2 cards in draw phase', async () => {
		expect(p1.hand.length).toBe(0);

		// 运行回合
		await game.runTurn(p1);

		// 默认摸牌阶段+2
		expect(p1.hand.length).toBe(2);
	});

	it('should emit TurnStart and TurnEnd', async () => {
		const startSpy = vi.fn();
		const endSpy = vi.fn();

		game.events.on('TurnStart', async () => startSpy());
		game.events.on('TurnEnd', async () => endSpy());

		await game.runTurn(p1);

		expect(startSpy).toHaveBeenCalled();
		expect(endSpy).toHaveBeenCalled();
	});
});
