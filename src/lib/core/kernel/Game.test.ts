// src/lib/core/kernel/Game.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Game } from './Game';
import { Player } from '../entities/Player';

describe('Game Kernel (Core)', () => {
	let game: Game;

	beforeEach(() => {
		game = new Game();
		game.addPlayer(new Player('p1', 4));
		game.addPlayer(new Player('p2', 3));
	});

	it('should initialize correctly', () => {
		expect(game.players.length).toBe(2);
		expect(game.getPlayer('p1')).toBeDefined();
	});

	it('should trigger GameStart event', async () => {
		// 使用 Vitest 的 spy 功能来监听函数调用
		const startHandler = vi.fn();

		// 1. 注册监听
		game.events.on('GameStart', async () => {
			startHandler();
			console.log('>> Test: GameStart 触发成功');
		});

		// 2. 运行逻辑
		await game.start();

		// 3. 断言：handler 是否被调用了？
		expect(startHandler).toHaveBeenCalled();
	});

	it('EventBus should handle data transmission', async () => {
		let receivedData: any = null;

		// 模拟一个伤害事件监听
		game.events.on('Damage', async (ctx) => {
			receivedData = ctx.data;
		});

		// 手动触发
		await game.events.emit('Damage', {
			game,
			data: { amount: 1, type: 'fire' }
		});

		// 断言数据透传
		expect(receivedData.amount).toBe(1);
		expect(receivedData.type).toBe('fire');
	});
});
