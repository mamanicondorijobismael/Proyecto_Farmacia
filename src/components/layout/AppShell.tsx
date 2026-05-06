import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  AppBar, Toolbar, Typography, IconButton, Avatar, Badge, Tooltip,
  Divider, Chip, Popover, Paper, Stack, Button, useMediaQuery, useTheme as useMuiTheme,
} from '@mui/material';
import {
  Dashboard, Inventory2, PointOfSale, History, Assessment, People,
  LocalShipping, Notifications, Menu as MenuIcon, Logout, MedicalServices,
  Warning, CheckCircle, Info, Error as ErrorIcon,
} from '@mui/icons-material';
import { useAuthStore, useNotificationStore } from '../../store';
import { UserRole } from '../../types';
import { getRoleLabel, getRoleColor, formatDateTime } from '../../utils';

const DRAWER_WIDTH = 260;

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  roles: UserRole[];
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: <Dashboard />, path: '/', roles: [UserRole.ADMIN, UserRole.PHARMACIST, UserRole.CASHIER] },
  { label: 'Inventario', icon: <Inventory2 />, path: '/inventario', roles: [UserRole.ADMIN, UserRole.PHARMACIST] },
  { label: 'Punto de Venta', icon: <PointOfSale />, path: '/ventas/pos', roles: [UserRole.ADMIN, UserRole.PHARMACIST, UserRole.CASHIER] },
  { label: 'Historial Ventas', icon: <History />, path: '/ventas/historial', roles: [UserRole.ADMIN, UserRole.PHARMACIST, UserRole.CASHIER] },
  { label: 'Reportes', icon: <Assessment />, path: '/reportes', roles: [UserRole.ADMIN, UserRole.PHARMACIST] },
  { label: 'Proveedores', icon: <LocalShipping />, path: '/proveedores', roles: [UserRole.ADMIN, UserRole.PHARMACIST] },
  { label: 'Usuarios', icon: <People />, path: '/usuarios', roles: [UserRole.ADMIN] },
];

function NotificationIcon({ type }: { type: string }) {
  if (type === 'warning') return <Warning sx={{ color: '#ff9800', fontSize: 18 }} />;
  if (type === 'error') return <ErrorIcon sx={{ color: '#f44336', fontSize: 18 }} />;
  if (type === 'success') return <CheckCircle sx={{ color: '#4caf50', fontSize: 18 }} />;
  return <Info sx={{ color: '#2196f3', fontSize: 18 }} />;
}

interface AppShellProps { children: React.ReactNode }

export default function AppShell({ children }: AppShellProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null);

  const { currentUser, logout } = useAuthStore();
  const { notifications, markRead, markAllRead } = useNotificationStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const visibleItems = NAV_ITEMS.filter(
    (item) => currentUser && item.roles.includes(currentUser.role),
  );

  const handleNavClick = (path: string) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const DrawerContent = () => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Logo area */}
      <Box sx={{ px: 3, py: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{
          width: 42, height: 42, borderRadius: '12px',
          background: 'linear-gradient(135deg, #1976d2, #0d47a1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(25,118,210,0.4)',
        }}>
          <MedicalServices sx={{ color: 'white', fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ color: 'white', fontWeight: 700, lineHeight: 1.2, fontSize: '1rem' }}>
            FarmaSystem
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem' }}>
            Gestión Farmacéutica
          </Typography>
        </Box>
      </Box>

      {/* User card */}
      {currentUser && (
        <Box sx={{ mx: 2, mb: 2, p: 2, borderRadius: '12px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ width: 36, height: 36, bgcolor: '#1976d2', fontSize: '0.9rem', fontWeight: 700 }}>
              {currentUser.fullName.charAt(0)}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ color: 'white', fontWeight: 600, fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentUser.fullName}
              </Typography>
              <Chip
                label={getRoleLabel(currentUser.role)}
                color={getRoleColor(currentUser.role)}
                size="small"
                sx={{ height: 18, fontSize: '0.65rem', mt: 0.3 }}
              />
            </Box>
          </Box>
        </Box>
      )}

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 2, mb: 1 }} />

      {/* Navigation */}
      <List sx={{ flex: 1, px: 0.5 }}>
        {visibleItems.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <ListItem key={item.path} disablePadding sx={{ display: 'block' }}>
              <ListItemButton
                selected={isActive}
                onClick={() => handleNavClick(item.path)}
                sx={{
                  py: 1.2,
                  '& .MuiListItemIcon-root': { minWidth: 38 },
                }}
              >
                <ListItemIcon sx={{ color: isActive ? '#64b5f6' : 'rgba(255,255,255,0.55)' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.88rem',
                    fontWeight: isActive ? 700 : 400,
                    color: isActive ? 'white' : 'rgba(255,255,255,0.7)',
                  }}
                />
                {isActive && (
                  <Box sx={{ width: 4, height: 28, borderRadius: 2, bgcolor: '#1976d2', ml: 1 }} />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Logout */}
      <Box sx={{ p: 2 }}>
        <Button
          fullWidth variant="outlined"
          startIcon={<Logout />}
          onClick={handleLogout}
          sx={{
            color: 'rgba(255,255,255,0.6)', borderColor: 'rgba(255,255,255,0.15)',
            borderRadius: '10px', fontSize: '0.82rem',
            '&:hover': { borderColor: 'rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.08)', boxShadow: 'none' },
          }}
        >
          Cerrar sesión
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Sidebar desktop */}
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        <DrawerContent />
      </Drawer>

      {/* Main content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top AppBar */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: 'white',
            borderBottom: '1px solid',
            borderColor: 'divider',
            color: 'text.primary',
          }}
        >
          <Toolbar sx={{ gap: 1 }}>
            {isMobile && (
              <IconButton edge="start" onClick={() => setMobileOpen(true)}>
                <MenuIcon />
              </IconButton>
            )}
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem', color: 'text.primary' }}>
                {visibleItems.find((i) => i.path !== '/' ? location.pathname.startsWith(i.path) : location.pathname === '/')?.label ?? 'FarmaSystem'}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                {new Intl.DateTimeFormat('es-VE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date())}
              </Typography>
            </Box>

            {/* Notifications */}
            <Tooltip title="Notificaciones">
              <IconButton onClick={(e) => setNotifAnchor(e.currentTarget)}>
                <Badge badgeContent={unreadCount} color="error">
                  <Notifications />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* Avatar */}
            {currentUser && (
              <Tooltip title={currentUser.fullName}>
                <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}>
                  {currentUser.fullName.charAt(0)}
                </Avatar>
              </Tooltip>
            )}
          </Toolbar>
        </AppBar>

        {/* Page content */}
        <Box sx={{ flex: 1, p: { xs: 2, md: 3 }, overflow: 'auto' }}>
          {children}
        </Box>
      </Box>

      {/* Notifications Popover */}
      <Popover
        open={Boolean(notifAnchor)}
        anchorEl={notifAnchor}
        onClose={() => setNotifAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { width: 340, borderRadius: 3, mt: 1 } }}
      >
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle2" fontWeight={700}>Notificaciones</Typography>
          <Button size="small" onClick={markAllRead} sx={{ fontSize: '0.75rem' }}>Marcar todas leídas</Button>
        </Box>
        <Stack sx={{ maxHeight: 360, overflow: 'auto' }}>
          {notifications.map((n) => (
            <Box
              key={n.id}
              onClick={() => markRead(n.id)}
              sx={{
                px: 2, py: 1.5, cursor: 'pointer', display: 'flex', gap: 1.5, alignItems: 'flex-start',
                bgcolor: n.read ? 'transparent' : 'rgba(25,118,210,0.05)',
                borderBottom: '1px solid', borderColor: 'divider',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Box sx={{ mt: 0.3 }}><NotificationIcon type={n.type} /></Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={n.read ? 400 : 700} sx={{ fontSize: '0.82rem' }}>
                  {n.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">{n.message}</Typography>
                <Typography variant="caption" display="block" color="text.disabled" sx={{ fontSize: '0.7rem', mt: 0.3 }}>
                  {formatDateTime(n.timestamp)}
                </Typography>
              </Box>
              {!n.read && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main', mt: 0.5, flexShrink: 0 }} />}
            </Box>
          ))}
        </Stack>
      </Popover>
    </Box>
  );
}
