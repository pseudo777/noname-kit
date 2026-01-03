// src/lib/core/managers/CardRegistry.ts
import type { CardDefinition } from '../types';

class CardRegistry {
	private defs = new Map<string, CardDefinition>();

	register(def: CardDefinition) {
		this.defs.set(def.name, def);
	}

	get(name: string): CardDefinition | undefined {
		return this.defs.get(name);
	}
}

export const cardRegistry = new CardRegistry();
