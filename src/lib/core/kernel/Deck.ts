// src/lib/core/kernel/Deck.ts
import type { CardInstance } from '../types';
import { Logger } from './Logger';

export class Deck {
	drawPile: CardInstance[] = []; // 摸牌堆
	discardPile: CardInstance[] = []; // 弃牌堆

	// 初始化牌堆 (传入生成的卡牌列表)
	init(cards: CardInstance[]) {
		this.drawPile = cards;
		this.shuffle();
	}

	// 洗牌算法 (Fisher-Yates Shuffle)
	shuffle() {
		Logger.info('🔀 正在洗牌...');
		for (let i = this.drawPile.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[this.drawPile[i], this.drawPile[j]] = [this.drawPile[j], this.drawPile[i]];
		}
	}

	// 摸牌核心逻辑
	draw(count: number): CardInstance[] {
		const result: CardInstance[] = [];

		for (let i = 0; i < count; i++) {
			// 如果牌堆空了
			if (this.drawPile.length === 0) {
				if (this.discardPile.length === 0) {
					Logger.info('⚠️ 牌堆和弃牌堆都空了，无法摸牌！');
					break;
				}
				// 弃牌堆重置为牌堆
				Logger.info('♻️ 牌堆耗尽，将弃牌堆重洗');
				this.drawPile = this.discardPile;
				this.discardPile = [];
				this.shuffle();
			}

			const card = this.drawPile.pop();
			if (card) result.push(card);
		}

		return result;
	}

	// 弃牌
	discard(cards: CardInstance[]) {
		this.discardPile.push(...cards);
	}
}
