// src/lib/core/entities/Player.ts
export class Player {
	id: string;
	hp: number;
	maxHp: number;
	hand: string[] = []; // 暂时用字符串存牌名

	constructor(id: string, maxHp: number = 4) {
		this.id = id;
		this.maxHp = maxHp;
		this.hp = maxHp;
	}
}
