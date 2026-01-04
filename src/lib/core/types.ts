// src/lib/core/types.ts
import type { Game } from './kernel/Game';
import type { Player } from './entities/Player';
import type { Suit, CardType, EquipSubtype, Nationality, Gender, ScrollSubtype } from './constants';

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
	| 'Judge'
	| 'Recover'
	| 'Dying';

// 2. 事件上下文
export interface GameEventContext {
	game: Game;
	player?: Player;
	data?: any;
}

// 3. 监听器签名
export type EventHandler = (ctx: GameEventContext) => Promise<void>;

// 4. 技能定义
export interface SkillDefinition {
	name: string;
	displayName: string;
	description: string;

	// 触发器：拥有者(Player)也传进去
	trigger?: Partial<
		Record<EventName, (ctx: GameEventContext, skillOwner: Player) => Promise<void>>
	>;
}

// 卡牌逻辑定义 (静态数据)
export interface CardDefinition {
	name: string; // 内部ID (如 "sha")
	displayName: string; // 显示名 (如 "杀")
	type: CardType;
	description?: string;
	subtype?: EquipSubtype | ScrollSubtype; // 只有当 type="equip" 或 "scroll" 时，这个字段才有意义
	attackRange?: number; // 只有 weapon 才有
	equipSkill?: string; // 装备自带的技能ID (如 "bagua_skill")

	// 检查卡牌是否可用
	// 返回 true 表示可用，false 表示不可用
	canUse?: (ctx: GameEventContext, targets: Player[]) => boolean;
	// 核心逻辑：使用卡牌时的效果
	// 这里我们传入使用者和目标
	execute: (ctx: GameEventContext, targets: Player[]) => Promise<void>;
}

// 卡牌实例定义 (动态数据)
// 这才是玩家手牌里真正存的东西
export interface CardInstance {
	id: string; // 唯一ID (UUID)
	name: string; // 关联到 CardDefinition.name
	suit: Suit;
	point: number; // 1-13
}

// 卡牌过滤器函数类型
export type CardMatcher = (card: CardInstance) => boolean;

// [新增] 武将定义
export interface CharacterDefinition {
	id: string; // 如 "caocao"
	displayName: string; // 如 "曹操"
	nationality: Nationality;
	gender: Gender;
	maxHp: number;
	skills: string[]; // 初始技能列表 ["jianxiong"]
}
// 游戏结果接口 (用于 Game.checkGameOver 策略返回)
export interface GameResult {
	winner: string; // 赢家 ID 或 队伍标识
	winningPlayers: Player[]; // 具体的获胜玩家列表 (方便结算画面显示谁加了分)
}
