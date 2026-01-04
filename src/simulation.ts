// src/simulation.ts
import { Game } from './lib/core/kernel/Game';
import { Player } from './lib/core/entities/Player';
import { characterRegistry } from './lib/core/managers/CharacterRegistry';
import { skillRegistry } from './lib/core/managers/SkillRegistry';
import { cardRegistry } from './lib/core/managers/CardRegistry';
import { generateTestDeck } from './lib/core/utils/deckGenerator';
import { Logger } from './lib/core/kernel/Logger';

// 引入所有内容
import { CAOCAO, GUOJIA } from './lib/core/characters/standard';
import { SHA } from './lib/core/cards/basic';
import { SHAN, TAO } from './lib/core/cards/basic';
import { YIJI } from './lib/core/skills/standard'; // 确保这里有遗计
import { LIGHTNING_SKILL } from './lib/core/skills/tricks';
import { LIGHTNING } from './lib/core/cards/scrolls';

// 注册所有资源
skillRegistry.register(YIJI);
skillRegistry.register(LIGHTNING_SKILL);
cardRegistry.register(SHA);
cardRegistry.register(SHAN);
cardRegistry.register(TAO);
cardRegistry.register(LIGHTNING);
characterRegistry.register(CAOCAO);
characterRegistry.register(GUOJIA);

async function run() {
	Logger.info('🎲 === 三国杀模拟对战开始 === 🎲');

	const game = new Game();

	// 初始化牌堆 (来 100 张牌)
	game.deck.init(generateTestDeck(100));

	const p1 = new Player('AI_CC');
	const p2 = new Player('AI_GJ');

	game.addPlayer(p1);
	game.addPlayer(p2);

	// 选将
	p1.setCharacter(game, 'caocao');
	p2.setCharacter(game, 'guojia');

	// 开始游戏循环
	// 手动 start 只跑一圈，我们需要一个 while 循环
	await game.events.emit('GameStart', { game });

	let turnCount = 0;
	while (!game.checkGameOver() && turnCount < 20) {
		// 防止死循环限制20回合
		turnCount++;
		Logger.info(`\n🕑 --- 第 ${turnCount} 回合 ---`);

		// 轮流行动
		for (const p of game.players) {
			if (p.hp <= 0) continue; // 死人不能动
			if (game.checkGameOver()) break; // 游戏随时可能结束

			await game.runTurn(p);
		}
	}

	if (game.winner) {
		Logger.info(`\n🏆 游戏结束！获胜者是：${game.winner.id} (${game.winner.characterId})`);
	} else {
		Logger.info('\n🤝 20回合平局');
	}
}

run();
