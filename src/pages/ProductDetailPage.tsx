import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Button, Chip, Grid, Divider,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  IconButton, Tooltip, Stack, Avatar,
} from '@mui/material';
import {
  ArrowBack, Inventory2, Add, Remove, SwapVert, Warning,
  CheckCircle, Error as ErrorIcon,
} from '@mui/icons-material';
import { useInventoryStore, useAuthStore } from '../store';
import {
  formatDate, formatDateTime, formatCurrency, daysUntilExpiration,
  getExpirationLabel, getExpirationColor, getMovementLabel, getTotalStock,
} from '../utils';
import { ExpirationStatus, MovementType } from '../types';

const movementColors: Record<MovementType, string> = {
  [MovementType.ENTRY]: '#2e7d32',
  [MovementType.SALE]: '#1565c0',
  [MovementType.ADJUSTMENT]: '#7b1fa2',
  [MovementType.EXPIRATION]: '#c62828',
  [MovementType.RETURN]: '#e65100',
};

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, movements, adjustStock } = useInventoryStore();
  const { currentUser } = useAuthStore();

  const product = products.find((p) => p.id === id);
  const productMovements = movements.filter((m) => m.productId === id);

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [adjustDelta, setAdjustDelta] = useState(0);
  const [adjustReason, setAdjustReason] = useState('');

  if (!product) {
    return (
      <Box sx={{ textAlign: 'center', py: 10 }}>
        <Typography color="text.secondary">Producto no encontrado</Typography>
        <Button onClick={() => navigate('/inventario')} sx={{ mt: 2 }}>← Volver</Button>
      </Box>
    );
  }

  const totalStock = getTotalStock(product.batches);

  function StatusIcon({ status }: { status: ExpirationStatus }) {
    if (status === ExpirationStatus.GOOD) return <CheckCircle sx={{ color: 'success.main', fontSize: 20 }} />;
    if (status === ExpirationStatus.WARNING) return <Warning sx={{ color: 'warning.main', fontSize: 20 }} />;
    if (status === ExpirationStatus.CRITICAL) return <Warning sx={{ color: 'error.main', fontSize: 20 }} />;
    return <ErrorIcon sx={{ color: 'text.disabled', fontSize: 20 }} />;
  }

  return (
    <Box>
      {/* Back + header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 3 }}>
        <IconButton onClick={() => navigate('/inventario')} sx={{ mt: 0.5 }}>
          <ArrowBack />
        </IconButton>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="h5" fontWeight={800}>{product.commercialName}</Typography>
            {product.requiresPrescription
              ? <Chip label="Rx — Requiere receta" color="secondary" size="small" sx={{ fontWeight: 700 }} />
              : <Chip label="OTC — Sin receta" color="default" variant="outlined" size="small" sx={{ fontWeight: 700 }} />}
          </Box>
          <Typography variant="body2" color="text.secondary" mt={0.3}>
            {product.genericName} · {product.presentation}
          </Typography>
          {product.description && (
            <Typography variant="body2" color="text.secondary" mt={0.3}>{product.description}</Typography>
          )}
        </Box>
      </Box>

      <Grid container spacing={2.5}>
        {/* Summary cards */}
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary" display="block">Stock total</Typography>
              <Typography variant="h4" fontWeight={800} color="primary.main">{totalStock}</Typography>
              <Typography variant="caption" color="text.secondary">unidades disponibles</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary" display="block">Lotes activos</Typography>
              <Typography variant="h4" fontWeight={800} color="text.primary">
                {product.batches.filter((b) => b.remainingQuantity > 0).length}
              </Typography>
              <Typography variant="caption" color="text.secondary">de {product.batches.length} total</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary" display="block">Precio de venta</Typography>
              <Typography variant="h4" fontWeight={800} color="success.main">
                {formatCurrency(product.batches[product.batches.length - 1]?.salePrice ?? 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary">último lote</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary" display="block">Movimientos</Typography>
              <Typography variant="h4" fontWeight={800} color="text.primary">{productMovements.length}</Typography>
              <Typography variant="caption" color="text.secondary">registros totales</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Batches */}
        <Grid item xs={12}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={700}>Lotes registrados</Typography>
                {currentUser?.role !== 'CASHIER' && (
                  <Button size="small" variant="outlined" startIcon={<Add />} onClick={() => navigate('/inventario')}>
                    Agregar lote
                  </Button>
                )}
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>N° Lote</TableCell>
                      <TableCell align="center">Qty. Total</TableCell>
                      <TableCell align="center">Disponible</TableCell>
                      <TableCell>Fecha Ingreso</TableCell>
                      <TableCell>Fecha Vencimiento</TableCell>
                      <TableCell>Días restantes</TableCell>
                      <TableCell align="center">Estado</TableCell>
                      <TableCell align="right">Precio</TableCell>
                      <TableCell align="center">Acción</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {product.batches.map((batch) => {
                      const days = daysUntilExpiration(batch.expirationDate);
                      return (
                        <TableRow key={batch.id}>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>
                              {batch.batchNumber}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">{batch.quantity}</TableCell>
                          <TableCell align="center">
                            <Chip label={batch.remainingQuantity} size="small"
                              color={batch.remainingQuantity === 0 ? 'default' : batch.remainingQuantity < 10 ? 'error' : 'success'}
                              sx={{ fontWeight: 700 }}
                            />
                          </TableCell>
                          <TableCell>{formatDate(batch.entryDate)}</TableCell>
                          <TableCell>{formatDate(batch.expirationDate)}</TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontSize: '0.82rem', color: days < 0 ? 'text.disabled' : days < 30 ? 'error.main' : 'text.primary', fontWeight: days < 30 ? 700 : 400 }}>
                              {days < 0 ? 'Vencido' : `${days} días`}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={getExpirationLabel(batch.expirationStatus)}
                              color={getExpirationColor(batch.expirationStatus)}
                              size="small"
                              sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Stack>
                              <Typography variant="caption" color="text.secondary">Compra: {formatCurrency(batch.purchasePrice)}</Typography>
                              <Typography variant="body2" fontWeight={700} color="primary.main">{formatCurrency(batch.salePrice)}</Typography>
                            </Stack>
                          </TableCell>
                          <TableCell align="center">
                            {currentUser?.role !== 'CASHIER' && (
                              <Tooltip title="Ajustar stock">
                                <IconButton size="small" onClick={() => { setSelectedBatch(batch.id); setAdjustOpen(true); }}>
                                  <SwapVert fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Kardex */}
        <Grid item xs={12}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} mb={2}>
                Kardex — Historial de Movimientos
              </Typography>
              {productMovements.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <SwapVert sx={{ fontSize: 36, color: 'text.disabled', mb: 1 }} />
                  <Typography color="text.secondary" variant="body2">Sin movimientos registrados</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Fecha</TableCell>
                        <TableCell>Tipo</TableCell>
                        <TableCell>Lote</TableCell>
                        <TableCell align="right">Cantidad</TableCell>
                        <TableCell align="right">Stock Ant.</TableCell>
                        <TableCell align="right">Stock Nuevo</TableCell>
                        <TableCell>Razón</TableCell>
                        <TableCell>Usuario</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {productMovements.map((mv) => (
                        <TableRow key={mv.id}>
                          <TableCell sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                            {formatDateTime(mv.movementDate)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={getMovementLabel(mv.movementType)}
                              size="small"
                              sx={{
                                fontWeight: 700, fontSize: '0.7rem',
                                bgcolor: `${movementColors[mv.movementType]}18`,
                                color: movementColors[mv.movementType],
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                              {mv.batchNumber}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography
                              variant="body2" fontWeight={700}
                              sx={{ color: mv.quantity > 0 ? 'success.main' : 'error.main', fontSize: '0.85rem' }}
                            >
                              {mv.quantity > 0 ? `+${mv.quantity}` : mv.quantity}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{mv.previousStock}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>{mv.newStock}</TableCell>
                          <TableCell sx={{ fontSize: '0.78rem' }}>{mv.reason}</TableCell>
                          <TableCell sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>{mv.userName}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Adjust stock dialog */}
      <Dialog open={adjustOpen} onClose={() => setAdjustOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>Ajustar Stock</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Lote: <strong>{product.batches.find((b) => b.id === selectedBatch)?.batchNumber}</strong>
            </Typography>
            <TextField
              fullWidth type="number" label="Cantidad (+ entrada / - salida)"
              value={adjustDelta || ''}
              onChange={(e) => setAdjustDelta(Number(e.target.value))}
              helperText="Use valores negativos para retirar unidades"
            />
            <TextField
              fullWidth label="Razón del ajuste"
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => { setAdjustOpen(false); setAdjustDelta(0); setAdjustReason(''); }}>Cancelar</Button>
          <Button variant="contained" onClick={() => {
            if (adjustDelta !== 0 && adjustReason && currentUser) {
              adjustStock(selectedBatch, adjustDelta, adjustReason, currentUser.id, currentUser.fullName);
              setAdjustOpen(false); setAdjustDelta(0); setAdjustReason('');
            }
          }}>
            Aplicar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
