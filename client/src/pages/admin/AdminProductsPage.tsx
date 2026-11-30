import { useState } from 'react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { Link as RouterLink } from 'react-router';
import { PageTitle } from '../../components/atoms/PageTitle';
import { ProductImage } from '../../components/atoms/ProductImage';
import { StockBadge } from '../../components/atoms/StockBadge';
import { ConfirmDialog } from '../../components/molecules/ConfirmDialog';
import { EmptyState } from '../../components/molecules/EmptyState';
import { useDeleteProductMutation, useGetProductsQuery } from '../../services/productsApi';
import { useNotify } from '../../hooks/useNotify';
import { formatPrice } from '../../lib/format';
import { getErrorMessage } from '../../lib/errors';
import { useDebouncedValue } from './useDebouncedValue';
import type { Product } from '../../types';

const hideOnSmall = { display: { xs: 'none', md: 'table-cell' } };
const hideButtonOnSmall = { display: { xs: 'none', md: 'inline-flex' } };

export default function AdminProductsPage() {
  const notify = useNotify();
  const [search, setSearch] = useState('');
  const keyword = useDebouncedValue(search.trim());
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  // A new search starts from the first page.
  const [lastKeyword, setLastKeyword] = useState(keyword);
  if (lastKeyword !== keyword) {
    setLastKeyword(keyword);
    setPage(0);
  }

  const { data, isLoading, isFetching, error } = useGetProductsQuery({
    keyword: keyword || undefined,
    page: page + 1,
    limit: rowsPerPage,
  });
  const [deleteProduct, { isLoading: deleting }] = useDeleteProductMutation();

  // Deleting the last product on a page steps back one page.
  if (data && !isFetching && data.products.length === 0 && page > 0) setPage(page - 1);

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteProduct(toDelete._id).unwrap();
      notify(`Deleted ${toDelete.name}`);
      setToDelete(null);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageTitle
        title="Products"
        subtitle={data ? `${data.productCount} products in the catalogue` : 'Manage the catalogue'}
        action={
          <Button component={RouterLink} to="/admin/products/new" variant="contained" startIcon={<AddRoundedIcon />}>
            New product
          </Button>
        }
      />

      <Card>
        <Stack sx={{ p: 2 }}>
          <TextField
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name"
            size="small"
            sx={{ maxWidth: 360 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
              htmlInput: { 'aria-label': 'Search products' },
            }}
          />
        </Stack>
        <LinearProgress sx={{ visibility: isFetching && !isLoading ? 'visible' : 'hidden', height: 2 }} />

        {error ? (
          <Alert severity="error" sx={{ m: 2 }}>
            {getErrorMessage(error)}
          </Alert>
        ) : !isLoading && data?.products.length === 0 ? (
          <EmptyState
            icon={<Inventory2OutlinedIcon />}
            title={keyword ? 'No matching products' : 'No products yet'}
            description={keyword ? `Nothing matches "${keyword}".` : 'Add your first product to start selling.'}
            action={
              !keyword && (
                <Button component={RouterLink} to="/admin/products/new" variant="contained">
                  New product
                </Button>
              )
            }
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell sx={hideOnSmall}>Category</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell>Stock</TableCell>
                  <TableCell sx={hideOnSmall}>Rating</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading
                  ? Array.from({ length: 5 }, (_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={6}>
                          <Skeleton height={44} />
                        </TableCell>
                      </TableRow>
                    ))
                  : data?.products.map((product) => (
                      <TableRow key={product._id} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                        <TableCell>
                          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 200 }}>
                            <ProductImage src={product.images[0]?.url} alt="" sx={{ width: 48, flexShrink: 0 }} />
                            <Typography
                              component={RouterLink}
                              to={`/admin/products/${product._id}/edit`}
                              variant="body2"
                              sx={{ fontWeight: 600, color: 'text.primary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                            >
                              {product.name}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell sx={hideOnSmall}>{product.category}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                          {formatPrice(product.price)}
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            <StockBadge stock={product.stock} />
                            {product.stock > 0 && (
                              <Typography variant="body2" color="textSecondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                                {product.stock}
                              </Typography>
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ ...hideOnSmall, whiteSpace: 'nowrap' }}>
                          {product.numOfReviews > 0 ? `${product.ratings.toFixed(1)} ★ (${product.numOfReviews})` : '—'}
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                          <Tooltip title="Edit">
                            <IconButton component={RouterLink} to={`/admin/products/${product._id}/edit`} size="small" aria-label={`Edit ${product.name}`}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reviews">
                            <IconButton
                              component={RouterLink}
                              to={`/admin/reviews?product=${product._id}`}
                              size="small"
                              aria-label={`Reviews of ${product.name}`}
                              sx={hideButtonOnSmall}
                            >
                              <RateReviewOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="View in store">
                            <IconButton
                              component={RouterLink}
                              to={`/products/${product._id}`}
                              target="_blank"
                              size="small"
                              aria-label={`View ${product.name} in the store`}
                              sx={hideButtonOnSmall}
                            >
                              <OpenInNewRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton onClick={() => setToDelete(product)} size="small" color="error" aria-label={`Delete ${product.name}`}>
                              <DeleteOutlineRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {data && data.filteredProductsCount > 0 && (
          <TablePagination
            component="div"
            count={data.filteredProductsCount}
            page={page}
            onPageChange={(_, next) => setPage(next)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 25, 50]}
          />
        )}
      </Card>

      <ConfirmDialog
        open={toDelete != null}
        title="Delete product?"
        description={`${toDelete?.name ?? 'This product'} will be removed from the store, with its reviews. Past orders keep their copy. This can't be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
