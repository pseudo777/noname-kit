// src/lib/core/kernel/EventBus.ts
import type { Game } from './Game';
import type { Player } from '../entities/Player';

// 1. 定义所有可能的事件名 (随着开发会不断增加)
export type EventName =
	| 'GameStart' // 游戏开始
	| 'TurnStart' // 回合开始
	| 'PhaseStart' // 阶段开始
	| 'DrawCard' // 摸牌
	| 'UseCard' // 使用卡牌
	| 'Damage' // 造成伤害
	| 'Dying'; // 濒死

// 2. 定义事件上下文 (传给监听器的数据)
export interface GameEventContext {
	game: Game;
	player?: Player; // 谁触发的事件
	data?: any; // 携带的数据 (如伤害值、牌ID)
}

// 3. 定义监听器函数签名
export type EventHandler = (ctx: GameEventContext) => Promise<void>;

export class EventBus {
	private listeners = new Map<EventName, EventHandler[]>();

	// 注册监听
	on(event: EventName, handler: EventHandler) {
		if (!this.listeners.has(event)) {
			this.listeners.set(event, []);
		}
		this.listeners.get(event)!.push(handler);
	}

	// 移除监听 (用于装备卸载/武将阵亡时)
	off(event: EventName, handler: EventHandler) {
		const handlers = this.listeners.get(event);
		if (handlers) {
			this.listeners.set(
				event,
				handlers.filter((h) => h !== handler)
			);
		}
	}

	// 触发事件
	async emit(event: EventName, ctx: GameEventContext) {
		const handlers = this.listeners.get(event);
		if (handlers) {
			// 注意：这里我们顺序执行所有监听器
			// 未来可能需要引入 "优先级(Priority)" 概念来处理像 "无懈可击" 这样的插队逻辑
			for (const handler of handlers) {
				await handler(ctx);
			}
		}
	}
}
