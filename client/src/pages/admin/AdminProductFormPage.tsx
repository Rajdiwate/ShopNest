import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { Link as RouterLink, useNavigate, useParams } from 'react-router';
import { PageLoader } from '../../components/atoms/PageLoader';
import { PageTitle } from '../../components/atoms/PageTitle';
import { ProductForm } from '../../components/organisms/admin/ProductForm';
import { useCreateProductMutation, useGetProductQuery, useUpdateProductMutation } from '../../services/productsApi';
import { useNotify } from '../../hooks/useNotify';
import { getErrorMessage } from '../../lib/errors';
import type { ProductInput } from '../../types';

export default function AdminProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const { data: product, isLoading, error: loadError } = useGetProductQuery(id ?? '', { skip: !id });
  const [createProduct, createState] = useCreateProductMutation();
  const [updateProduct, updateState] = useUpdateProductMutation();
  const saveState = id ? updateState : createState;

  const back = (
    <Button component={RouterLink} to="/admin/products" startIcon={<ArrowBackRoundedIcon />} color="inherit" sx={{ mb: 1 }}>
      Products
    </Button>
  );

  if (id && isLoading) return <PageLoader />;
  if (id && (loadError || !product)) {
    return (
      <>
        {back}
        <Alert severity="error">{getErrorMessage(loadError, 'This product could not be found.')}</Alert>
      </>
    );
  }

  const save = async (input: ProductInput) => {
    try {
      if (id) {
        await updateProduct({ id, ...input }).unwrap();
        notify('Product saved');
      } else {
        await createProduct(input).unwrap();
        notify('Product created');
      }
      navigate('/admin/products');
    } catch {
      // The form shows the API's message.
    }
  };

  return (
    <>
      {back}
      <PageTitle title={id ? 'Edit product' : 'New product'} subtitle={id ? product?.name : 'Add a product to the catalogue'} />
      <ProductForm
        key={product?._id ?? 'new'}
        initial={product}
        submitLabel={id ? 'Save changes' : 'Create product'}
        saving={saveState.isLoading}
        error={saveState.error ? getErrorMessage(saveState.error) : undefined}
        onSubmit={save}
      />
    </>
  );
}
