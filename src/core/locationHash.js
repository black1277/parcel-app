import { LANGS, SEARCH_HASH_PREFIX } from '../config/constants.js';

/**
 * Разбирает хеш адреса приложения.
 *
 *  #search=list&lang=eng → { type: 'search', query: 'list', lang: 'eng' }
 *  #5                    → { type: 'page', page: 5 }
 *  всё остальное (пусто, #abc, #search= без запроса, #0) → null
 *
 * @param {string} hash значение location.hash (с «#» в начале)
 * @returns {{ type: 'search', query: string, lang: string } | { type: 'page', page: number } | null}
 */
export function parseLocationHash(hash) {
  if (hash.startsWith(SEARCH_HASH_PREFIX)) {
    // URLSearchParams сам раскодирует %XX и «+»
    const params = new URLSearchParams(hash.slice(1));
    const query = (params.get('search') ?? '').trim();
    if (!query) return null;
    return {
      type: 'search',
      query,
      lang: params.get('lang') === LANGS.ENG ? LANGS.ENG : LANGS.RUS,
    };
  }

  if (/^#\d+$/.test(hash)) {
    const page = Number(hash.slice(1));
    if (page >= 1) return { type: 'page', page };
  }

  return null;
}
