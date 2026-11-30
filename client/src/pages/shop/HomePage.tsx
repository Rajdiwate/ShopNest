import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import { Link as RouterLink } from 'react-router';
import { ProductGrid } from '../../components/organisms/ProductGrid';
import { useGetCategoriesQuery, useGetProductsQuery } from '../../services/productsApi';
import { formatPrice } from '../../lib/format';
import { FREE_SHIPPING_FROM } from '../../lib/pricing';
import { orange } from '../../theme/theme';

const PERKS = [
  { icon: <LocalShippingOutlinedIcon />, title: 'Free shipping', text: `On orders over ${formatPrice(FREE_SHIPPING_FROM)}` },
  { icon: <PaymentsOutlinedIcon />, title: 'Cash on delivery', text: 'Pay when your order arrives' },
  { icon: <VerifiedOutlinedIcon />, title: 'Honest reviews', text: 'From people who bought it' },
];

function SectionHeader({ title, to }: { title: string; to: string }) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
      <Typography variant="h5" component="h2">
        {title}
      </Typography>
      <Button component={RouterLink} to={to} endIcon={<ArrowForwardRoundedIcon />}>
        View all
      </Button>
    </Stack>
  );
}

export default function HomePage() {
  const { data: categories, isLoading: categoriesLoading } = useGetCategoriesQuery();
  const latest = useGetProductsQuery({ sort: 'newest', limit: 8 });
  const topRated = useGetProductsQuery({ sort: 'rating', limit: 4 });

  return (
    <Stack spacing={{ xs: 5, md: 7 }}>
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 3, sm: 5, md: 7 },
          borderRadius: 4,
          position: 'relative',
          overflow: 'hidden',
          backgroundImage: `radial-gradient(circle at 85% 20%, ${orange[200]} 0, transparent 45%), radial-gradient(circle at 70% 90%, ${orange[100]} 0, transparent 40%)`,
          '.dark &': {
            backgroundImage: `radial-gradient(circle at 85% 20%, ${orange[950]} 0, transparent 45%), radial-gradient(circle at 70% 90%, ${orange[900]}55 0, transparent 40%)`,
          },
        }}
      >
        <Box sx={{ maxWidth: 620, position: 'relative' }}>
          <Chip label="New arrivals every week" color="primary" size="small" sx={{ mb: 2 }} />
          <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '2.2rem', sm: '3rem', md: '3.6rem' }, lineHeight: 1.05 }}>
            Everything you need, delivered to your door.
          </Typography>
          <Typography color="textSecondary" sx={{ mt: 2, fontSize: { sm: '1.1rem' } }}>
            Phones, laptops, fashion, home and more, with honest reviews and simple checkout.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
            <Button variant="contained" size="large" component={RouterLink} to="/products" endIcon={<ArrowForwardRoundedIcon />}>
              Shop now
            </Button>
            <Button variant="outlined" color="inherit" size="large" component={RouterLink} to="/products?sort=rating">
              See top rated
            </Button>
          </Stack>
        </Box>
      </Paper>

      <section>
        <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
          Shop by category
        </Typography>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {categoriesLoading
            ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} variant="rounded" width={96} height={36} sx={{ borderRadius: 999 }} />)
            : categories?.map((category) => (
                <Chip
                  key={category}
                  label={category}
                  component={RouterLink}
                  to={`/products?category=${encodeURIComponent(category)}`}
                  clickable
                  variant="outlined"
                  sx={{ height: 38, px: 1, fontSize: '0.95rem', '&:hover': { borderColor: 'primary.main' } }}
                />
              ))}
        </Stack>
      </section>

      <section>
        <SectionHeader title="New arrivals" to="/products" />
        <ProductGrid products={latest.data?.products} loading={latest.isLoading} skeletons={8} />
      </section>

      <Grid container spacing={2}>
        {PERKS.map((perk) => (
          <Grid key={perk.title} size={{ xs: 12, sm: 4 }}>
            <Paper variant="outlined" sx={{ p: 2.5, display: 'flex', gap: 2, alignItems: 'center', height: '100%' }}>
              <Box sx={{ color: 'primary.main', display: 'flex' }}>{perk.icon}</Box>
              <div>
                <Typography sx={{ fontWeight: 600 }}>{perk.title}</Typography>
                <Typography variant="body2" color="textSecondary">
                  {perk.text}
                </Typography>
              </div>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <section>
        <SectionHeader title="Top rated" to="/products?sort=rating" />
        <ProductGrid products={topRated.data?.products} loading={topRated.isLoading} skeletons={4} />
      </section>
    </Stack>
  );
}
