import { writable, derived } from 'svelte/store';
import { en } from './en.js';
import { ru } from './ru.js';

type Translations = typeof en;

const translations: Record<string, Translations> = { en, ru };

export const locale = writable<string>(
  typeof localStorage !== 'undefined' ? localStorage.getItem('locale') || 'ru' : 'ru'
);

locale.subscribe((val) => {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('locale', val);
  }
});

function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((acc, key) => acc?.[key], obj) ?? path;
}

export const t = derived(locale, ($locale) => {
  const dict = translations[$locale] || translations.en;
  return (key: string): string => getNestedValue(dict, key);
});
