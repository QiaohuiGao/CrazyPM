import type zh from './dictionaries/zh';

export type Region = 'cn' | 'na';

export type DictionaryKey = keyof typeof zh;

export type Dictionary = Record<DictionaryKey, string>;
