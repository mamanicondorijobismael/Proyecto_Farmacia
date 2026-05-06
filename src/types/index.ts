// ===== ENUMS =====

export enum UserRole {
  ADMIN = 'ADMIN',
  PHARMACIST = 'PHARMACIST',
  CASHIER = 'CASHIER',
}

export enum ExpirationStatus {
  GOOD = 'GOOD',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
  EXPIRED = 'EXPIRED',
}

export enum MovementType {
  ENTRY = 'ENTRY',
  SALE = 'SALE',
  ADJUSTMENT = 'ADJUSTMENT',
  EXPIRATION = 'EXPIRATION',
  RETURN = 'RETURN',
}

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  TRANSFER = 'TRANSFER',
}

// ===== ENTITIES =====

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  lastLogin?: Date;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Product {
  id: string;
  commercialName: string;
  genericName: string;
  presentation: string;
  description?: string;
  requiresPrescription: boolean;
  isActive: boolean;
  createdAt: Date;
  batches: Batch[];
}

export interface Batch {
  id: string;
  productId: string;
  batchNumber: string;
  quantity: number;
  remainingQuantity: number;
  entryDate: Date;
  expirationDate: Date;
  purchasePrice: number;
  salePrice: number;
  supplierId: string;
  supplierName: string;
  isActive: boolean;
  expirationStatus: ExpirationStatus;
}

export interface InventoryMovement {
  id: string;
  batchId: string;
  batchNumber: string;
  productId: string;
  productName: string;
  movementType: MovementType;
  quantity: number;
  reason: string;
  userId: string;
  userName: string;
  movementDate: Date;
  previousStock: number;
  newStock: number;
}

export interface SaleItem {
  id: string;
  batchId: string;
  productId: string;
  productName: string;
  genericName: string;
  presentation: string;
  batchNumber: string;
  expirationDate: Date;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  saleNumber: string;
  cashierId: string;
  cashierName: string;
  customerName?: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  saleDate: Date;
  items: SaleItem[];
}

export interface Prescription {
  id: string;
  prescriptionNumber: string;
  doctorName: string;
  doctorLicense: string;
  patientName: string;
  patientId: string;
  issueDate: Date;
  isUsed: boolean;
}

// ===== REPORTS =====

export interface DailySalesData {
  date: string;
  total: number;
  transactions: number;
}

export interface TopProduct {
  productId: string;
  productName: string;
  totalSold: number;
  revenue: number;
}

export interface DashboardMetrics {
  todaySales: number;
  todayTransactions: number;
  todayProductsSold: number;
  expiringCount: number;
  expiredCount: number;
  lowStockCount: number;
  salesChart: DailySalesData[];
  topProducts: TopProduct[];
}

export interface AlertItem {
  id: string;
  type: 'expiring' | 'expired' | 'low_stock';
  productName: string;
  batchNumber: string;
  details: string;
  daysUntilExpiration?: number;
  remainingQuantity?: number;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}
