import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { ProductQuery, ProductSort } from '../types';
import { SORT_OPTIONS } from '../lib/constants';

const numberParam = (value: string | null) => {
  if (value == null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

export type FilterKey = 'keyword' | 'category' | 'minPrice' | 'maxPrice' | 'minRating' | 'sort' | 'page';

/** Catalogue filters kept in the URL, so they survive reloads and can be shared. */
export function useProductFilters() {
  const [params, setParams] = useSearchParams();

  const query = useMemo<ProductQuery>(() => {
    const sort = params.get('sort') as ProductSort | null;
    return {
      keyword: params.get('keyword') || undefined,
      category: params.get('category') || undefined,
      minPrice: numberParam(params.get('minPrice')),
      maxPrice: numberParam(params.get('maxPrice')),
      minRating: numberParam(params.get('minRating')),
      sort: sort && SORT_OPTIONS.some((o) => o.value === sort) ? sort : 'newest',
      page: numberParam(params.get('page')) ?? 1,
    };
  }, [params]);

  /** Sets several params at once; any change other than the page goes back to page 1. */
  const update = useCallback(
    (changes: Partial<Record<FilterKey, string | number | undefined>>) => {
      setParams((current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value === undefined || value === '' || (key === 'sort' && value === 'newest') || (key === 'page' && value === 1)) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
        }
        if (!('page' in changes)) next.delete('page');
        return next;
      });
    },
    [setParams],
  );

  const clear = useCallback(() => {
    setParams((current) => {
      const next = new URLSearchParams();
      const keyword = current.get('keyword');
      if (keyword) next.set('keyword', keyword);
      return next;
    });
  }, [setParams]);

  const activeCount = [query.category, query.minPrice ?? query.maxPrice, query.minRating].filter((v) => v != null).length;

  return { query, update, clear, activeCount };
}
