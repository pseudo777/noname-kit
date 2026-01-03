// src/lib/core/managers/SkillRegistry.ts
import type { SkillDefinition } from '../types';

class SkillRegistry {
	private skills = new Map<string, SkillDefinition>();

	register(skill: SkillDefinition) {
		this.skills.set(skill.name, skill);
	}

	get(name: string): SkillDefinition | undefined {
		return this.skills.get(name);
	}
}

export const skillRegistry = new SkillRegistry();
