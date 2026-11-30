import { api } from './api';
import type { Product, ProductInput, ProductQuery, ProductsPage, Review } from '../types';

/** Turns a ProductQuery into the API's query string (`price[gte]=…` and so on). */
export function productSearchParams(query: ProductQuery): string {
  const params = new URLSearchParams();
  if (query.keyword) params.set('keyword', query.keyword);
  if (query.category) params.set('category', query.category);
  if (query.minPrice != null) params.set('price[gte]', String(query.minPrice));
  if (query.maxPrice != null) params.set('price[lte]', String(query.maxPrice));
  if (query.minRating != null) params.set('ratings[gte]', String(query.minRating));
  if (query.maxStock != null) params.set('stock[lte]', String(query.maxStock));
  if (query.sort) params.set('sort', query.sort);
  if (query.page && query.page > 1) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));
  return params.toString();
}

export const productsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProducts: build.query<ProductsPage, ProductQuery>({
      query: (query) => `/product?${productSearchParams(query)}`,
      providesTags: (result) => [
        'Products',
        ...(result?.products.map((p) => ({ type: 'Product' as const, id: p._id })) ?? []),
      ],
    }),
    getProduct: build.query<Product, string>({
      query: (id) => `/product/${id}`,
      transformResponse: (response: { product: Product }) => response.product,
      providesTags: (_result, _error, id) => [{ type: 'Product', id }],
    }),
    getCategories: build.query<string[], void>({
      query: () => '/categories',
      transformResponse: (response: { categories: string[] }) => response.categories,
      providesTags: ['Categories'],
    }),
    createReview: build.mutation<Product, { productId: string; rating: number; comment: string }>({
      query: ({ productId, rating, comment }) => ({
        url: '/review',
        method: 'PUT',
        body: { productId, ratings: rating, comment },
      }),
      transformResponse: (response: { product: Product }) => response.product,
      invalidatesTags: (_result, _error, { productId }) => [{ type: 'Product', id: productId }, 'Reviews'],
    }),
    getReviews: build.query<Review[], string>({
      query: (productId) => `/reviews?id=${productId}`,
      transformResponse: (response: { reviews: Review[] }) => response.reviews,
      providesTags: ['Reviews'],
    }),
    deleteReview: build.mutation<void, { productId: string; reviewId: string }>({
      query: ({ productId, reviewId }) => ({
        url: `/reviews?productId=${productId}&id=${reviewId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { productId }) => [{ type: 'Product', id: productId }, 'Reviews'],
    }),
    createProduct: build.mutation<Product, ProductInput>({
      query: (body) => ({ url: '/admin/product/new', method: 'POST', body }),
      transformResponse: (response: { product: Product }) => response.product,
      invalidatesTags: ['Products', 'Categories'],
    }),
    updateProduct: build.mutation<Product, { id: string } & Partial<ProductInput>>({
      query: ({ id, ...body }) => ({ url: `/admin/product/${id}`, method: 'PUT', body }),
      transformResponse: (response: { product: Product }) => response.product,
      invalidatesTags: (_result, _error, { id }) => ['Products', 'Categories', { type: 'Product', id }],
    }),
    deleteProduct: build.mutation<void, string>({
      query: (id) => ({ url: `/admin/product/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Products', 'Categories'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useGetCategoriesQuery,
  useCreateReviewMutation,
  useGetReviewsQuery,
  useDeleteReviewMutation,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productsApi;
