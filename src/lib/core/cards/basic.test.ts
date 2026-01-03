// src/lib/core/cards/basic.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../kernel/Game';
import { Player } from '../entities/Player';
import { cardRegistry } from '../managers/CardRegistry';
import { SHA } from './basic';
import type { CardInstance } from '../types';

describe('基本牌逻辑测试', () => {
	let game: Game;
	let p1: Player;
	let p2: Player;

	beforeEach(() => {
		game = new Game();
		p1 = new Player('p1', 4);
		p2 = new Player('p2', 3);
		game.addPlayer(p1);
		game.addPlayer(p2);

		// 注册【杀】
		cardRegistry.register(SHA);
	});

	it('使用杀应扣除手牌并造成伤害', async () => {
		// 1. 造一张牌给 p1
		const shaCard: CardInstance = {
			id: 'card-001',
			name: 'sha',
			suit: 'spade',
			point: 7
		};
		p1.gainCard(shaCard);

		expect(p1.hand.length).toBe(1);

		// 2. 监听伤害事件验证
		let damageTriggered = false;
		game.events.on('Damage', async (ctx) => {
			damageTriggered = true;
			expect(ctx.player?.id).toBe('p2'); // 目标是 p2
			expect(ctx.data.amount).toBe(1);
			expect(ctx.data.source.id).toBe('p1');
		});

		// 3. P1 对 P2 使用杀
		await p1.useCard(game, 'card-001', [p2]);

		// 4. 验证
		expect(p1.hand.length).toBe(0); // 牌用掉了
		expect(damageTriggered).toBe(true); // 伤害事件触发了
		expect(p2.hp).toBe(2); // 3 - 1 = 2
	});
	it('伤害导致濒死', async () => {
		// 让 P2 只剩 1 血
		p2.hp = 1;

		// 监听濒死事件
		let dyingTriggered = false;
		game.events.on('Dying', async (ctx) => {
			if (ctx.player?.id === 'p2') dyingTriggered = true;
		});

		// 砍一刀
		const shaCard: CardInstance = { id: 'kill-shoot', name: 'sha', suit: 'heart', point: 10 };
		p1.gainCard(shaCard);
		await p1.useCard(game, 'kill-shoot', [p2]);

		expect(p2.hp).toBe(0);
		expect(dyingTriggered).toBe(true);
	});
});
