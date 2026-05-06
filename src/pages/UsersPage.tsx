import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Chip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Stack, Select, MenuItem, FormControl, InputLabel, Switch, FormControlLabel,
  Grid, IconButton, Tooltip,
} from '@mui/material';
import { Add, Edit, People } from '@mui/icons-material';
import { useUserMgmtStore, useAuthStore } from '../store';
import { getRoleLabel, getRoleColor, formatDate, formatDateTime } from '../utils';
import { UserRole } from '../types';

export default function UsersPage() {
  const { users, addUser, updateUser } = useUserMgmtStore();
  const { currentUser } = useAuthStore();

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: '', username: '', email: '',
    role: UserRole.CASHIER as UserRole, isActive: true,
  });

  const openCreate = () => {
    setEditId(null);
    setForm({ fullName: '', username: '', email: '', role: UserRole.CASHIER, isActive: true });
    setOpen(true);
  };

  const openEdit = (id: string) => {
    const u = users.find((u) => u.id === id)!;
    setEditId(id);
    setForm({ fullName: u.fullName, username: u.username, email: u.email, role: u.role, isActive: u.isActive });
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.fullName || !form.username || !form.email) return;
    if (editId) {
      updateUser(editId, form);
    } else {
      addUser({ ...form, lastLogin: undefined });
    }
    setOpen(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={800}>Gestión de Usuarios</Typography>
          <Typography variant="body2" color="text.secondary">{users.length} usuarios registrados</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
          Nuevo Usuario
        </Button>
      </Box>

      {/* Summary */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Administradores', role: UserRole.ADMIN, color: '#c62828' },
          { label: 'Farmacéuticos', role: UserRole.PHARMACIST, color: '#1565c0' },
          { label: 'Cajeros', role: UserRole.CASHIER, color: '#2e7d32' },
        ].map((r) => {
          const count = users.filter((u) => u.role === r.role && u.isActive).length;
          return (
            <Grid item xs={4} key={r.role}>
              <Card>
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="caption" color="text.secondary">{r.label}</Typography>
                  <Typography variant="h4" fontWeight={800} sx={{ color: r.color }}>{count}</Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Usuario</TableCell>
                <TableCell>Username</TableCell>
                <TableCell>Email</TableCell>
                <TableCell align="center">Rol</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell>Registro</TableCell>
                <TableCell>Último acceso</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id} sx={{ opacity: user.isActive ? 1 : 0.5 }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: user.isActive ? 'primary.main' : 'grey.400', fontSize: '0.8rem', fontWeight: 700 }}>
                        {user.fullName.charAt(0)}
                      </Avatar>
                      <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.85rem' }}>
                        {user.fullName}
                        {user.id === currentUser?.id && (
                          <Chip label="Tú" size="small" sx={{ ml: 0.5, height: 16, fontSize: '0.65rem' }} />
                        )}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>
                      {user.username}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>{user.email}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={getRoleLabel(user.role)}
                      color={getRoleColor(user.role)}
                      size="small"
                      sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={user.isActive ? 'Activo' : 'Inactivo'}
                      color={user.isActive ? 'success' : 'default'}
                      size="small"
                      variant={user.isActive ? 'filled' : 'outlined'}
                      sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">{formatDate(user.createdAt)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {user.lastLogin ? formatDateTime(user.lastLogin) : '—'}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Editar">
                      <IconButton size="small" onClick={() => openEdit(user.id)}>
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>{editId ? 'Editar Usuario' : 'Nuevo Usuario'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Nombre completo" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Rol</InputLabel>
                <Select value={form.role} label="Rol" onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}>
                  <MenuItem value={UserRole.ADMIN}>Administrador</MenuItem>
                  <MenuItem value={UserRole.PHARMACIST}>Farmacéutico</MenuItem>
                  <MenuItem value={UserRole.CASHIER}>Cajero</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={<Switch checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />}
                label="Usuario activo"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSave}>
            {editId ? 'Guardar cambios' : 'Crear usuario'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
