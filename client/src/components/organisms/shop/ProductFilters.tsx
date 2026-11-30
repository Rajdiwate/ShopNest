import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Rating from '@mui/material/Rating';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useGetCategoriesQuery } from '../../../services/productsApi';
import { PRICE_RANGES } from '../../../lib/constants';
import { useProductFilters } from '../../../hooks/useProductFilters';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <Typography variant="overline" color="textSecondary" component="h3">
        {title}
      </Typography>
      {children}
    </div>
  );
}

export function ProductFilters() {
  const { query, update, clear, activeCount } = useProductFilters();
  const { data: categories, isLoading } = useGetCategoriesQuery();
  const priceIndex = PRICE_RANGES.findIndex((r) => r.min === query.minPrice && r.max === query.maxPrice);

  return (
    <Stack spacing={2.5} divider={<Divider flexItem />}>
      <Section title="Category">
        <List dense disablePadding>
          <ListItemButton selected={!query.category} onClick={() => update({ category: undefined })} sx={{ borderRadius: 1 }}>
            <ListItemText primary="All categories" />
          </ListItemButton>
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} height={34} sx={{ mx: 2 }} />)
            : categories?.map((category) => (
                <ListItemButton
                  key={category}
                  selected={query.category === category}
                  onClick={() => update({ category })}
                  sx={{ borderRadius: 1 }}
                >
                  <ListItemText primary={category} />
                </ListItemButton>
              ))}
        </List>
      </Section>

      <Section title="Price">
        <RadioGroup
          value={priceIndex}
          onChange={(e) => {
            const range = PRICE_RANGES[Number(e.target.value)];
            update({ minPrice: range?.min, maxPrice: range?.max });
          }}
        >
          <FormControlLabel value={-1} control={<Radio size="small" />} label="Any price" />
          {PRICE_RANGES.map((range, i) => (
            <FormControlLabel key={range.label} value={i} control={<Radio size="small" />} label={range.label} />
          ))}
        </RadioGroup>
      </Section>

      <Section title="Customer rating">
        <RadioGroup value={query.minRating ?? 0} onChange={(e) => update({ minRating: Number(e.target.value) || undefined })}>
          <FormControlLabel value={0} control={<Radio size="small" />} label="Any rating" />
          {[4, 3, 2].map((stars) => (
            <FormControlLabel
              key={stars}
              value={stars}
              control={<Radio size="small" />}
              label={
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                  <Rating value={stars} readOnly size="small" />
                  <Typography variant="body2">& up</Typography>
                </Stack>
              }
            />
          ))}
        </RadioGroup>
      </Section>

      {activeCount > 0 && (
        <Button onClick={clear} variant="outlined" color="inherit">
          Clear filters
        </Button>
      )}
    </Stack>
  );
}
