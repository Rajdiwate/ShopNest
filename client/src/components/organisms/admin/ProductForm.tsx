import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { ImageUrlList } from '../../molecules/admin/ImageUrlList';
import { useGetCategoriesQuery } from '../../../services/productsApi';
import { hasErrors, type FieldErrors } from '../../../lib/validation';
import type { Image, ProductInput } from '../../../types';

interface Values {
  name: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  images: string[];
}

const toValues = (product?: ProductInput): Values => ({
  name: product?.name ?? '',
  description: product?.description ?? '',
  price: product ? String(product.price) : '',
  stock: product ? String(product.stock) : '1',
  category: product?.category ?? '',
  images: product?.images.map((image) => image.url) ?? [],
});

function validate(values: Values): FieldErrors<Values> {
  const price = Number(values.price);
  const stock = Number(values.stock);
  return {
    name: !values.name.trim() ? 'Enter a product name' : values.name.trim().length > 120 ? 'Keep the name under 120 characters' : undefined,
    description: !values.description.trim() ? 'Describe the product' : undefined,
    price: values.price === '' || !(price > 0) ? 'Enter a price above ₹0' : price > 99999999 ? 'Price is too large' : undefined,
    stock:
      values.stock === '' || !Number.isInteger(stock) || stock < 0
        ? 'Enter a whole number of 0 or more'
        : stock > 9999
          ? 'Stock can have at most 4 digits'
          : undefined,
    category: !values.category.trim() ? 'Pick or type a category' : undefined,
    images: values.images.length === 0 ? 'Add at least one image' : undefined,
  };
}

type Props = {
  initial?: ProductInput;
  submitLabel: string;
  saving?: boolean;
  error?: string;
  onSubmit: (product: ProductInput) => void;
};

/** Create or edit a product. Images are URLs; existing ones keep their stored id. */
export function ProductForm({ initial, submitLabel, saving, error, onSubmit }: Props) {
  const { data: categories = [] } = useGetCategoriesQuery();
  const [values, setValues] = useState<Values>(() => toValues(initial));
  const [submitted, setSubmitted] = useState(false);
  const errors = validate(values);
  const show = (field: keyof Values) => (submitted ? errors[field] : undefined);

  const set = <K extends keyof Values>(field: K, value: Values[K]) => setValues((v) => ({ ...v, [field]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors(errors)) return;
    const existing = new Map((initial?.images ?? []).map((image) => [image.url, image]));
    const images: Image[] = values.images.map((url) => existing.get(url) ?? { public_id: url, url });
    onSubmit({
      name: values.name.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      stock: Number(values.stock),
      category: values.category.trim(),
      images,
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
                Details
              </Typography>
              <Stack spacing={2.5}>
                <TextField
                  label="Name"
                  value={values.name}
                  onChange={(e) => set('name', e.target.value)}
                  error={Boolean(show('name'))}
                  helperText={show('name')}
                  required
                  fullWidth
                />
                <TextField
                  label="Description"
                  value={values.description}
                  onChange={(e) => set('description', e.target.value)}
                  error={Boolean(show('description'))}
                  helperText={show('description')}
                  required
                  fullWidth
                  multiline
                  minRows={5}
                />
                <Autocomplete
                  freeSolo
                  options={categories}
                  value={values.category}
                  onInputChange={(_, value) => set('category', value)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Category"
                      required
                      error={Boolean(show('category'))}
                      helperText={show('category') ?? 'Pick an existing category or type a new one'}
                    />
                  )}
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
                  Price and stock
                </Typography>
                <Stack direction="row" spacing={2}>
                  <TextField
                    label="Price"
                    type="number"
                    value={values.price}
                    onChange={(e) => set('price', e.target.value)}
                    error={Boolean(show('price'))}
                    helperText={show('price')}
                    required
                    fullWidth
                    slotProps={{
                      input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> },
                      htmlInput: { min: 0, step: 'any', inputMode: 'decimal' },
                    }}
                  />
                  <TextField
                    label="Stock"
                    type="number"
                    value={values.stock}
                    onChange={(e) => set('stock', e.target.value)}
                    error={Boolean(show('stock'))}
                    helperText={show('stock')}
                    required
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: 1, inputMode: 'numeric' } }}
                  />
                </Stack>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
                  Images
                </Typography>
                <ImageUrlList value={values.images} onChange={(images) => set('images', images)} error={show('images')} />
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}
      <Stack direction="row" spacing={1.5} sx={{ mt: 3, justifyContent: 'flex-end' }}>
        <Button component={RouterLink} to="/admin/products" color="inherit" disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" loading={saving}>
          {submitLabel}
        </Button>
      </Stack>
    </form>
  );
}
