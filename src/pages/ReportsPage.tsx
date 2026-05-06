import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Button, TextField, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Tabs, Tab, Divider,
} from '@mui/material';
import {
  Assessment, TrendingUp, Warning, AttachMoney, DateRange,
} from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartTooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useSalesStore, useInventoryStore } from '../store';
import { formatCurrency, formatDate, getExpirationLabel, getExpirationColor } from '../utils';
import { ExpirationStatus } from '../types';

const COLORS = ['#1976d2', '#c62828', '#2e7d32', '#e65100', '#7b1fa2'];

export default function ReportsPage() {
  const { sales } = useSalesStore();
  const { products } = useInventoryStore();
  const [activeTab, setActiveTab] = useState(0);

  // Expiring products
  const expiringBatches = products.flatMap((p) =>
    p.batches
      .filter((b) => b.expirationStatus !== ExpirationStatus.GOOD && b.remainingQuantity > 0)
      .map((b) => ({ ...b, productName: p.commercialName, genericName: p.genericName })),
  );

  // Sales by method
  const salesByMethod = [
    { name: 'Efectivo', value: sales.filter((s) => s.paymentMethod === 'CASH').reduce((s, v) => s + v.total, 0) },
    { name: 'Tarjeta', value: sales.filter((s) => s.paymentMethod === 'CARD').reduce((s, v) => s + v.total, 0) },
    { name: 'Transferencia', value: sales.filter((s) => s.paymentMethod === 'TRANSFER').reduce((s, v) => s + v.total, 0) },
  ].filter((x) => x.value > 0);

  // Top products by revenue
  const productRevenue: Record<string, { name: string; revenue: number; qty: number }> = {};
  sales.forEach((s) => {
    s.items.forEach((item) => {
      if (!productRevenue[item.productId]) {
        productRevenue[item.productId] = { name: item.productName, revenue: 0, qty: 0 };
      }
      productRevenue[item.productId].revenue += item.subtotal;
      productRevenue[item.productId].qty += item.quantity;
    });
  });
  const topRevenue = Object.values(productRevenue).sort((a, b) => b.revenue - a.revenue).slice(0, 6);

  // Financial summary
  const totalSales = sales.reduce((s, v) => s + v.total, 0);
  const totalTax = sales.reduce((s, v) => s + v.tax, 0);
  const totalDiscount = sales.reduce((s, v) => s + v.discount, 0);

  // Loss from expiring
  const lossValue = expiringBatches
    .filter((b) => b.expirationStatus === ExpirationStatus.EXPIRED)
    .reduce((s, b) => s + b.remainingQuantity * b.purchasePrice, 0);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={800}>Reportes</Typography>
        <Typography variant="body2" color="text.secondary">Análisis y estadísticas del sistema</Typography>
      </Box>

      <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Resumen General" />
        <Tab label="Ventas" />
        <Tab label="Mermas y Vencimientos" />
        <Tab label="Inventario" />
      </Tabs>

      {/* ── Tab 0: Resumen ── */}
      {activeTab === 0 && (
        <Grid container spacing={2.5}>
          {/* KPI cards */}
          {[
            { label: 'Ingresos totales', value: formatCurrency(totalSales), icon: <AttachMoney />, color: '#1565c0' },
            { label: 'IVA recaudado', value: formatCurrency(totalTax), icon: <Assessment />, color: '#2e7d32' },
            { label: 'Descuentos otorgados', value: formatCurrency(totalDiscount), icon: <TrendingUp />, color: '#e65100' },
            { label: 'Pérdidas estimadas', value: formatCurrency(lossValue), icon: <Warning />, color: '#c62828' },
          ].map((kpi) => (
            <Grid item xs={6} md={3} key={kpi.label}>
              <Card>
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
                  <Typography variant="h5" fontWeight={800} sx={{ color: kpi.color, mt: 0.5 }}>{kpi.value}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}

          {/* Payment method pie */}
          <Grid item xs={12} md={5}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="subtitle1" fontWeight={700} mb={2}>Ventas por método de pago</Typography>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={salesByMethod} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {salesByMethod.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend />
                    <RechartTooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Revenue by product bar */}
          <Grid item xs={12} md={7}>
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="subtitle1" fontWeight={700} mb={2}>Ingresos por producto</Typography>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={topRevenue} layout="vertical" barSize={14}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                    <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}`} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} axisLine={false} tickLine={false} />
                    <RechartTooltip formatter={(v: number) => [formatCurrency(v), 'Ingresos']} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                    <Bar dataKey="revenue" fill="#1976d2" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* ── Tab 1: Ventas ── */}
      {activeTab === 1 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="subtitle1" fontWeight={700} mb={2}>Historial de transacciones</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>N° Venta</TableCell>
                        <TableCell>Fecha</TableCell>
                        <TableCell>Cajero</TableCell>
                        <TableCell>Cliente</TableCell>
                        <TableCell align="right">Subtotal</TableCell>
                        <TableCell align="right">IVA</TableCell>
                        <TableCell align="right">Descuento</TableCell>
                        <TableCell align="right">Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {sales.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>#{s.saleNumber}</TableCell>
                          <TableCell sx={{ fontSize: '0.8rem' }}>{formatDate(s.saleDate)}</TableCell>
                          <TableCell sx={{ fontSize: '0.8rem' }}>{s.cashierName}</TableCell>
                          <TableCell sx={{ fontSize: '0.8rem', color: s.customerName ? 'text.primary' : 'text.disabled' }}>{s.customerName ?? '—'}</TableCell>
                          <TableCell align="right">{formatCurrency(s.subtotal)}</TableCell>
                          <TableCell align="right">{formatCurrency(s.tax)}</TableCell>
                          <TableCell align="right" sx={{ color: 'success.main' }}>{s.discount > 0 ? `-${formatCurrency(s.discount)}` : '—'}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800, color: 'primary.main' }}>{formatCurrency(s.total)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Divider sx={{ my: 1.5 }} />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 3 }}>
                  <Typography variant="body2" fontWeight={600}>Total IVA: {formatCurrency(totalTax)}</Typography>
                  <Typography variant="body1" fontWeight={800} color="primary.main">Total: {formatCurrency(totalSales)}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* ── Tab 2: Mermas ── */}
      {activeTab === 2 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={4}>
            <Card sx={{ bgcolor: '#ffebee', border: '1px solid #ef9a9a' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Warning color="error" />
                  <Typography variant="subtitle1" fontWeight={700} color="error.main">Pérdidas estimadas</Typography>
                </Box>
                <Typography variant="h4" fontWeight={800} color="error.main">{formatCurrency(lossValue)}</Typography>
                <Typography variant="body2" color="text.secondary" mt={0.5}>
                  {expiringBatches.filter((b) => b.expirationStatus === ExpirationStatus.EXPIRED).length} lote(s) vencido(s)
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ bgcolor: '#fff3e0', border: '1px solid #ffcc80' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Warning sx={{ color: 'warning.main' }} />
                  <Typography variant="subtitle1" fontWeight={700} color="warning.main">Por vencer (&lt;3 meses)</Typography>
                </Box>
                <Typography variant="h4" fontWeight={800} color="warning.main">
                  {expiringBatches.filter((b) => b.expirationStatus === ExpirationStatus.WARNING || b.expirationStatus === ExpirationStatus.CRITICAL).length}
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={0.5}>lotes en riesgo</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="subtitle1" fontWeight={700} mb={2}>Detalle de lotes con alertas</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Producto</TableCell>
                        <TableCell>Lote</TableCell>
                        <TableCell>Proveedor</TableCell>
                        <TableCell align="center">Stock actual</TableCell>
                        <TableCell>Vencimiento</TableCell>
                        <TableCell align="center">Estado</TableCell>
                        <TableCell align="right">Pérdida estimada</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {expiringBatches.map((b) => (
                        <TableRow key={b.id}>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.82rem' }}>{b.productName}</Typography>
                            <Typography variant="caption" color="text.secondary">{b.genericName}</Typography>
                          </TableCell>
                          <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 600 }}>{b.batchNumber}</TableCell>
                          <TableCell sx={{ fontSize: '0.78rem' }}>{b.supplierName}</TableCell>
                          <TableCell align="center">
                            <Chip label={`${b.remainingQuantity} ud.`} size="small"
                              color={b.remainingQuantity === 0 ? 'default' : 'error'} sx={{ fontWeight: 700 }} />
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.82rem' }}>{formatDate(b.expirationDate)}</TableCell>
                          <TableCell align="center">
                            <Chip label={getExpirationLabel(b.expirationStatus)} color={getExpirationColor(b.expirationStatus)} size="small" sx={{ fontWeight: 700, fontSize: '0.7rem' }} />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: 'error.main' }}>
                            {formatCurrency(b.remainingQuantity * b.purchasePrice)}
                          </TableCell>
                        </TableRow>
                      ))}
                      {expiringBatches.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                            <Typography color="text.secondary">No hay lotes con alertas activas</Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* ── Tab 3: Inventario ── */}
      {activeTab === 3 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="subtitle1" fontWeight={700} mb={2}>Estado del inventario por producto</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Producto</TableCell>
                        <TableCell>Genérico</TableCell>
                        <TableCell align="center">N° Lotes</TableCell>
                        <TableCell align="center">Stock Total</TableCell>
                        <TableCell align="right">Valor compra</TableCell>
                        <TableCell align="right">Valor venta</TableCell>
                        <TableCell align="center">Estado peor lote</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {products.map((p) => {
                        const stock = p.batches.reduce((s, b) => s + b.remainingQuantity, 0);
                        const valCompra = p.batches.reduce((s, b) => s + b.remainingQuantity * b.purchasePrice, 0);
                        const valVenta = p.batches.reduce((s, b) => s + b.remainingQuantity * b.salePrice, 0);
                        const worstStatus = p.batches.reduce((worst, b) => {
                          const order = [ExpirationStatus.EXPIRED, ExpirationStatus.CRITICAL, ExpirationStatus.WARNING, ExpirationStatus.GOOD];
                          return order.indexOf(b.expirationStatus) < order.indexOf(worst) ? b.expirationStatus : worst;
                        }, ExpirationStatus.GOOD as ExpirationStatus);
                        return (
                          <TableRow key={p.id}>
                            <TableCell>
                              <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.82rem' }}>{p.commercialName}</Typography>
                            </TableCell>
                            <TableCell sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>{p.genericName}</TableCell>
                            <TableCell align="center">{p.batches.length}</TableCell>
                            <TableCell align="center">
                              <Chip label={stock} size="small"
                                color={stock === 0 ? 'default' : stock < 10 ? 'error' : 'success'}
                                sx={{ fontWeight: 700 }} />
                            </TableCell>
                            <TableCell align="right" sx={{ fontSize: '0.82rem' }}>{formatCurrency(valCompra)}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, color: 'primary.main', fontSize: '0.82rem' }}>{formatCurrency(valVenta)}</TableCell>
                            <TableCell align="center">
                              <Chip label={getExpirationLabel(worstStatus)} color={getExpirationColor(worstStatus)} size="small" sx={{ fontWeight: 700, fontSize: '0.7rem' }} />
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
        </Grid>
      )}
    </Box>
  );
}
