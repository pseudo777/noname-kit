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

// [新增] 身份定义
export const ROLES = ['lord', 'loyalist', 'rebel', 'spy', 'none'] as const;
export type Role = (typeof ROLES)[number];

// [新增] 势力/国籍定义
export const NATIONALITIES = ['wei', 'shu', 'wu', 'qun', 'god'] as const;
export type Nationality = (typeof NATIONALITIES)[number];

// [新增] 性别定义
export const GENDERS = ['male', 'female', 'none'] as const;
export type Gender = (typeof GENDERS)[number];
// [新增] 锦囊子类型
// immediate: 非延时锦囊 (顺手、拆桥、决斗...)
// delayed: 延时锦囊 (乐、兵、闪电)
export const SCROLL_SUBTYPES = ['immediate', 'delayed'] as const;
export type ScrollSubtype = (typeof SCROLL_SUBTYPES)[number];
