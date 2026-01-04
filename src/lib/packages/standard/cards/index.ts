import type { CardDefinition } from '../../../core/types';
import { SHA, SHAN, TAO } from './basic';
import { LIGHTNING } from './scrolls';

export const cardLogicMap: Record<string, Partial<CardDefinition>> = {
	sha: SHA,
	shan: SHAN,
	tao: TAO,
	lightning: LIGHTNING
};
