import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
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
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { PageTitle } from '../../components/atoms/PageTitle';
import { UserAvatar } from '../../components/atoms/UserAvatar';
import { ConfirmDialog } from '../../components/molecules/ConfirmDialog';
import { EmptyState } from '../../components/molecules/EmptyState';
import { useDeleteUserMutation, useGetUsersQuery, useUpdateUserRoleMutation } from '../../services/usersApi';
import { useAuth } from '../../hooks/useAuth';
import { useNotify } from '../../hooks/useNotify';
import { formatDate } from '../../lib/format';
import { getErrorMessage } from '../../lib/errors';
import type { Role, User } from '../../types';

const hideOnSmall = { display: { xs: 'none', md: 'table-cell' } };

export default function AdminUsersPage() {
  const notify = useNotify();
  const { user: me } = useAuth();
  const { data: users = [], isLoading, error } = useGetUsersQuery();
  const [updateRole] = useUpdateUserRoleMutation();
  const [deleteUser, { isLoading: deleting }] = useDeleteUserMutation();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [toDelete, setToDelete] = useState<User | null>(null);

  const term = search.trim().toLowerCase();
  const visible = term ? users.filter((u) => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)) : users;
  const currentPage = Math.min(page, Math.max(0, Math.ceil(visible.length / rowsPerPage) - 1));
  const rows = visible.slice(currentPage * rowsPerPage, currentPage * rowsPerPage + rowsPerPage);
  const admins = users.filter((u) => u.role === 'admin').length;

  const changeRole = async (user: User, role: Role) => {
    try {
      await updateRole({ id: user._id, role }).unwrap();
      notify(role === 'admin' ? `${user.name} is now an admin` : `${user.name} is now a customer`);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteUser(toDelete._id).unwrap();
      notify(`Deleted ${toDelete.name}`);
      setToDelete(null);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageTitle title="Users" subtitle={isLoading ? 'Everyone with an account' : `${users.length} accounts · ${admins} admins`} />

      <Card>
        <Stack sx={{ p: 2 }}>
          <TextField
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Search by name or email"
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
              htmlInput: { 'aria-label': 'Search users' },
            }}
          />
        </Stack>

        {error ? (
          <Alert severity="error" sx={{ m: 2 }}>
            {getErrorMessage(error)}
          </Alert>
        ) : isLoading ? (
          <Stack spacing={1} sx={{ p: 2 }}>
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} height={48} />
            ))}
          </Stack>
        ) : visible.length === 0 ? (
          <EmptyState icon={<PeopleOutlineRoundedIcon />} title="No matching users" description={`Nobody matches "${search.trim()}".`} />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell sx={hideOnSmall}>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell sx={hideOnSmall}>Joined</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((user) => {
                    const isMe = user._id === me?._id;
                    return (
                      <TableRow key={user._id} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                        <TableCell>
                          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
                            <UserAvatar user={user} size={36} />
                            <Stack sx={{ minWidth: 0 }}>
                              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                                <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                                  {user.name}
                                </Typography>
                                {isMe && <Chip label="You" size="small" color="primary" />}
                              </Stack>
                              <Typography variant="caption" color="textSecondary" noWrap sx={{ display: { md: 'none' } }}>
                                {user.email}
                              </Typography>
                            </Stack>
                          </Stack>
                        </TableCell>
                        <TableCell sx={hideOnSmall}>{user.email}</TableCell>
                        <TableCell>
                          <Tooltip title={isMe ? "You can't change your own role" : ''}>
                            <span>
                              <Select
                                size="small"
                                value={user.role}
                                disabled={isMe}
                                onChange={(e) => changeRole(user, e.target.value as Role)}
                                inputProps={{ 'aria-label': `Role of ${user.name}` }}
                                sx={{ minWidth: 110 }}
                              >
                                <MenuItem value="user">Customer</MenuItem>
                                <MenuItem value="admin">Admin</MenuItem>
                              </Select>
                            </span>
                          </Tooltip>
                        </TableCell>
                        <TableCell sx={{ ...hideOnSmall, whiteSpace: 'nowrap' }}>{formatDate(user.createdAt)}</TableCell>
                        <TableCell align="right">
                          <Tooltip title={isMe ? "You can't delete your own account" : 'Delete user'}>
                            <span>
                              <IconButton
                                color="error"
                                size="small"
                                disabled={isMe}
                                onClick={() => setToDelete(user)}
                                aria-label={`Delete ${user.name}`}
                              >
                                <DeleteOutlineRoundedIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={visible.length}
              page={currentPage}
              onPageChange={(_, next) => setPage(next)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={toDelete != null}
        title="Delete user?"
        description={`${toDelete?.name ?? 'This user'} (${toDelete?.email ?? ''}) loses their account. Their past orders stay in the store. This can't be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
