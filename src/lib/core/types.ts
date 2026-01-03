// src/lib/core/types.ts
import type { Game } from './kernel/Game';
import type { Player } from './entities/Player';

// 1. 事件名定义
export type EventName =
	| 'GameStart'
	| 'TurnStart'
	| 'TurnEnd'
	| 'PhaseStart'
	| 'PhaseEnd'
	| 'DrawCard'
	| 'UseCard'
	| 'Damage'
	| 'Dying';

// 2. 事件上下文
export interface GameEventContext {
	game: Game;
	player?: Player;
	data?: any;
}

// 3. 监听器签名
export type EventHandler = (ctx: GameEventContext) => Promise<void>;
