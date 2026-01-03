// src/lib/core/kernel/Logger.ts
export class Logger {
	static debugMode = true;

	static info(...args: any[]) {
		if (this.debugMode) {
			console.log(`[INFO]`, ...args);
		}
	}

	// 专门用于打印游戏阶段，方便肉眼 debug
	static phase(playerId: string, phaseName: string) {
		if (this.debugMode) {
			console.log(`\n=== 🎭 ${playerId} 进入阶段：${phaseName} ===`);
		}
	}

	static logEvent(eventName: string, data: any) {
		if (this.debugMode) {
			console.log(`[EVENT] ⚡️ ${eventName}`, data ? JSON.stringify(data) : '');
		}
	}
}
