import {
  UserRole,
  ExpirationStatus,
  MovementType,
  PaymentMethod,
  type User,
  type Supplier,
  type Product,
  type Batch,
  type InventoryMovement,
  type Sale,
  type DashboardMetrics,
  type AlertItem,
  type Notification,
} from '../types';

// ── Usuarios ────────────────────────────────────────────────────────────────
export const mockUsers: User[] = [
  {
    id: 'u1',
    username: 'admin',
    fullName: 'Carlos Mendoza',
    email: 'admin@farmacia.com',
    role: UserRole.ADMIN,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    lastLogin: new Date('2026-04-27T08:30:00'),
  },
  {
    id: 'u2',
    username: 'farmaceutico',
    fullName: 'Dra. Ana Torres',
    email: 'ana.torres@farmacia.com',
    role: UserRole.PHARMACIST,
    isActive: true,
    createdAt: new Date('2024-01-15'),
    lastLogin: new Date('2026-04-27T09:00:00'),
  },
  {
    id: 'u3',
    username: 'cajero',
    fullName: 'Luis Ramírez',
    email: 'luis.ramirez@farmacia.com',
    role: UserRole.CASHIER,
    isActive: true,
    createdAt: new Date('2024-02-01'),
    lastLogin: new Date('2026-04-27T07:45:00'),
  },
  {
    id: 'u4',
    username: 'cajero2',
    fullName: 'María López',
    email: 'maria.lopez@farmacia.com',
    role: UserRole.CASHIER,
    isActive: false,
    createdAt: new Date('2024-03-01'),
  },
];

// ── Proveedores ──────────────────────────────────────────────────────────────
export const mockSuppliers: Supplier[] = [
  {
    id: 's1',
    name: 'Distribuidora MediFarma S.A.',
    contactPerson: 'Roberto Sánchez',
    phone: '+58 212 555-1234',
    email: 'ventas@medifarma.com',
    address: 'Av. Principal, Caracas',
    isActive: true,
    createdAt: new Date('2024-01-01'),
  },
  {
    id: 's2',
    name: 'Laboratorios Genven',
    contactPerson: 'Patricia Gómez',
    phone: '+58 212 555-5678',
    email: 'contacto@genven.com.ve',
    address: 'Zona Industrial, Valencia',
    isActive: true,
    createdAt: new Date('2024-01-01'),
  },
  {
    id: 's3',
    name: 'PharmaSur Distribuciones',
    contactPerson: 'Jorge Martínez',
    phone: '+58 241 555-9012',
    email: 'info@pharmasur.com',
    address: 'Calle Comercio, Maracay',
    isActive: true,
    createdAt: new Date('2024-02-15'),
  },
];

// ── Helper para estado de vencimiento ────────────────────────────────────────
function getExpirationStatus(expirationDate: Date): ExpirationStatus {
  const now = new Date();
  const diffMs = expirationDate.getTime() - now.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  if (diffDays < 0) return ExpirationStatus.EXPIRED;
  if (diffDays <= 30) return ExpirationStatus.CRITICAL;
  if (diffDays <= 90) return ExpirationStatus.WARNING;
  return ExpirationStatus.GOOD;
}

// ── Lotes helper ─────────────────────────────────────────────────────────────
function makeBatch(
  id: string,
  productId: string,
  batchNumber: string,
  qty: number,
  remaining: number,
  entryDate: string,
  expirationDate: string,
  purchasePrice: number,
  salePrice: number,
  supplierId: string,
  supplierName: string,
): Batch {
  const expDate = new Date(expirationDate);
  return {
    id,
    productId,
    batchNumber,
    quantity: qty,
    remainingQuantity: remaining,
    entryDate: new Date(entryDate),
    expirationDate: expDate,
    purchasePrice,
    salePrice,
    supplierId,
    supplierName,
    isActive: true,
    expirationStatus: getExpirationStatus(expDate),
  };
}

// ── Productos con lotes ───────────────────────────────────────────────────────
export const mockProducts: Product[] = [
  {
    id: 'p1',
    commercialName: 'Tempra Forte',
    genericName: 'Paracetamol 500mg',
    presentation: 'Caja x 20 comprimidos',
    description: 'Analgésico y antipirético',
    requiresPrescription: false,
    isActive: true,
    createdAt: new Date('2024-01-10'),
    batches: [
      makeBatch('b1', 'p1', 'L001-2024', 200, 150, '2024-03-01', '2026-09-01', 2.5, 5.5, 's1', 'Distribuidora MediFarma S.A.'),
      makeBatch('b2', 'p1', 'L002-2024', 100, 45, '2024-06-01', '2026-06-30', 2.5, 5.5, 's1', 'Distribuidora MediFarma S.A.'),
    ],
  },
  {
    id: 'p2',
    commercialName: 'Advil',
    genericName: 'Ibuprofeno 400mg',
    presentation: 'Caja x 10 cápsulas',
    description: 'Antiinflamatorio no esteroideo',
    requiresPrescription: false,
    isActive: true,
    createdAt: new Date('2024-01-10'),
    batches: [
      makeBatch('b3', 'p2', 'L003-2024', 150, 90, '2024-04-01', '2026-04-15', 3.0, 8.0, 's2', 'Laboratorios Genven'),
      makeBatch('b4', 'p2', 'L004-2025', 80, 80, '2025-01-01', '2027-01-01', 3.2, 8.5, 's2', 'Laboratorios Genven'),
    ],
  },
  {
    id: 'p3',
    commercialName: 'Amoxil',
    genericName: 'Amoxicilina 500mg',
    presentation: 'Caja x 12 cápsulas',
    description: 'Antibiótico de amplio espectro',
    requiresPrescription: true,
    isActive: true,
    createdAt: new Date('2024-01-15'),
    batches: [
      makeBatch('b5', 'p3', 'L005-2024', 100, 8, '2024-05-01', '2026-05-20', 4.0, 12.0, 's1', 'Distribuidora MediFarma S.A.'),
    ],
  },
  {
    id: 'p4',
    commercialName: 'Clarityne',
    genericName: 'Loratadina 10mg',
    presentation: 'Caja x 10 comprimidos',
    requiresPrescription: false,
    isActive: true,
    createdAt: new Date('2024-02-01'),
    batches: [
      makeBatch('b6', 'p4', 'L006-2023', 50, 0, '2023-06-01', '2025-12-01', 1.8, 6.0, 's3', 'PharmaSur Distribuciones'),
      makeBatch('b7', 'p4', 'L007-2025', 120, 120, '2025-02-01', '2027-02-01', 2.0, 6.5, 's3', 'PharmaSur Distribuciones'),
    ],
  },
  {
    id: 'p5',
    commercialName: 'Bayer Aspirina',
    genericName: 'Ácido Acetilsalicílico 100mg',
    presentation: 'Caja x 20 comprimidos',
    description: 'Antiagregante plaquetario',
    requiresPrescription: false,
    isActive: true,
    createdAt: new Date('2024-02-10'),
    batches: [
      makeBatch('b8', 'p5', 'L008-2025', 300, 210, '2025-01-15', '2027-06-15', 1.2, 4.0, 's1', 'Distribuidora MediFarma S.A.'),
    ],
  },
  {
    id: 'p6',
    commercialName: 'Metformina Gen',
    genericName: 'Metformina 850mg',
    presentation: 'Frasco x 30 comprimidos',
    description: 'Antidiabético oral',
    requiresPrescription: true,
    isActive: true,
    createdAt: new Date('2024-03-01'),
    batches: [
      makeBatch('b9', 'p6', 'L009-2025', 60, 42, '2025-03-01', '2027-03-01', 3.5, 9.0, 's2', 'Laboratorios Genven'),
    ],
  },
  {
    id: 'p7',
    commercialName: 'Omeprazol 20',
    genericName: 'Omeprazol 20mg',
    presentation: 'Caja x 14 cápsulas',
    requiresPrescription: false,
    isActive: true,
    createdAt: new Date('2024-03-15'),
    batches: [
      makeBatch('b10', 'p7', 'L010-2024', 80, 12, '2024-07-01', '2026-06-10', 2.8, 7.5, 's3', 'PharmaSur Distribuciones'),
    ],
  },
  {
    id: 'p8',
    commercialName: 'Losartán 50',
    genericName: 'Losartán Potásico 50mg',
    presentation: 'Caja x 30 comprimidos',
    description: 'Antihipertensivo',
    requiresPrescription: true,
    isActive: true,
    createdAt: new Date('2024-04-01'),
    batches: [
      makeBatch('b11', 'p8', 'L011-2025', 100, 75, '2025-02-01', '2027-12-01', 4.2, 11.0, 's2', 'Laboratorios Genven'),
    ],
  },
  {
    id: 'p9',
    commercialName: 'Voltaren Emulgel',
    genericName: 'Diclofenac 1%',
    presentation: 'Tubo 50g',
    requiresPrescription: false,
    isActive: true,
    createdAt: new Date('2024-04-10'),
    batches: [
      makeBatch('b12', 'p9', 'L012-2024', 40, 3, '2024-04-10', '2026-04-30', 5.0, 14.0, 's1', 'Distribuidora MediFarma S.A.'),
    ],
  },
  {
    id: 'p10',
    commercialName: 'Ventolín Inhaler',
    genericName: 'Salbutamol 100mcg',
    presentation: 'Inhalador 200 dosis',
    requiresPrescription: true,
    isActive: true,
    createdAt: new Date('2024-05-01'),
    batches: [
      makeBatch('b13', 'p10', 'L013-2025', 25, 18, '2025-01-10', '2027-09-01', 8.0, 22.0, 's3', 'PharmaSur Distribuciones'),
    ],
  },
];

// ── Movimientos de inventario ─────────────────────────────────────────────────
export const mockMovements: InventoryMovement[] = [
  { id: 'm1', batchId: 'b1', batchNumber: 'L001-2024', productId: 'p1', productName: 'Tempra Forte', movementType: MovementType.ENTRY, quantity: 200, reason: 'Compra a proveedor', userId: 'u2', userName: 'Dra. Ana Torres', movementDate: new Date('2024-03-01'), previousStock: 0, newStock: 200 },
  { id: 'm2', batchId: 'b1', batchNumber: 'L001-2024', productId: 'p1', productName: 'Tempra Forte', movementType: MovementType.SALE, quantity: -30, reason: 'Venta #00045', userId: 'u3', userName: 'Luis Ramírez', movementDate: new Date('2024-03-15'), previousStock: 200, newStock: 170 },
  { id: 'm3', batchId: 'b1', batchNumber: 'L001-2024', productId: 'p1', productName: 'Tempra Forte', movementType: MovementType.SALE, quantity: -20, reason: 'Venta #00072', userId: 'u3', userName: 'Luis Ramírez', movementDate: new Date('2024-04-01'), previousStock: 170, newStock: 150 },
  { id: 'm4', batchId: 'b3', batchNumber: 'L003-2024', productId: 'p2', productName: 'Advil', movementType: MovementType.ENTRY, quantity: 150, reason: 'Compra a proveedor', userId: 'u2', userName: 'Dra. Ana Torres', movementDate: new Date('2024-04-01'), previousStock: 0, newStock: 150 },
  { id: 'm5', batchId: 'b3', batchNumber: 'L003-2024', productId: 'p2', productName: 'Advil', movementType: MovementType.SALE, quantity: -60, reason: 'Ventas del período', userId: 'u3', userName: 'Luis Ramírez', movementDate: new Date('2024-05-01'), previousStock: 150, newStock: 90 },
  { id: 'm6', batchId: 'b5', batchNumber: 'L005-2024', productId: 'p3', productName: 'Amoxil', movementType: MovementType.ADJUSTMENT, quantity: -5, reason: 'Ajuste por inventario físico', userId: 'u2', userName: 'Dra. Ana Torres', movementDate: new Date('2025-01-10'), previousStock: 13, newStock: 8 },
];

// ── Ventas ───────────────────────────────────────────────────────────────────
const today = new Date();
const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
const twoDaysAgo = new Date(today); twoDaysAgo.setDate(today.getDate() - 2);

export const mockSales: Sale[] = [
  {
    id: 'sale1',
    saleNumber: '00121',
    cashierId: 'u3',
    cashierName: 'Luis Ramírez',
    customerName: 'Pedro González',
    subtotal: 19.5,
    discount: 0,
    tax: 3.12,
    total: 22.62,
    paymentMethod: PaymentMethod.CASH,
    saleDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 15),
    items: [
      { id: 'si1', batchId: 'b1', productId: 'p1', productName: 'Tempra Forte', genericName: 'Paracetamol 500mg', presentation: 'Caja x 20 comp.', batchNumber: 'L001-2024', expirationDate: new Date('2026-09-01'), quantity: 2, unitPrice: 5.5, discount: 0, subtotal: 11.0 },
      { id: 'si2', batchId: 'b8', productId: 'p5', productName: 'Bayer Aspirina', genericName: 'AAS 100mg', presentation: 'Caja x 20 comp.', batchNumber: 'L008-2025', expirationDate: new Date('2027-06-15'), quantity: 2, unitPrice: 4.0, discount: 0, subtotal: 8.0 },
    ],
  },
  {
    id: 'sale2',
    saleNumber: '00122',
    cashierId: 'u3',
    cashierName: 'Luis Ramírez',
    subtotal: 30.0,
    discount: 3.0,
    tax: 4.32,
    total: 31.32,
    paymentMethod: PaymentMethod.CARD,
    saleDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 30),
    items: [
      { id: 'si3', batchId: 'b5', productId: 'p3', productName: 'Amoxil', genericName: 'Amoxicilina 500mg', presentation: 'Caja x 12 cáps.', batchNumber: 'L005-2024', expirationDate: new Date('2026-05-20'), quantity: 1, unitPrice: 12.0, discount: 10, subtotal: 10.8 },
      { id: 'si4', batchId: 'b9', productId: 'p6', productName: 'Metformina Gen', genericName: 'Metformina 850mg', presentation: 'Frasco x 30 comp.', batchNumber: 'L009-2025', expirationDate: new Date('2027-03-01'), quantity: 2, unitPrice: 9.0, discount: 0, subtotal: 18.0 },
    ],
  },
  {
    id: 'sale3',
    saleNumber: '00120',
    cashierId: 'u3',
    cashierName: 'Luis Ramírez',
    customerName: 'Sofía Herrera',
    subtotal: 14.5,
    discount: 0,
    tax: 2.32,
    total: 16.82,
    paymentMethod: PaymentMethod.TRANSFER,
    saleDate: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 15, 45),
    items: [
      { id: 'si5', batchId: 'b7', productId: 'p4', productName: 'Clarityne', genericName: 'Loratadina 10mg', presentation: 'Caja x 10 comp.', batchNumber: 'L007-2025', expirationDate: new Date('2027-02-01'), quantity: 1, unitPrice: 6.5, discount: 0, subtotal: 6.5 },
      { id: 'si6', batchId: 'b10', productId: 'p7', productName: 'Omeprazol 20', genericName: 'Omeprazol 20mg', presentation: 'Caja x 14 cáps.', batchNumber: 'L010-2024', expirationDate: new Date('2026-06-10'), quantity: 1, unitPrice: 7.5, discount: 0, subtotal: 7.5 },
    ],
  },
  {
    id: 'sale4',
    saleNumber: '00119',
    cashierId: 'u3',
    cashierName: 'Luis Ramírez',
    subtotal: 44.0,
    discount: 0,
    tax: 7.04,
    total: 51.04,
    paymentMethod: PaymentMethod.CASH,
    saleDate: new Date(twoDaysAgo.getFullYear(), twoDaysAgo.getMonth(), twoDaysAgo.getDate(), 11, 20),
    items: [
      { id: 'si7', batchId: 'b13', productId: 'p10', productName: 'Ventolín Inhaler', genericName: 'Salbutamol 100mcg', presentation: 'Inhalador 200 dosis', batchNumber: 'L013-2025', expirationDate: new Date('2027-09-01'), quantity: 2, unitPrice: 22.0, discount: 0, subtotal: 44.0 },
    ],
  },
];

// ── Dashboard metrics ─────────────────────────────────────────────────────────
export const mockDashboardMetrics: DashboardMetrics = {
  todaySales: 53.94,
  todayTransactions: 2,
  todayProductsSold: 7,
  expiringCount: 4,
  expiredCount: 1,
  lowStockCount: 3,
  salesChart: [
    { date: '21 Abr', total: 120.5, transactions: 5 },
    { date: '22 Abr', total: 89.3, transactions: 4 },
    { date: '23 Abr', total: 210.8, transactions: 9 },
    { date: '24 Abr', total: 155.0, transactions: 7 },
    { date: '25 Abr', total: 310.4, transactions: 13 },
    { date: '26 Abr', total: 67.86, transactions: 4 },
    { date: '27 Abr', total: 53.94, transactions: 2 },
  ],
  topProducts: [
    { productId: 'p1', productName: 'Tempra Forte', totalSold: 150, revenue: 825.0 },
    { productId: 'p2', productName: 'Advil', totalSold: 120, revenue: 960.0 },
    { productId: 'p10', productName: 'Ventolín Inhaler', totalSold: 45, revenue: 990.0 },
    { productId: 'p8', productName: 'Losartán 50', totalSold: 80, revenue: 880.0 },
    { productId: 'p5', productName: 'Bayer Aspirina', totalSold: 200, revenue: 800.0 },
  ],
};

// ── Alertas ──────────────────────────────────────────────────────────────────
export const mockAlerts: AlertItem[] = [
  { id: 'al1', type: 'expiring', productName: 'Advil', batchNumber: 'L003-2024', details: 'Vence el 15/04/2026 — Quedan ~50 días', daysUntilExpiration: 50, remainingQuantity: 90 },
  { id: 'al2', type: 'expiring', productName: 'Omeprazol 20', batchNumber: 'L010-2024', details: 'Vence el 10/06/2026 — Quedan ~44 días', daysUntilExpiration: 44, remainingQuantity: 12 },
  { id: 'al3', type: 'expiring', productName: 'Amoxil', batchNumber: 'L005-2024', details: 'Vence el 20/05/2026 — Quedan ~23 días', daysUntilExpiration: 23, remainingQuantity: 8 },
  { id: 'al4', type: 'expiring', productName: 'Voltaren Emulgel', batchNumber: 'L012-2024', details: 'Vence el 30/04/2026 — Quedan ~3 días', daysUntilExpiration: 3, remainingQuantity: 3 },
  { id: 'al5', type: 'expired', productName: 'Clarityne (L006)', batchNumber: 'L006-2023', details: 'Venció el 01/12/2025 — Retirar del inventario', daysUntilExpiration: -148, remainingQuantity: 0 },
  { id: 'al6', type: 'low_stock', productName: 'Amoxil', batchNumber: 'L005-2024', details: 'Solo 8 unidades disponibles', remainingQuantity: 8 },
  { id: 'al7', type: 'low_stock', productName: 'Voltaren Emulgel', batchNumber: 'L012-2024', details: 'Solo 3 unidades disponibles', remainingQuantity: 3 },
  { id: 'al8', type: 'low_stock', productName: 'Omeprazol 20', batchNumber: 'L010-2024', details: 'Solo 12 unidades disponibles', remainingQuantity: 12 },
];

// ── Notificaciones ───────────────────────────────────────────────────────────
export const mockNotifications: Notification[] = [
  { id: 'n1', type: 'warning', title: 'Vencimiento próximo', message: '4 lotes vencen en menos de 90 días', timestamp: new Date(), read: false },
  { id: 'n2', type: 'error', title: 'Producto vencido', message: 'Clarityne L006-2023 ha vencido', timestamp: new Date(), read: false },
  { id: 'n3', type: 'info', title: 'Stock bajo', message: '3 productos con stock crítico', timestamp: new Date(), read: true },
  { id: 'n4', type: 'success', title: 'Cierre de caja', message: 'Cierre del 26/04 completado: $67.86', timestamp: yesterday, read: true },
];
