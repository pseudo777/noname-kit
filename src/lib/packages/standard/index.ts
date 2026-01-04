import { characterRegistry } from '../../core/managers/CharacterRegistry';
import { cardRegistry } from '../../core/managers/CardRegistry';
import { skillRegistry } from '../../core/managers/SkillRegistry';
import type { CardInstance } from '../../core/types';

// 导入数据
import charactersData from './data/characters.json';
import cardsData from './data/cards.json';
import deckList from './data/deck.json';

// 导入逻辑
import { skillMap } from './skills/index';
import { cardLogicMap } from './cards/index';
import { LIGHTNING_SKILL } from './cards/scrolls'; // 别忘了闪电的伴生技能

export function loadStandardPackage() {
	console.log('📦 加载标准包...');

	// 1. 注册技能
	// 先把闪电技能加进去
	skillRegistry.register(LIGHTNING_SKILL);

	// 注册武将技能
	for (const logic of Object.values(skillMap)) {
		skillRegistry.register(logic as any);
	}

	// 2. 注册卡牌定义
	cardsData.forEach((data) => {
		const logic = cardLogicMap[data.name] || {};
		cardRegistry.register({ ...data, ...logic } as any);
	});

	// 3. 注册武将数据
	charactersData.forEach((data) => {
		characterRegistry.register(data as any);
	});
}

// 工厂函数：生成牌堆
export function getStandardDeck(): CardInstance[] {
	let idCounter = 1;
	return deckList.map((item) => ({
		id: `std-${item.name}-${idCounter++}`,
		name: item.name,
		suit: item.suit as any,
		point: item.point
	}));
}
