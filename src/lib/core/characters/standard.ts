// src/lib/core/characters/standard.ts
import type { CharacterDefinition } from '../types';
import { skillRegistry } from '../managers/SkillRegistry';
import { YIJI } from '../skills/standard';

// 这是一个临时技能，防止报错
skillRegistry.register({
	name: 'jianxiong',
	displayName: '奸雄',
	description: '...',
	trigger: {}
});
skillRegistry.register(YIJI);
// 确保遗计已经注册过 (如果你之前在 standard.test.ts 里注册过，这里可能需要统一管理)
// 建议：把之前的 YIJI 移到 src/lib/core/skills/standard.ts 并在这里 import

export const CAOCAO: CharacterDefinition = {
	id: 'caocao',
	displayName: '曹操',
	nationality: 'wei',
	gender: 'male',
	maxHp: 4,
	skills: ['jianxiong']
};

export const GUOJIA: CharacterDefinition = {
	id: 'guojia',
	displayName: '郭嘉',
	nationality: 'wei',
	gender: 'male',
	maxHp: 3,
	skills: ['tiandu', 'yiji']
};
