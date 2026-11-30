import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import { PageTitle } from '../../components/atoms/PageTitle';
import { PageLoader } from '../../components/atoms/PageLoader';
import { OrdersLinkCard } from '../../components/molecules/account/OrdersLinkCard';
import { ProfileSummaryCard } from '../../components/organisms/account/ProfileSummaryCard';
import { EditProfileForm } from '../../components/organisms/account/EditProfileForm';
import { ChangePasswordForm } from '../../components/organisms/account/ChangePasswordForm';
import { useAuth } from '../../hooks/useAuth';

export default function AccountPage() {
  const { user } = useAuth();
  if (!user) return <PageLoader />;

  return (
    <>
      <PageTitle title="My account" subtitle="Manage your profile and password." />
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3} sx={{ position: { md: 'sticky' }, top: { md: 96 } }}>
            <ProfileSummaryCard user={user} />
            <OrdersLinkCard />
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            {/* Re-mount when the saved profile changes, so the form starts from it. */}
            <EditProfileForm key={user.updatedAt} user={user} />
            <ChangePasswordForm />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
