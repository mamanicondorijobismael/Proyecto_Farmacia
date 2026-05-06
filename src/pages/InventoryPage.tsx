import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Button, TextField, InputAdornment,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, IconButton, Tooltip, Select, MenuItem, FormControl, InputLabel,
  Stack, Avatar, Dialog, DialogTitle, DialogContent, DialogActions,
  Grid,
} from '@mui/material';
import {
  Search, Add, Visibility, Edit, FilterList, Inventory2,
  Warning, CheckCircle, Error as ErrorIcon, Remove,
} from '@mui/icons-material';
import { useInventoryStore, useAuthStore } from '../store';
import {
  getExpirationLabel, getExpirationColor, formatDate, formatCurrency, getTotalStock,
} from '../utils';
import { ExpirationStatus, UserRole } from '../types';

export default function InventoryPage() {
  const navigate = useNavigate();
  const { products, addProduct, addBatch } = useInventoryStore();
  const { currentUser } = useAuthStore();
  const isPharmacist = currentUser?.role !== UserRole.CASHIER;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rxFilter, setRxFilter] = useState('all');
  const [newProductOpen, setNewProductOpen] = useState(false);
  const [newBatchOpen, setNewBatchOpen] = useState<string | null>(null);

  // Product form state
  const [pForm, setPForm] = useState({ commercialName: '', genericName: '', presentation: '', description: '', requiresPrescription: false });
  // Batch form state
  const [bForm, setBForm] = useState({ batchNumber: '', quantity: 0, entryDate: '', expirationDate: '', purchasePrice: 0, salePrice: 0, supplierId: 's1', supplierName: 'Distribuidora MediFarma S.A.' });

  const filtered = products.filter((p) => {
    const matchSearch =
      !search ||
      p.commercialName.toLowerCase().includes(search.toLowerCase()) ||
      p.genericName.toLowerCase().includes(search.toLowerCase());
    const worstStatus = p.batches.reduce((worst, b) => {
      const order = [ExpirationStatus.EXPIRED, ExpirationStatus.CRITICAL, ExpirationStatus.WARNING, ExpirationStatus.GOOD];
      return order.indexOf(b.expirationStatus) < order.indexOf(worst) ? b.expirationStatus : worst;
    }, ExpirationStatus.GOOD as ExpirationStatus);
    const matchStatus = statusFilter === 'all' || worstStatus === statusFilter;
    const matchRx = rxFilter === 'all' || (rxFilter === 'rx' ? p.requiresPrescription : !p.requiresPrescription);
    return matchSearch && matchStatus && matchRx;
  });

  const getWorstBatch = (p: typeof products[0]) =>
    p.batches.sort((a, b) => a.expirationDate.getTime() - b.expirationDate.getTime())[0];

  function ExpirationStatusIcon({ status }: { status: ExpirationStatus }) {
    if (status === ExpirationStatus.GOOD) return <CheckCircle sx={{ fontSize: 18, color: 'success.main' }} />;
    if (status === ExpirationStatus.WARNING) return <Warning sx={{ fontSize: 18, color: 'warning.main' }} />;
    if (status === ExpirationStatus.CRITICAL) return <Warning sx={{ fontSize: 18, color: 'error.main' }} />;
    return <ErrorIcon sx={{ fontSize: 18, color: 'text.disabled' }} />;
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={800}>Inventario</Typography>
          <Typography variant="body2" color="text.secondary">{filtered.length} producto(s)</Typography>
        </Box>
        {isPharmacist && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setNewProductOpen(true)}>
            Nuevo Producto
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
            <TextField
              placeholder="Buscar por nombre comercial o genérico…"
              value={search} onChange={(e) => setSearch(e.target.value)}
              size="small" sx={{ flex: 1, minWidth: 200 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Estado</InputLabel>
              <Select value={statusFilter} label="Estado" onChange={(e) => setStatusFilter(e.target.value)}>
                <MenuItem value="all">Todos</MenuItem>
                <MenuItem value={ExpirationStatus.GOOD}>Vigente</MenuItem>
                <MenuItem value={ExpirationStatus.WARNING}>Por vencer</MenuItem>
                <MenuItem value={ExpirationStatus.CRITICAL}>Crítico</MenuItem>
                <MenuItem value={ExpirationStatus.EXPIRED}>Vencido</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Receta</InputLabel>
              <Select value={rxFilter} label="Receta" onChange={(e) => setRxFilter(e.target.value)}>
                <MenuItem value="all">Todos</MenuItem>
                <MenuItem value="rx">Con receta</MenuItem>
                <MenuItem value="otc">Sin receta</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Producto</TableCell>
                <TableCell>Presentación</TableCell>
                <TableCell align="center">Stock</TableCell>
                <TableCell>Próx. Vencimiento</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell align="center">Receta</TableCell>
                <TableCell align="right">Precio</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((product) => {
                const totalStock = getTotalStock(product.batches);
                const worstBatch = getWorstBatch(product);
                const worstStatus = worstBatch?.expirationStatus ?? ExpirationStatus.GOOD;
                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.85rem' }}>
                          {product.commercialName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {product.genericName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>{product.presentation}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${totalStock} ud.`}
                        size="small"
                        color={totalStock === 0 ? 'default' : totalStock < 10 ? 'error' : 'primary'}
                        variant={totalStock === 0 ? 'filled' : 'outlined'}
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>
                        {worstBatch ? formatDate(worstBatch.expirationDate) : '—'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Lote {worstBatch?.batchNumber}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title={getExpirationLabel(worstStatus)}>
                        <Box sx={{ display: 'inline-flex' }}>
                          <ExpirationStatusIcon status={worstStatus} />
                        </Box>
                      </Tooltip>
                    </TableCell>
                    <TableCell align="center">
                      {product.requiresPrescription ? (
                        <Chip label="Rx" size="small" color="secondary" sx={{ fontWeight: 700, fontSize: '0.7rem' }} />
                      ) : (
                        <Chip label="OTC" size="small" color="default" variant="outlined" sx={{ fontWeight: 700, fontSize: '0.7rem' }} />
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={700} color="primary.main" sx={{ fontSize: '0.85rem' }}>
                        {worstBatch ? formatCurrency(worstBatch.salePrice) : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <Tooltip title="Ver detalle">
                          <IconButton size="small" onClick={() => navigate(`/inventario/${product.id}`)}>
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {isPharmacist && (
                          <Tooltip title="Agregar lote">
                            <IconButton size="small" color="primary" onClick={() => setNewBatchOpen(product.id)}>
                              <Add fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                    <Inventory2 sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                    <Typography color="text.secondary">No se encontraron productos</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* New Product Dialog */}
      <Dialog open={newProductOpen} onClose={() => setNewProductOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Registrar Nuevo Producto</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Nombre comercial" value={pForm.commercialName} onChange={(e) => setPForm({ ...pForm, commercialName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Nombre genérico" value={pForm.genericName} onChange={(e) => setPForm({ ...pForm, genericName: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Presentación (ej: Caja x 20 comp.)" value={pForm.presentation} onChange={(e) => setPForm({ ...pForm, presentation: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline rows={2} label="Descripción (opcional)" value={pForm.description} onChange={(e) => setPForm({ ...pForm, description: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth size="small">
                <InputLabel>Requiere receta</InputLabel>
                <Select value={pForm.requiresPrescription ? 'yes' : 'no'} label="Requiere receta" onChange={(e) => setPForm({ ...pForm, requiresPrescription: e.target.value === 'yes' })}>
                  <MenuItem value="no">No (OTC)</MenuItem>
                  <MenuItem value="yes">Sí (Rx)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setNewProductOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={() => {
            if (pForm.commercialName && pForm.genericName && pForm.presentation) {
              addProduct({ ...pForm, isActive: true });
              setNewProductOpen(false);
              setPForm({ commercialName: '', genericName: '', presentation: '', description: '', requiresPrescription: false });
            }
          }}>
            Registrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* New Batch Dialog */}
      <Dialog open={!!newBatchOpen} onClose={() => setNewBatchOpen(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Registrar Nuevo Lote — {products.find((p) => p.id === newBatchOpen)?.commercialName}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Número de lote" value={bForm.batchNumber} onChange={(e) => setBForm({ ...bForm, batchNumber: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Cantidad" value={bForm.quantity || ''} onChange={(e) => setBForm({ ...bForm, quantity: Number(e.target.value) })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="date" label="Fecha ingreso" InputLabelProps={{ shrink: true }} value={bForm.entryDate} onChange={(e) => setBForm({ ...bForm, entryDate: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="date" label="Fecha vencimiento" InputLabelProps={{ shrink: true }} value={bForm.expirationDate} onChange={(e) => setBForm({ ...bForm, expirationDate: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Precio compra ($)" value={bForm.purchasePrice || ''} onChange={(e) => setBForm({ ...bForm, purchasePrice: Number(e.target.value) })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Precio venta ($)" value={bForm.salePrice || ''} onChange={(e) => setBForm({ ...bForm, salePrice: Number(e.target.value) })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setNewBatchOpen(null)}>Cancelar</Button>
          <Button variant="contained" onClick={() => {
            if (newBatchOpen && bForm.batchNumber && bForm.quantity > 0 && bForm.expirationDate) {
              addBatch({
                productId: newBatchOpen,
                ...bForm,
                remainingQuantity: bForm.quantity,
                entryDate: new Date(bForm.entryDate || new Date()),
                expirationDate: new Date(bForm.expirationDate),
                isActive: true,
              });
              setNewBatchOpen(null);
              setBForm({ batchNumber: '', quantity: 0, entryDate: '', expirationDate: '', purchasePrice: 0, salePrice: 0, supplierId: 's1', supplierName: 'Distribuidora MediFarma S.A.' });
            }
          }}>
            Registrar Lote
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
