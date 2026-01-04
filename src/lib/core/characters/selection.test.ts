// src/lib/core/characters/selection.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../kernel/Game';
import { Player } from '../entities/Player';
import { characterRegistry } from '../managers/CharacterRegistry';
import { skillRegistry } from '../managers/SkillRegistry';
import { CAOCAO, GUOJIA } from './standard';
import { YIJI } from '../skills/standard'; // 假设你之前把遗计定义在这里

describe('武将系统', () => {
	let game: Game;
	let p1: Player;

	beforeEach(() => {
		game = new Game();
		p1 = new Player('player-1'); // 初始血量不重要了，会被覆盖
		game.addPlayer(p1);
		game.deck.init([
			{ id: 'c1', name: 'sha', suit: 'spade', point: 1 },
			{ id: 'c2', name: 'shan', suit: 'heart', point: 2 },
			{ id: 'c3', name: 'tao', suit: 'heart', point: 3 }
		]);

		// 注册技能 (必须先于武将注册，否则addSkill可能找不到定义)
		skillRegistry.register(YIJI);
		// 注册武将
		characterRegistry.register(CAOCAO);
		characterRegistry.register(GUOJIA);
	});

	it('选择曹操应为4血', () => {
		p1.setCharacter(game, 'caocao');

		expect(p1.maxHp).toBe(4);
		expect(p1.hp).toBe(4);
		expect(p1.skills).toContain('jianxiong');
	});

	it('选择郭嘉应为3血并获得遗计', () => {
		p1.setCharacter(game, 'guojia');

		expect(p1.maxHp).toBe(3);
		// 验证遗计是否生效 (通过 EventBus 监听判断太麻烦，检查 skills 列表即可)
		expect(p1.skills).toContain('yiji');
		expect(p1.skills).toContain('tiandu');
	});

	it('武将技能应能实际触发', async () => {
		// 这是一个集成测试：选郭嘉 -> 掉血 -> 触发遗计
		p1.setCharacter(game, 'guojia');

		// 模拟掉血
		await game.events.emit('Damage', {
			game,
			player: p1,
			data: { amount: 1 }
		});

		// 遗计效果：摸2张牌 (假设之前的 YIJI 实现没删)
		expect(p1.hand.length).toBe(2);
	});
});
