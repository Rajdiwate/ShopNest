import { useState } from 'react';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Drawer from '@mui/material/Drawer';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import { ProductGrid } from '../../components/organisms/ProductGrid';
import { ProductFilters } from '../../components/organisms/shop/ProductFilters';
import { EmptyState } from '../../components/molecules/EmptyState';
import { useGetProductsQuery } from '../../services/productsApi';
import { useProductFilters } from '../../hooks/useProductFilters';
import { PRICE_RANGES, SORT_OPTIONS } from '../../lib/constants';
import { getErrorMessage } from '../../lib/errors';
import type { ProductSort } from '../../types';

export default function ProductsPage() {
  const { query, update, clear, activeCount } = useProductFilters();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { data, isLoading, isFetching, error, refetch } = useGetProductsQuery(query);

  const pageCount = data ? Math.max(1, Math.ceil(data.filteredProductsCount / data.resultsPerPage)) : 1;
  const priceLabel = PRICE_RANGES.find((r) => r.min === query.minPrice && r.max === query.maxPrice)?.label;

  const chips = [
    query.keyword && { label: `“${query.keyword}”`, onDelete: () => update({ keyword: undefined }) },
    query.category && { label: query.category, onDelete: () => update({ category: undefined }) },
    priceLabel && { label: priceLabel, onDelete: () => update({ minPrice: undefined, maxPrice: undefined }) },
    query.minRating && { label: `${query.minRating}★ & up`, onDelete: () => update({ minRating: undefined }) },
  ].filter(Boolean) as { label: string; onDelete: () => void }[];

  return (
    <>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, justifyContent: 'space-between', alignItems: { sm: 'flex-end' } }}>
        <div>
          <Typography variant="h4" component="h1">
            {query.category ?? (query.keyword ? 'Search results' : 'All products')}
          </Typography>
          <Typography color="textSecondary" sx={{ mt: 0.5 }} aria-live="polite">
            {data ? `${data.filteredProductsCount} ${data.filteredProductsCount === 1 ? 'product' : 'products'}` : ' '}
          </Typography>
        </div>
        <Stack direction="row" spacing={1}>
          <Badge badgeContent={activeCount} color="primary" sx={{ display: { md: 'none' } }}>
            <Button variant="outlined" color="inherit" startIcon={<TuneRoundedIcon />} onClick={() => setFiltersOpen(true)}>
              Filters
            </Button>
          </Badge>
          <TextField
            select
            size="small"
            label="Sort by"
            value={query.sort}
            onChange={(e) => update({ sort: e.target.value as ProductSort })}
            sx={{ minWidth: 190 }}
          >
            {SORT_OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </Stack>

      <Grid container spacing={4}>
        <Grid size={{ md: 3 }} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Box component="aside" aria-label="Filters" sx={{ position: 'sticky', top: 88 }}>
            <ProductFilters />
          </Box>
        </Grid>

        <Grid size={{ xs: 12, md: 9 }}>
          {chips.length > 0 && (
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 2 }}>
              {chips.map((chip) => (
                <Chip key={chip.label} label={chip.label} onDelete={chip.onDelete} />
              ))}
            </Stack>
          )}

          {error ? (
            <Alert severity="error" action={<Button color="inherit" onClick={refetch}>Retry</Button>}>
              {getErrorMessage(error)}
            </Alert>
          ) : (
            <Box sx={{ opacity: isFetching && !isLoading ? 0.6 : 1, transition: 'opacity 150ms' }}>
              <ProductGrid
                products={data?.products}
                loading={isLoading}
                skeletons={9}
                columns={{ xs: 6, sm: 4 }}
                empty={
                  <EmptyState
                    icon={<SearchOffRoundedIcon />}
                    title="No products match"
                    description="Try another search or remove some filters."
                    action={
                      <Button variant="contained" onClick={() => (query.keyword ? update({ keyword: undefined }) : clear())}>
                        Clear {query.keyword ? 'search' : 'filters'}
                      </Button>
                    }
                  />
                }
              />
            </Box>
          )}

          {pageCount > 1 && (
            <Stack sx={{ alignItems: 'center', mt: 4 }}>
              <Pagination
                count={pageCount}
                page={query.page}
                color="primary"
                shape="rounded"
                onChange={(_, page) => {
                  update({ page });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </Stack>
          )}
        </Grid>
      </Grid>

      <Drawer anchor="left" open={filtersOpen} onClose={() => setFiltersOpen(false)} slotProps={{ paper: { sx: { width: 300, p: 2.5 } } }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Filters</Typography>
          <IconButton aria-label="Close filters" onClick={() => setFiltersOpen(false)}>
            <CloseRoundedIcon />
          </IconButton>
        </Stack>
        <ProductFilters />
        <Button variant="contained" sx={{ mt: 3 }} onClick={() => setFiltersOpen(false)}>
          Show {data?.filteredProductsCount ?? ''} results
        </Button>
      </Drawer>
    </>
  );
}
