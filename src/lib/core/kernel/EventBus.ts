// src/lib/core/kernel/EventBus.ts
import type { EventName, EventHandler, GameEventContext } from '../types';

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
		const handlers = this.listeners.get(event) || [];
		// [修改] 使用 [...handlers] 创建一个浅拷贝 (快照)
		// 这样循环过程中如果有人 add/remove 监听器，不会影响当前的循环
		const snapshot = [...handlers];
		if (handlers) {
			// 注意：这里我们顺序执行所有监听器
			// 未来可能需要引入 "优先级(Priority)" 概念来处理像 "无懈可击" 这样的插队逻辑
			for (const handler of snapshot) {
				await handler(ctx);
			}
		}
	}
}
