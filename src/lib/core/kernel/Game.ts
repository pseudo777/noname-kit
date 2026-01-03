// src/lib/core/kernel/Game.ts
import { EventBus } from './EventBus';
import { Player } from '../entities/Player';
import { Logger } from './Logger';

export class Game {
	players: Player[] = [];
	events = new EventBus();

	addPlayer(player: Player) {
		this.players.push(player);
	}

	getPlayer(id: string) {
		return this.players.find((p) => p.id === id);
	}

	// 核心流程：开始
	async start() {
		Logger.info('游戏启动...');
		await this.events.emit('GameStart', { game: this });
	}
}
