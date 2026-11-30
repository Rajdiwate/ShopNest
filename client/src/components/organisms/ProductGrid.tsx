import type { ReactNode } from 'react';
import Grid from '@mui/material/Grid';
import { ProductCard } from '../molecules/ProductCard';
import { ProductCardSkeleton } from '../molecules/ProductCardSkeleton';
import type { Product } from '../../types';

type Props = {
  products?: Product[];
  loading?: boolean;
  skeletons?: number;
  empty?: ReactNode;
  columns?: { xs?: number; sm?: number; md?: number; lg?: number };
};

export function ProductGrid({ products, loading, skeletons = 8, empty, columns = { xs: 6, sm: 4, md: 3 } }: Props) {
  if (!loading && products && products.length === 0) return <>{empty}</>;
  return (
    <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
      {loading
        ? Array.from({ length: skeletons }, (_, i) => (
            <Grid key={i} size={columns}>
              <ProductCardSkeleton />
            </Grid>
          ))
        : products?.map((product) => (
            <Grid key={product._id} size={columns}>
              <ProductCard product={product} />
            </Grid>
          ))}
    </Grid>
  );
}
