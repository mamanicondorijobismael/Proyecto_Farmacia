import { useNavigate } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Chip, Stack, Avatar,
  Button, LinearProgress, Tooltip, Divider, Paper,
} from '@mui/material';
import {
  TrendingUp, Warning, Error as ErrorIcon, Inventory,
  PointOfSale, ArrowForward, ShoppingCart, AttachMoney,
  LocalPharmacy, Schedule,
} from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartTooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { useNotificationStore, useAuthStore } from '../store';
import { formatCurrency } from '../utils';

interface MetricCardProps {
  title: string; value: string | number;
  subtitle?: string; icon: React.ReactNode;
  color: string; bgColor: string;
  onClick?: () => void;
}

function MetricCard({ title, value, subtitle, icon, color, bgColor, onClick }: MetricCardProps) {
  return (
    <Card
      onClick={onClick}
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': onClick ? { transform: 'translateY(-2px)', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' } : {},
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={500} mb={0.5}>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={800} color={color} letterSpacing={-1}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary" mt={0.5}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar sx={{ bgcolor: bgColor, width: 48, height: 48, borderRadius: '14px' }}>
            <Box sx={{ color }}>{icon}</Box>
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
}

function AlertRow({ type, productName, details }: { type: string; productName: string; details: string }) {
  const colors = {
    expiring: { color: '#e65100', bg: '#fff3e0', icon: <Warning sx={{ fontSize: 16 }} /> },
    expired: { color: '#c62828', bg: '#ffebee', icon: <ErrorIcon sx={{ fontSize: 16 }} /> },
    low_stock: { color: '#1565c0', bg: '#e3f2fd', icon: <Inventory sx={{ fontSize: 16 }} /> },
  }[type] ?? { color: '#555', bg: '#f5f5f5', icon: null };

  return (
    <Box sx={{
      display: 'flex', alignItems: 'flex-start', gap: 1.5,
      px: 2, py: 1.2,
      borderLeft: `3px solid ${colors.color}`,
      bgcolor: colors.bg,
      borderRadius: '0 8px 8px 0',
    }}>
      <Box sx={{ color: colors.color, mt: 0.3 }}>{colors.icon}</Box>
      <Box>
        <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.82rem' }}>
          {productName}
        </Typography>
        <Typography variant="caption" color="text.secondary">{details}</Typography>
      </Box>
    </Box>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { dashboardMetrics: m, alerts } = useNotificationStore();
  const { currentUser } = useAuthStore();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <Box>
      {/* Greeting */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={800} color="text.primary">
          {greeting}, {currentUser?.fullName.split(' ')[0]} 👋
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Aquí está el resumen de hoy
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* Metric cards */}
        <Grid item xs={6} md={3}>
          <MetricCard
            title="Ventas del día"
            value={formatCurrency(m.todaySales)}
            subtitle={`${m.todayTransactions} transacciones`}
            icon={<AttachMoney />}
            color="#1565c0"
            bgColor="rgba(21,101,192,0.1)"
            onClick={() => navigate('/ventas/historial')}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <MetricCard
            title="Productos vendidos"
            value={m.todayProductsSold}
            subtitle="unidades hoy"
            icon={<ShoppingCart />}
            color="#2e7d32"
            bgColor="rgba(46,125,50,0.1)"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <MetricCard
            title="Por vencer"
            value={m.expiringCount}
            subtitle="próximos 90 días"
            icon={<Schedule />}
            color="#e65100"
            bgColor="rgba(230,81,0,0.1)"
            onClick={() => navigate('/inventario')}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <MetricCard
            title="Stock crítico"
            value={m.lowStockCount}
            subtitle="productos"
            icon={<Inventory />}
            color="#c62828"
            bgColor="rgba(198,40,40,0.1)"
            onClick={() => navigate('/inventario')}
          />
        </Grid>

        {/* Sales Chart */}
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>Ventas últimos 7 días</Typography>
                  <Typography variant="caption" color="text.secondary">Ingresos diarios en USD</Typography>
                </Box>
                <TrendingUp sx={{ color: 'success.main' }} />
              </Box>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={m.salesChart} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <RechartTooltip
                    formatter={(value: number) => [formatCurrency(value), 'Total']}
                    contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                  />
                  <Bar dataKey="total" fill="url(#salesGrad)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1976d2" />
                      <stop offset="100%" stopColor="#42a5f5" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Alerts panel */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={700}>Alertas activas</Typography>
                <Chip label={alerts.length} color="error" size="small" sx={{ fontWeight: 700 }} />
              </Box>
              <Stack spacing={1}>
                {alerts.slice(0, 5).map((a) => (
                  <AlertRow key={a.id} type={a.type} productName={a.productName} details={a.details} />
                ))}
              </Stack>
              {alerts.length > 5 && (
                <Button
                  size="small" endIcon={<ArrowForward />}
                  onClick={() => navigate('/inventario')}
                  sx={{ mt: 1.5, fontSize: '0.78rem' }}
                >
                  Ver todas ({alerts.length - 5} más)
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Top products */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={700}>Productos más vendidos</Typography>
                <LocalPharmacy color="primary" />
              </Box>
              <Stack spacing={1.5}>
                {m.topProducts.map((p, i) => {
                  const maxSold = m.topProducts[0].totalSold;
                  const pct = (p.totalSold / maxSold) * 100;
                  return (
                    <Box key={p.productId}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="caption" fontWeight={700} sx={{ width: 20, color: i < 3 ? 'primary.main' : 'text.disabled' }}>
                            #{i + 1}
                          </Typography>
                          <Typography variant="body2" fontWeight={500} sx={{ fontSize: '0.82rem' }}>{p.productName}</Typography>
                        </Box>
                        <Typography variant="body2" fontWeight={700} color="text.secondary" sx={{ fontSize: '0.78rem' }}>
                          {p.totalSold} ud.
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate" value={pct}
                        sx={{ height: 6, borderRadius: 3, bgcolor: '#f0f4f8', '& .MuiLinearProgress-bar': { borderRadius: 3 } }}
                      />
                    </Box>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick actions */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} mb={2}>Acciones rápidas</Typography>
              <Grid container spacing={1.5}>
                {[
                  { label: 'Nueva Venta', icon: <PointOfSale />, path: '/ventas/pos', color: '#1565c0' },
                  { label: 'Ver Inventario', icon: <Inventory />, path: '/inventario', color: '#2e7d32' },
                  { label: 'Reportes', icon: <TrendingUp />, path: '/reportes', color: '#7b1fa2' },
                  { label: 'Historial Ventas', icon: <AttachMoney />, path: '/ventas/historial', color: '#e65100' },
                ].map((action) => (
                  <Grid item xs={6} key={action.path}>
                    <Button
                      fullWidth variant="outlined"
                      startIcon={<Box sx={{ color: action.color }}>{action.icon}</Box>}
                      onClick={() => navigate(action.path)}
                      sx={{
                        justifyContent: 'flex-start', borderColor: '#e2e8f0',
                        py: 1.5, px: 2, borderRadius: 3,
                        color: 'text.primary', fontWeight: 600, fontSize: '0.82rem',
                        '&:hover': { borderColor: action.color, bgcolor: `${action.color}08` },
                      }}
                    >
                      {action.label}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
