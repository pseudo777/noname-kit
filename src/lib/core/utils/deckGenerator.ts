// src/lib/core/utils/deckGenerator.ts
import type { CardInstance } from '../types';

export function generateTestDeck(size: number = 20): CardInstance[] {
	const cards: CardInstance[] = [];
	for (let i = 0; i < size; i++) {
		cards.push({
			id: `card-${i}`,
			// 一半杀，一半闪
			name: i % 2 === 0 ? 'sha' : 'shan',
			suit: i % 4 === 0 ? 'heart' : 'spade', // 随便给点花色
			point: (i % 13) + 1
		});
	}
	return cards;
}
