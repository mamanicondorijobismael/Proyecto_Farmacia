import { useState, useRef } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, TextField, InputAdornment,
  Button, IconButton, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, Stack, Divider, Select, MenuItem, FormControl, InputLabel,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert, Snackbar,
} from '@mui/material';
import {
  Search, Delete, Add, Remove, ShoppingCart, Payment, ClearAll,
  Receipt, Warning,
} from '@mui/icons-material';
import { useInventoryStore, useSalesStore, useAuthStore } from '../store';
import {
  formatCurrency, formatDate, getExpirationColor, getExpirationLabel, getTotalStock,
} from '../utils';
import { ExpirationStatus, PaymentMethod } from '../types';

export default function SalesPOSPage() {
  const { products } = useInventoryStore();
  const { cartItems, addToCart, removeFromCart, updateCartQty, applyCartDiscount, processSale, clearCart } = useSalesStore();
  const { currentUser } = useAuthStore();

  const [search, setSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [customerName, setCustomerName] = useState('');
  const [successOpen, setSuccessOpen] = useState(false);
  const [lastSaleNumber, setLastSaleNumber] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const searchResults = search.length >= 2
    ? products.filter((p) =>
        p.isActive &&
        (p.commercialName.toLowerCase().includes(search.toLowerCase()) ||
          p.genericName.toLowerCase().includes(search.toLowerCase())) &&
        getTotalStock(p.batches) > 0,
      )
    : [];

  const subtotal = cartItems.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const discountTotal = cartItems.reduce((s, i) => s + i.quantity * i.unitPrice * (i.discount / 100), 0);
  const taxable = subtotal - discountTotal;
  const tax = taxable * 0.16;
  const total = taxable + tax;

  const handleAddProduct = (productId: string, batchId: string) => {
    const product = products.find((p) => p.id === productId)!;
    addToCart(product, batchId, 1);
    setSearch('');
  };

  const handleProcessSale = () => {
    if (cartItems.length === 0) return;
    const sale = processSale(paymentMethod, currentUser?.fullName ?? 'Cajero', currentUser?.id ?? 'u3', customerName || undefined);
    setLastSaleNumber(sale.saleNumber);
    setSuccessOpen(true);
    setConfirmOpen(false);
    setCustomerName('');
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} mb={3}>Punto de Venta</Typography>

      <Grid container spacing={2.5} alignItems="flex-start">
        {/* Left: Search + results */}
        <Grid item xs={12} md={7}>
          {/* Search */}
          <Card sx={{ mb: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <TextField
                fullWidth autoFocus
                placeholder="Buscar producto por nombre comercial o genérico…"
                value={search} onChange={(e) => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
              />

              {/* Search results dropdown */}
              {searchResults.length > 0 && (
                <Box sx={{ mt: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden', maxHeight: 280, overflowY: 'auto' }}>
                  {searchResults.map((p) => {
                    const bestBatch = p.batches
                      .filter((b) => b.remainingQuantity > 0 && b.expirationStatus !== ExpirationStatus.EXPIRED)
                      .sort((a, b) => a.expirationDate.getTime() - b.expirationDate.getTime())[0];
                    return (
                      <Box
                        key={p.id}
                        onClick={() => bestBatch && handleAddProduct(p.id, bestBatch.id)}
                        sx={{
                          px: 2, py: 1.5, cursor: 'pointer', display: 'flex',
                          alignItems: 'center', justifyContent: 'space-between',
                          borderBottom: '1px solid', borderColor: 'divider',
                          '&:hover': { bgcolor: 'primary.50' },
                          '&:last-child': { borderBottom: 'none' },
                        }}
                      >
                        <Box>
                          <Typography variant="body2" fontWeight={700}>{p.commercialName}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {p.genericName} · {p.presentation}
                          </Typography>
                          {bestBatch && (
                            <Box sx={{ mt: 0.3 }}>
                              <Chip
                                label={getExpirationLabel(bestBatch.expirationStatus)}
                                color={getExpirationColor(bestBatch.expirationStatus)}
                                size="small" sx={{ fontSize: '0.65rem', height: 18, mr: 0.5 }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                Vence: {formatDate(bestBatch.expirationDate)} · Stock: {bestBatch.remainingQuantity} ud.
                              </Typography>
                            </Box>
                          )}
                          {!bestBatch && (
                            <Typography variant="caption" color="error.main" display="flex" alignItems="center" gap={0.5}>
                              <Warning sx={{ fontSize: 12 }} /> Sin stock disponible o vencido
                            </Typography>
                          )}
                        </Box>
                        <Box sx={{ textAlign: 'right', ml: 2 }}>
                          {bestBatch && (
                            <>
                              <Typography variant="body1" fontWeight={800} color="primary.main">
                                {formatCurrency(bestBatch.salePrice)}
                              </Typography>
                              <Button size="small" variant="contained" sx={{ mt: 0.5, py: 0.3, fontSize: '0.72rem' }}>
                                Agregar
                              </Button>
                            </>
                          )}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
              {search.length >= 2 && searchResults.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, px: 1 }}>
                  No se encontraron productos con stock disponible.
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Cart */}
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ShoppingCart color="primary" />
                  <Typography variant="subtitle1" fontWeight={700}>
                    Carrito ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})
                  </Typography>
                </Box>
                {cartItems.length > 0 && (
                  <Button size="small" color="error" startIcon={<ClearAll />} onClick={clearCart}>
                    Limpiar
                  </Button>
                )}
              </Box>

              {cartItems.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 5 }}>
                  <ShoppingCart sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                  <Typography color="text.secondary">
                    El carrito está vacío. Busca un producto para agregar.
                  </Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Producto</TableCell>
                        <TableCell align="center">Cant.</TableCell>
                        <TableCell align="right">Precio</TableCell>
                        <TableCell align="center">Desc.%</TableCell>
                        <TableCell align="right">Subtotal</TableCell>
                        <TableCell />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cartItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.82rem' }}>
                              {item.productName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Lote: {item.batchNumber} · Vence: {formatDate(item.expirationDate)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                              <IconButton size="small" onClick={() => item.quantity > 1 ? updateCartQty(item.id, item.quantity - 1) : removeFromCart(item.id)}>
                                <Remove sx={{ fontSize: 14 }} />
                              </IconButton>
                              <Typography variant="body2" fontWeight={700} sx={{ minWidth: 24, textAlign: 'center' }}>
                                {item.quantity}
                              </Typography>
                              <IconButton size="small" onClick={() => updateCartQty(item.id, item.quantity + 1)}>
                                <Add sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Box>
                          </TableCell>
                          <TableCell align="right">{formatCurrency(item.unitPrice)}</TableCell>
                          <TableCell align="center">
                            <TextField
                              size="small" type="number" inputProps={{ min: 0, max: 30, style: { textAlign: 'center', padding: '4px 8px', width: 50 } }}
                              value={item.discount}
                              onChange={(e) => applyCartDiscount(item.id, Math.min(30, Math.max(0, Number(e.target.value))))}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight={700} color="primary.main">
                              {formatCurrency(item.subtotal)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <IconButton size="small" color="error" onClick={() => removeFromCart(item.id)}>
                              <Delete fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right: Totals + payment */}
        <Grid item xs={12} md={5}>
          <Card sx={{ position: 'sticky', top: 80 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} mb={2}>Resumen de Venta</Typography>

              <TextField
                fullWidth size="small" label="Cliente (opcional)"
                value={customerName} onChange={(e) => setCustomerName(e.target.value)}
                sx={{ mb: 2 }}
              />

              <Stack spacing={1} mb={2}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Subtotal:</Typography>
                  <Typography variant="body2" fontWeight={600}>{formatCurrency(subtotal)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Descuentos:</Typography>
                  <Typography variant="body2" fontWeight={600} color="success.main">-{formatCurrency(discountTotal)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">IVA (16%):</Typography>
                  <Typography variant="body2" fontWeight={600}>{formatCurrency(tax)}</Typography>
                </Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6" fontWeight={800}>TOTAL:</Typography>
                  <Typography variant="h5" fontWeight={800} color="primary.main">{formatCurrency(total)}</Typography>
                </Box>
              </Stack>

              <FormControl fullWidth size="small" sx={{ mb: 2.5 }}>
                <InputLabel>Método de pago</InputLabel>
                <Select value={paymentMethod} label="Método de pago" onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
                  <MenuItem value={PaymentMethod.CASH}>💵 Efectivo</MenuItem>
                  <MenuItem value={PaymentMethod.CARD}>💳 Tarjeta</MenuItem>
                  <MenuItem value={PaymentMethod.TRANSFER}>🏦 Transferencia</MenuItem>
                </Select>
              </FormControl>

              <Button
                fullWidth variant="contained" size="large"
                startIcon={<Payment />}
                disabled={cartItems.length === 0}
                onClick={() => setConfirmOpen(true)}
                sx={{ py: 1.6, fontSize: '1rem', fontWeight: 800, borderRadius: '14px', mb: 1.5 }}
              >
                Cobrar {formatCurrency(total)}
              </Button>

              <Button
                fullWidth variant="outlined" color="error"
                disabled={cartItems.length === 0}
                onClick={clearCart}
                sx={{ borderRadius: '14px' }}
              >
                Cancelar venta
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Confirm dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>Confirmar Venta</DialogTitle>
        <DialogContent>
          <Stack spacing={1}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography color="text.secondary">Items:</Typography>
              <Typography fontWeight={600}>{cartItems.length}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography color="text.secondary">Total:</Typography>
              <Typography fontWeight={800} color="primary.main" variant="h6">{formatCurrency(total)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography color="text.secondary">Método:</Typography>
              <Typography fontWeight={600}>{paymentMethod === PaymentMethod.CASH ? 'Efectivo' : paymentMethod === PaymentMethod.CARD ? 'Tarjeta' : 'Transferencia'}</Typography>
            </Box>
            {customerName && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Cliente:</Typography>
                <Typography fontWeight={600}>{customerName}</Typography>
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleProcessSale} sx={{ fontWeight: 700 }}>
            Confirmar y cobrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success snackbar */}
      <Snackbar open={successOpen} autoHideDuration={5000} onClose={() => setSuccessOpen(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert
          severity="success" variant="filled"
          onClose={() => setSuccessOpen(false)}
          icon={<Receipt />}
          sx={{ borderRadius: 3, fontWeight: 600 }}
        >
          ¡Venta #{lastSaleNumber} procesada con éxito! {formatCurrency(total)}
        </Alert>
      </Snackbar>
    </Box>
  );
}
