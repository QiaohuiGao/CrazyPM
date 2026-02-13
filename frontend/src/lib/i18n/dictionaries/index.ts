import zh from './zh';
import en from './en';
import type { Region, Dictionary } from '../types';

const dictionaries: Record<Region, Dictionary> = { cn: zh, na: en };

export function getDictionary(region: Region): Dictionary {
  return dictionaries[region] ?? zh;
}
