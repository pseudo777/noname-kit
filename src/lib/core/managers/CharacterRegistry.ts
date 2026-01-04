// src/lib/core/managers/CharacterRegistry.ts
import type { CharacterDefinition } from '../types';

class CharacterRegistry {
	private chars = new Map<string, CharacterDefinition>();

	register(def: CharacterDefinition) {
		this.chars.set(def.id, def);
	}

	get(id: string): CharacterDefinition | undefined {
		return this.chars.get(id);
	}
}

export const characterRegistry = new CharacterRegistry();
