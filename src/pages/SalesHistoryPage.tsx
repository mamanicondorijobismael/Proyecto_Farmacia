import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, InputAdornment,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, IconButton, Collapse, Stack, Select, MenuItem, FormControl, InputLabel,
} from '@mui/material';
import { Search, KeyboardArrowDown, KeyboardArrowUp, Receipt } from '@mui/icons-material';
import { useSalesStore } from '../store';
import { formatCurrency, formatDateTime, getPaymentMethodLabel } from '../utils';
import { PaymentMethod } from '../types';

export default function SalesHistoryPage() {
  const { sales } = useSalesStore();
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = sales.filter((s) => {
    const matchSearch =
      !search ||
      s.saleNumber.includes(search) ||
      (s.customerName ?? '').toLowerCase().includes(search.toLowerCase()) ||
      s.cashierName.toLowerCase().includes(search.toLowerCase());
    const matchMethod = methodFilter === 'all' || s.paymentMethod === methodFilter;
    return matchSearch && matchMethod;
  });

  const totalRevenue = filtered.reduce((sum, s) => sum + s.total, 0);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={800}>Historial de Ventas</Typography>
        <Typography variant="body2" color="text.secondary">{filtered.length} venta(s) · Total: {formatCurrency(totalRevenue)}</Typography>
      </Box>

      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              placeholder="Buscar por N° venta, cliente o cajero…"
              value={search} onChange={(e) => setSearch(e.target.value)}
              size="small" sx={{ flex: 1 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
            />
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Método de pago</InputLabel>
              <Select value={methodFilter} label="Método de pago" onChange={(e) => setMethodFilter(e.target.value)}>
                <MenuItem value="all">Todos</MenuItem>
                <MenuItem value={PaymentMethod.CASH}>Efectivo</MenuItem>
                <MenuItem value={PaymentMethod.CARD}>Tarjeta</MenuItem>
                <MenuItem value={PaymentMethod.TRANSFER}>Transferencia</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 40 }} />
                <TableCell>N° Venta</TableCell>
                <TableCell>Fecha</TableCell>
                <TableCell>Cajero</TableCell>
                <TableCell>Cliente</TableCell>
                <TableCell align="center">Items</TableCell>
                <TableCell align="center">Método</TableCell>
                <TableCell align="right">Descuento</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((sale) => (
                <>
                  <TableRow key={sale.id} hover sx={{ cursor: 'pointer' }} onClick={() => setExpandedId(expandedId === sale.id ? null : sale.id)}>
                    <TableCell>
                      <IconButton size="small">
                        {expandedId === sale.id ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Receipt fontSize="small" color="action" />
                        <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                          #{sale.saleNumber}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>
                        {formatDateTime(sale.saleDate)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>{sale.cashierName}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: '0.82rem', color: sale.customerName ? 'text.primary' : 'text.disabled' }}>
                        {sale.customerName ?? 'Cliente anónimo'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={sale.items.length} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getPaymentMethodLabel(sale.paymentMethod)}
                        size="small"
                        color={sale.paymentMethod === PaymentMethod.CASH ? 'success' : sale.paymentMethod === PaymentMethod.CARD ? 'primary' : 'warning'}
                        sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="success.main" fontWeight={600}>
                        {sale.discount > 0 ? `-${formatCurrency(sale.discount)}` : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={800} color="primary.main">
                        {formatCurrency(sale.total)}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  {/* Expanded detail */}
                  <TableRow key={`${sale.id}-detail`}>
                    <TableCell colSpan={9} sx={{ p: 0, border: 0 }}>
                      <Collapse in={expandedId === sale.id} timeout="auto" unmountOnExit>
                        <Box sx={{ bgcolor: '#f8fafc', px: 4, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                          <Typography variant="subtitle2" fontWeight={700} mb={1.5}>
                            Detalle de venta #{sale.saleNumber}
                          </Typography>
                          <Table size="small" sx={{ maxWidth: 700 }}>
                            <TableHead>
                              <TableRow>
                                <TableCell>Producto</TableCell>
                                <TableCell align="center">Qty.</TableCell>
                                <TableCell align="right">Precio unit.</TableCell>
                                <TableCell align="center">Desc.</TableCell>
                                <TableCell align="right">Subtotal</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {sale.items.map((item) => (
                                <TableRow key={item.id}>
                                  <TableCell>
                                    <Typography variant="body2" sx={{ fontSize: '0.8rem' }} fontWeight={600}>{item.productName}</Typography>
                                    <Typography variant="caption" color="text.secondary">{item.genericName} · Lote: {item.batchNumber}</Typography>
                                  </TableCell>
                                  <TableCell align="center">{item.quantity}</TableCell>
                                  <TableCell align="right">{formatCurrency(item.unitPrice)}</TableCell>
                                  <TableCell align="center">
                                    {item.discount > 0
                                      ? <Chip label={`${item.discount}%`} size="small" color="success" sx={{ fontWeight: 700, fontSize: '0.65rem' }} />
                                      : <Typography variant="caption" color="text.disabled">—</Typography>}
                                  </TableCell>
                                  <TableCell align="right">{formatCurrency(item.subtotal)}</TableCell>
                                </TableRow>
                              ))}
                              <TableRow>
                                <TableCell colSpan={4} align="right" sx={{ fontWeight: 700, borderTop: '2px solid', borderColor: 'divider', pt: 1 }}>
                                  TOTAL:
                                </TableCell>
                                <TableCell align="right" sx={{ fontWeight: 800, color: 'primary.main', fontSize: '1rem', borderTop: '2px solid', borderColor: 'divider', pt: 1 }}>
                                  {formatCurrency(sale.total)}
                                </TableCell>
                              </TableRow>
                            </TableBody>
                          </Table>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                    <Receipt sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                    <Typography color="text.secondary">No se encontraron ventas</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
