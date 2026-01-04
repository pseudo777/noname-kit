// src/lib/core/skills/standard.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../kernel/Game';
import { Player } from '../entities/Player';
import { skillRegistry } from '../managers/SkillRegistry';
import { YIJI } from './standard';

describe('标准包技能测试', () => {
	let game: Game;
	let guojia: Player;

	beforeEach(() => {
		game = new Game();
		guojia = new Player('guojia', 3);
		game.deck.init([
			{ id: 'c1', name: 'sha', suit: 'spade', point: 1 },
			{ id: 'c2', name: 'sha', suit: 'spade', point: 2 },
			{ id: 'c3', name: 'sha', suit: 'spade', point: 3 },
			{ id: 'c4', name: 'sha', suit: 'spade', point: 4 }
		]);

		// 1. 注册技能定义
		skillRegistry.register(YIJI);

		// 2. 给玩家添加技能
		guojia.skills.push('yiji');

		game.addPlayer(guojia);
	});

	it('遗计：受到伤害时应摸两张牌', async () => {
		// 启动游戏 (这会调用 player.initSkills)
		// 但我们只想测技能，不想跑整个回合循环，所以手动调用 initSkills 也可以
		// 或者简单的 await game.start() 如果你的 start 没写死循环的话
		guojia.initSkills(game);

		expect(guojia.hand.length).toBe(0);

		// 模拟伤害事件
		await game.events.emit('Damage', {
			game,
			player: guojia, // 受伤者是郭嘉
			data: { amount: 1 }
		});

		// 断言
		expect(guojia.hand.length).toBe(2);
		// expect(guojia.hand).toContain('未知牌');
	});

	it('别人受伤不应触发我的遗计', async () => {
		const caocao = new Player('caocao', 4);
		game.addPlayer(caocao);
		guojia.initSkills(game);

		// 模拟曹操受伤
		await game.events.emit('Damage', {
			game,
			player: caocao, // 受伤者是曹操
			data: { amount: 1 }
		});

		// 郭嘉不应该摸牌
		expect(guojia.hand.length).toBe(0);
	});
});
