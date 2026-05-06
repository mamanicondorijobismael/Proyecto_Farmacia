import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store';
import AppShell from './components/layout/AppShell';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import ProductDetailPage from './pages/ProductDetailPage';
import SalesPOSPage from './pages/SalesPOSPage';
import SalesHistoryPage from './pages/SalesHistoryPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';
import SuppliersPage from './pages/SuppliersPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/*"
        element={
          <PrivateRoute>
            <AppShell>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/inventario" element={<InventoryPage />} />
                <Route path="/inventario/:id" element={<ProductDetailPage />} />
                <Route path="/ventas/pos" element={<SalesPOSPage />} />
                <Route path="/ventas/historial" element={<SalesHistoryPage />} />
                <Route path="/reportes" element={<ReportsPage />} />
                <Route path="/usuarios" element={<UsersPage />} />
                <Route path="/proveedores" element={<SuppliersPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppShell>
          </PrivateRoute>
        }
      />
    </Routes>
  );
}
