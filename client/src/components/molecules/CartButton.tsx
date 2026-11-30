import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { Link as RouterLink } from 'react-router';
import { useCart } from '../../hooks/useCart';

export function CartButton() {
  const { count } = useCart();
  return (
    <Tooltip title="Cart">
      <IconButton component={RouterLink} to="/cart" aria-label={`Cart, ${count} items`}>
        <Badge badgeContent={count} color="primary" max={99} data-testid="cart-count">
          <ShoppingCartOutlinedIcon />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}
