import type { SkillDefinition } from '$lib/core/types';
import { JIANXIONG, TIANDU, YIJI } from './wei';

// 导出技能映射表
export const skillMap: Record<string, Partial<SkillDefinition>> = {
	yiji: YIJI,
	jianxiong: JIANXIONG,
	tiandu: TIANDU
};
