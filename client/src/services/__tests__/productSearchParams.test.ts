import { describe, expect, it } from 'vitest';
import { productSearchParams } from '../productsApi';

describe('productSearchParams', () => {
  it('maps filters to the API query format', () => {
    const params = new URLSearchParams(
      productSearchParams({ keyword: 'phone', category: 'Smartphones', minPrice: 1000, maxPrice: 5000, minRating: 4, sort: 'price_asc', page: 2 }),
    );
    expect(Object.fromEntries(params)).toEqual({
      keyword: 'phone',
      category: 'Smartphones',
      'price[gte]': '1000',
      'price[lte]': '5000',
      'ratings[gte]': '4',
      sort: 'price_asc',
      page: '2',
    });
  });

  it('leaves out page 1 and empty values', () => {
    expect(productSearchParams({ page: 1 })).toBe('');
  });
});
