import { signal } from '@preact/signals';
import en from './en.json';

type Dict = typeof en;
type Leaves<T, P extends string = ''> = T extends string
  ? P
  : { [K in keyof T & string]: Leaves<T[K], P extends '' ? K : `${P}.${K}`> }[keyof T & string];

/** Every valid message key, checked at compile time against en.json. */
export type MsgKey = Leaves<Dict>;
export type Vars = Record<string, string | number>;

export type Locale = 'en';
const DICTS: Record<Locale, unknown> = { en };
export const locale = signal<Locale>('en');

function lookup(dict: unknown, key: string): string | undefined {
  let cur: unknown = dict;
  for (const part of key.split('.')) {
    if (cur && typeof cur === 'object' && part in cur) cur = (cur as Record<string, unknown>)[part];
    else return undefined;
  }
  return typeof cur === 'string' ? cur : undefined;
}

const fill = (s: string, vars?: Vars) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;

/** Translates a key, falling back to English. Reading it inside a component re-renders on locale change. */
export function t(key: MsgKey, vars?: Vars): string {
  return tx(key, vars);
}

/** Like t() for keys built at runtime, such as `lessons.${id}.title`. */
export function tx(key: string, vars?: Vars): string {
  const s = lookup(DICTS[locale.value], key) ?? lookup(en, key);
  if (s === undefined) {
    if (import.meta.env.DEV) console.warn(`Missing message: ${key}`);
    return key;
  }
  return fill(s, vars);
}

export const hasMsg = (key: string): boolean => lookup(en, key) !== undefined;
