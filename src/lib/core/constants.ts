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

export const SUITS = ['spade', 'heart', 'club', 'diamond', 'none'] as const;
export type Suit = (typeof SUITS)[number];

export const CARD_TYPES = ['basic', 'scroll', 'equip'] as const;
export type CardType = (typeof CARD_TYPES)[number];

export const EQUIP_SUBTYPE = ['weapon', 'armor', 'def_horse', 'off_horse'] as const;
export type EquipSubtype = (typeof EQUIP_SUBTYPE)[number];

export const NATIONALITYS = ['wei', 'shu', 'wu', 'qun'] as const;
export type Nationality = (typeof NATIONALITYS)[number];

export const GENDERS = ['male', 'female'] as const;
export type Gender = (typeof GENDERS)[number];
