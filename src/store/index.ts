import { create } from 'zustand';
import {
  UserRole,
  ExpirationStatus,
  MovementType,
  PaymentMethod,
  type User,
  type Product,
  type Batch,
  type Sale,
  type SaleItem,
  type InventoryMovement,
  type Supplier,
  type Notification,
  type AlertItem,
} from '../types';
import {
  mockUsers,
  mockProducts,
  mockSales,
  mockSuppliers,
  mockMovements,
  mockAlerts,
  mockNotifications,
  mockDashboardMetrics,
  type DashboardMetrics,
} from '../data/mockData';

// Re-export for convenience
export type { DashboardMetrics };

// ── Auth ─────────────────────────────────────────────────────────────────────
interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: null,
  isAuthenticated: false,
  login: (username, password) => {
    // Demo: any password works if username matches a user
    const user = mockUsers.find(
      (u) => u.username === username && u.isActive,
    );
    if (user && password.length >= 4) {
      set({ currentUser: user, isAuthenticated: true });
      return true;
    }
    return false;
  },
  logout: () => set({ currentUser: null, isAuthenticated: false }),
}));

// ── Inventory ─────────────────────────────────────────────────────────────────
interface InventoryState {
  products: Product[];
  movements: InventoryMovement[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'batches'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  addBatch: (batch: Omit<Batch, 'id' | 'expirationStatus'>) => void;
  adjustStock: (batchId: string, delta: number, reason: string, userId: string, userName: string) => void;
}

function getExpirationStatus(expirationDate: Date): ExpirationStatus {
  const diffDays = (expirationDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  if (diffDays < 0) return ExpirationStatus.EXPIRED;
  if (diffDays <= 30) return ExpirationStatus.CRITICAL;
  if (diffDays <= 90) return ExpirationStatus.WARNING;
  return ExpirationStatus.GOOD;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  products: mockProducts,
  movements: mockMovements,

  addProduct: (productData) => {
    const newProduct: Product = {
      ...productData,
      id: `p${Date.now()}`,
      createdAt: new Date(),
      batches: [],
    };
    set((state) => ({ products: [...state.products, newProduct] }));
  },

  updateProduct: (id, updates) => {
    set((state) => ({
      products: state.products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  },

  addBatch: (batchData) => {
    const newBatch: Batch = {
      ...batchData,
      id: `b${Date.now()}`,
      expirationStatus: getExpirationStatus(batchData.expirationDate),
    };
    set((state) => ({
      products: state.products.map((p) =>
        p.id === batchData.productId ? { ...p, batches: [...p.batches, newBatch] } : p,
      ),
    }));
    // Also add ENTRY movement
    const movement: InventoryMovement = {
      id: `m${Date.now()}`,
      batchId: newBatch.id,
      batchNumber: newBatch.batchNumber,
      productId: newBatch.productId,
      productName: get().products.find((p) => p.id === newBatch.productId)?.commercialName ?? '',
      movementType: MovementType.ENTRY,
      quantity: newBatch.quantity,
      reason: 'Ingreso de lote',
      userId: 'u2',
      userName: 'Dra. Ana Torres',
      movementDate: new Date(),
      previousStock: 0,
      newStock: newBatch.quantity,
    };
    set((state) => ({ movements: [movement, ...state.movements] }));
  },

  adjustStock: (batchId, delta, reason, userId, userName) => {
    let prevStock = 0;
    let newStock = 0;
    let productId = '';
    let batchNumber = '';
    let productName = '';

    set((state) => ({
      products: state.products.map((p) => ({
        ...p,
        batches: p.batches.map((b) => {
          if (b.id === batchId) {
            prevStock = b.remainingQuantity;
            newStock = Math.max(0, b.remainingQuantity + delta);
            productId = p.id;
            batchNumber = b.batchNumber;
            productName = p.commercialName;
            return { ...b, remainingQuantity: newStock };
          }
          return b;
        }),
      })),
    }));

    const movement: InventoryMovement = {
      id: `m${Date.now()}`,
      batchId,
      batchNumber,
      productId,
      productName,
      movementType: MovementType.ADJUSTMENT,
      quantity: delta,
      reason,
      userId,
      userName,
      movementDate: new Date(),
      previousStock: prevStock,
      newStock,
    };
    set((state) => ({ movements: [movement, ...state.movements] }));
  },
}));

// ── Sales ─────────────────────────────────────────────────────────────────────
interface SalesState {
  sales: Sale[];
  cartItems: SaleItem[];
  addToCart: (product: Product, batchId: string, qty: number) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQty: (itemId: string, qty: number) => void;
  applyCartDiscount: (itemId: string, discount: number) => void;
  processSale: (paymentMethod: PaymentMethod, cashierName: string, cashierId: string, customerName?: string) => Sale;
  clearCart: () => void;
}

export const useSalesStore = create<SalesState>((set, get) => ({
  sales: mockSales,
  cartItems: [],

  addToCart: (product, batchId, qty) => {
    const batch = product.batches.find((b) => b.id === batchId);
    if (!batch) return;
    const existing = get().cartItems.find((i) => i.batchId === batchId);
    if (existing) {
      set((state) => ({
        cartItems: state.cartItems.map((i) =>
          i.batchId === batchId ? { ...i, quantity: i.quantity + qty, subtotal: (i.quantity + qty) * i.unitPrice * (1 - i.discount / 100) } : i,
        ),
      }));
    } else {
      const item: SaleItem = {
        id: `si${Date.now()}`,
        batchId,
        productId: product.id,
        productName: product.commercialName,
        genericName: product.genericName,
        presentation: product.presentation,
        batchNumber: batch.batchNumber,
        expirationDate: batch.expirationDate,
        quantity: qty,
        unitPrice: batch.salePrice,
        discount: 0,
        subtotal: batch.salePrice * qty,
      };
      set((state) => ({ cartItems: [...state.cartItems, item] }));
    }
  },

  removeFromCart: (itemId) =>
    set((state) => ({ cartItems: state.cartItems.filter((i) => i.id !== itemId) })),

  updateCartQty: (itemId, qty) =>
    set((state) => ({
      cartItems: state.cartItems.map((i) =>
        i.id === itemId ? { ...i, quantity: qty, subtotal: qty * i.unitPrice * (1 - i.discount / 100) } : i,
      ),
    })),

  applyCartDiscount: (itemId, discount) =>
    set((state) => ({
      cartItems: state.cartItems.map((i) =>
        i.id === itemId ? { ...i, discount, subtotal: i.quantity * i.unitPrice * (1 - discount / 100) } : i,
      ),
    })),

  processSale: (paymentMethod, cashierName, cashierId, customerName) => {
    const items = get().cartItems;
    const subtotal = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
    const discountAmount = items.reduce((sum, i) => sum + i.quantity * i.unitPrice * (i.discount / 100), 0);
    const taxableAmount = subtotal - discountAmount;
    const tax = taxableAmount * 0.16;
    const total = taxableAmount + tax;
    const saleNumber = String(get().sales.length + 123).padStart(5, '0');

    const sale: Sale = {
      id: `sale${Date.now()}`,
      saleNumber,
      cashierId,
      cashierName,
      customerName,
      subtotal,
      discount: discountAmount,
      tax,
      total,
      paymentMethod,
      saleDate: new Date(),
      items: [...items],
    };
    set((state) => ({ sales: [sale, ...state.sales], cartItems: [] }));
    return sale;
  },

  clearCart: () => set({ cartItems: [] }),
}));

// ── Suppliers ─────────────────────────────────────────────────────────────────
interface SupplierState {
  suppliers: Supplier[];
  addSupplier: (s: Omit<Supplier, 'id' | 'createdAt'>) => void;
  updateSupplier: (id: string, updates: Partial<Supplier>) => void;
}

export const useSupplierStore = create<SupplierState>((set) => ({
  suppliers: mockSuppliers,
  addSupplier: (s) =>
    set((state) => ({
      suppliers: [...state.suppliers, { ...s, id: `s${Date.now()}`, createdAt: new Date() }],
    })),
  updateSupplier: (id, updates) =>
    set((state) => ({
      suppliers: state.suppliers.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    })),
}));

// ── Users ─────────────────────────────────────────────────────────────────────
interface UserMgmtState {
  users: User[];
  addUser: (u: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
}

export const useUserMgmtStore = create<UserMgmtState>((set) => ({
  users: mockUsers,
  addUser: (u) =>
    set((state) => ({
      users: [...state.users, { ...u, id: `u${Date.now()}`, createdAt: new Date() }],
    })),
  updateUser: (id, updates) =>
    set((state) => ({
      users: state.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
    })),
}));

// ── Notifications ─────────────────────────────────────────────────────────────
interface NotificationState {
  notifications: Notification[];
  alerts: AlertItem[];
  markRead: (id: string) => void;
  markAllRead: () => void;
  dashboardMetrics: typeof mockDashboardMetrics;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: mockNotifications,
  alerts: mockAlerts,
  dashboardMetrics: mockDashboardMetrics,
  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),
  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
}));
