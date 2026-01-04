// src/lib/core/cards/lightning.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../kernel/Game';
import { Player } from '../entities/Player';
import { cardRegistry } from '../managers/CardRegistry';
import { LIGHTNING } from './scrolls';
//import { setupDamageRules } from '../rules/damage';

describe('延时锦囊：闪电', () => {
	let game: Game;
	let p1: Player;
	let p2: Player;

	beforeEach(() => {
		game = new Game();
		// setupDamageRules(game); // Game内部已初始化
		p1 = new Player('p1', 4);
		p2 = new Player('p2', 4);
		game.addPlayer(p1);
		game.addPlayer(p2);

		cardRegistry.register(LIGHTNING);
	});

	it('闪电判定命中应造成伤害并弃置', async () => {
		// 1. 操纵牌堆：让下一张牌是 黑桃5 (命中)
		game.deck.init([
			{ id: 'judge-card', name: 'sha', suit: 'spade', point: 5 } // 牌堆顶
		]);

		// 2. 给 P1 一张闪电并挂载
		// 我们直接模拟挂载过程，不走 useCard 流程了，省事
		const lightningCard = { id: 'l-1', name: 'lightning', suit: 'spade', point: 1 };
		p1.addToJudgeArea(game, lightningCard as any, 'lightning_skill');

		expect(p1.skills).toContain('lightning_skill');

		// 3. 强行触发判定阶段事件 (模拟回合进行到 judge 阶段)
		await game.events.emit('PhaseStart', {
			game,
			player: p1,
			data: { phase: 'judge' }
		});

		// 4. 断言
		expect(p1.hp).toBe(1); // 4 - 3 = 1
		expect(p1.judgeArea.length).toBe(0); // 闪电没了
		expect(p1.skills).not.toContain('lightning_skill'); // 技能也没了
		expect(game.deck.discardPile.length).toBe(2); // 判定牌 + 闪电牌
	});

	it('闪电未命中应移动到下家', async () => {
		// 1. 操纵牌堆：红桃 (未命中)
		game.deck.init([{ id: 'judge-card', name: 'shan', suit: 'heart', point: 5 }]);

		const lightningCard = { id: 'l-1', name: 'lightning', suit: 'spade', point: 1 };
		p1.addToJudgeArea(game, lightningCard as any, 'lightning_skill');

		// 2. 触发判定
		await game.events.emit('PhaseStart', {
			game,
			player: p1,
			data: { phase: 'judge' }
		});

		// 3. 断言 P1
		expect(p1.hp).toBe(4); // 没事
		expect(p1.judgeArea.length).toBe(0);
		expect(p1.skills).not.toContain('lightning_skill');

		// 4. 断言 P2 (下家)
		expect(p2.judgeArea.length).toBe(1);
		expect(p2.skills).toContain('lightning_skill'); // 技能传给 P2 了
	});
});
