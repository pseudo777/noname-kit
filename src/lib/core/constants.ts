// src/lib/core/constants.ts

// 定义阶段的标准顺序
export const PHASE_ORDER = [
	'prepare', // 准备
	'judge', // 判定
	'draw', // 摸牌
	'play', // 出牌
	'discard', // 弃牌
	'finish' // 结束
] as const; // <--- as const 非常重要，它会让 TS 自动推导出字面量类型

// 从数组自动推导类型： "prepare" | "judge" | ...
export type PhaseName = (typeof PHASE_ORDER)[number];
