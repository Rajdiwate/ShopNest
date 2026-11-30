import Button from '@mui/material/Button';
import ExploreOffOutlinedIcon from '@mui/icons-material/ExploreOffOutlined';
import { Link as RouterLink } from 'react-router';
import { EmptyState } from '../../components/molecules/EmptyState';

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={<ExploreOffOutlinedIcon />}
      title="Page not found"
      description="The page you're looking for doesn't exist or has moved."
      action={
        <Button variant="contained" component={RouterLink} to="/">
          Back to home
        </Button>
      }
    />
  );
}
