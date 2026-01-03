// src/lib/core/cards/equip.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../kernel/Game';
import { Player } from '../entities/Player';
import { cardRegistry } from '../managers/CardRegistry';
import type { CardDefinition } from '../types';

// 定义临时装备
const CROSSBOW: CardDefinition = {
	name: 'crossbow',
	displayName: '诸葛连弩',
	type: 'equip',
	subtype: 'weapon',
	attackRange: 4, // 连弩其实距离是1，但我们测试用，改成 4 看看
	execute: async () => {}
};
// 我们造一把长弓
const LONG_BOW: CardDefinition = {
	name: 'long_bow',
	displayName: '麒麟弓',
	type: 'equip',
	subtype: 'weapon',
	attackRange: 5,
	execute: async () => {}
};
const HORSE_MINUS: CardDefinition = {
	name: 'horse_k',
	displayName: '赤兔',
	type: 'equip',
	subtype: 'off_horse',
	execute: async () => {}
};
const HORSE_PLUS: CardDefinition = {
	name: 'horse_d',
	displayName: '的卢',
	type: 'equip',
	subtype: 'def_horse',
	execute: async () => {}
};

describe('装备与距离测试', () => {
	let game: Game;
	let p1: Player; // 0号位
	let p2: Player; // 1号位 (距离1)
	let p3: Player; // 2号位 (距离2)
	let p4: Player; // 3号位 (距离1)

	beforeEach(() => {
		game = new Game();
		p1 = new Player('p1', 4);
		p2 = new Player('p2', 4);
		p3 = new Player('p3', 4);
		p4 = new Player('p4', 4);
		game.addPlayer(p1);
		game.addPlayer(p2);
		game.addPlayer(p3);
		game.addPlayer(p4);

		cardRegistry.register(CROSSBOW);
		cardRegistry.register(LONG_BOW);
		cardRegistry.register(HORSE_MINUS);
		cardRegistry.register(HORSE_PLUS);
	});

	it('默认距离计算', () => {
		// P1 -> P2 = 1
		expect(game.getDistance(p1, p2)).toBe(1);
		// P1 -> P3 = 1 (因为3人局环形距离：0->2 和 0<-2 都是1)

		// P1(0) -> P3(2) 距离应该是 2
		expect(game.getDistance(p1, p3)).toBe(2);
	});

	it('武器增加攻击范围', async () => {
		// P1 默认攻击距离 1，打不到 P3(距离2)
		expect(game.inAttackRange(p1, p3)).toBe(false);

		// 装备麒麟弓 (范围5)
		await p1.equip(game, { id: 'bow', name: 'long_bow', suit: 'heart', point: 5 });

		expect(p1.getAttackRange()).toBe(5);
		expect(game.inAttackRange(p1, p3)).toBe(true);
	});

	it('进攻马缩短距离', async () => {
		// P1 -> P3 距离 2
		expect(game.getDistance(p1, p3)).toBe(2);

		// P1 装备 -1 马
		await p1.equip(game, { id: 'h1', name: 'horse_k', suit: 'heart', point: 5 });

		// 距离变为 1
		expect(game.getDistance(p1, p3)).toBe(1);
	});

	it('防御马增加距离', async () => {
		// P1 -> P2 距离 1
		expect(game.getDistance(p1, p2)).toBe(1);

		// P2 装备 +1 马
		await p2.equip(game, { id: 'h2', name: 'horse_d', suit: 'heart', point: 5 });

		// P1 看 P2 距离变为 2
		expect(game.getDistance(p1, p2)).toBe(2);
	});
});
