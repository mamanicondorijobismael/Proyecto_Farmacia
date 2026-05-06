import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Chip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Grid, IconButton, Tooltip, Stack, Switch, FormControlLabel,
} from '@mui/material';
import { Add, Edit, Email, Phone, LocationOn, LocalShipping } from '@mui/icons-material';
import { useSupplierStore } from '../store';
import { formatDate } from '../utils';

export default function SuppliersPage() {
  const { suppliers, addSupplier, updateSupplier } = useSupplierStore();

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', contactPerson: '', phone: '', email: '', address: '', isActive: true });

  const openCreate = () => {
    setEditId(null);
    setForm({ name: '', contactPerson: '', phone: '', email: '', address: '', isActive: true });
    setOpen(true);
  };

  const openEdit = (id: string) => {
    const s = suppliers.find((s) => s.id === id)!;
    setEditId(id);
    setForm({ name: s.name, contactPerson: s.contactPerson, phone: s.phone, email: s.email, address: s.address, isActive: s.isActive });
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.contactPerson) return;
    if (editId) updateSupplier(editId, form);
    else addSupplier(form);
    setOpen(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={800}>Proveedores</Typography>
          <Typography variant="body2" color="text.secondary">
            {suppliers.filter((s) => s.isActive).length} proveedor(es) activo(s)
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
          Nuevo Proveedor
        </Button>
      </Box>

      <Grid container spacing={2.5}>
        {suppliers.map((supplier) => (
          <Grid item xs={12} md={6} key={supplier.id}>
            <Card sx={{ opacity: supplier.isActive ? 1 : 0.6, transition: 'all 0.2s', '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.12)' } }}>
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ width: 44, height: 44, bgcolor: 'primary.light', borderRadius: '12px' }}>
                      <LocalShipping sx={{ fontSize: 22 }} />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '0.95rem' }}>
                        {supplier.name}
                      </Typography>
                      <Chip
                        label={supplier.isActive ? 'Activo' : 'Inactivo'}
                        size="small"
                        color={supplier.isActive ? 'success' : 'default'}
                        sx={{ fontWeight: 700, fontSize: '0.68rem', height: 20 }}
                      />
                    </Box>
                  </Box>
                  <Tooltip title="Editar">
                    <IconButton size="small" onClick={() => openEdit(supplier.id)}>
                      <Edit fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Stack spacing={0.8}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 22, height: 22, bgcolor: 'grey.100' }}>
                      <Typography variant="caption" sx={{ fontSize: '0.65rem' }}>👤</Typography>
                    </Avatar>
                    <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>{supplier.contactPerson}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Phone sx={{ fontSize: 16, color: 'text.disabled' }} />
                    <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>{supplier.phone}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Email sx={{ fontSize: 16, color: 'text.disabled' }} />
                    <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>{supplier.email}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationOn sx={{ fontSize: 16, color: 'text.disabled' }} />
                    <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>{supplier.address}</Typography>
                  </Box>
                </Stack>

                <Typography variant="caption" color="text.disabled" display="block" mt={1.5}>
                  Registrado el {formatDate(supplier.createdAt)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>{editId ? 'Editar Proveedor' : 'Nuevo Proveedor'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Nombre de la empresa" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Persona de contacto" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Teléfono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Dirección" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={<Switch checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />}
                label="Proveedor activo"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSave}>
            {editId ? 'Guardar cambios' : 'Registrar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
