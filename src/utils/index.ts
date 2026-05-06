import { ExpirationStatus, UserRole, MovementType, PaymentMethod } from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat('es-VE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(date));
}

export function daysUntilExpiration(expirationDate: Date | string): number {
  return Math.floor((new Date(expirationDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export function getExpirationLabel(status: ExpirationStatus): string {
  switch (status) {
    case ExpirationStatus.GOOD: return 'Vigente';
    case ExpirationStatus.WARNING: return 'Por vencer';
    case ExpirationStatus.CRITICAL: return 'Crítico';
    case ExpirationStatus.EXPIRED: return 'Vencido';
  }
}

export function getExpirationColor(status: ExpirationStatus): 'success' | 'warning' | 'error' | 'default' {
  switch (status) {
    case ExpirationStatus.GOOD: return 'success';
    case ExpirationStatus.WARNING: return 'warning';
    case ExpirationStatus.CRITICAL: return 'error';
    case ExpirationStatus.EXPIRED: return 'default';
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case UserRole.ADMIN: return 'Administrador';
    case UserRole.PHARMACIST: return 'Farmacéutico';
    case UserRole.CASHIER: return 'Cajero';
  }
}

export function getRoleColor(role: UserRole): 'error' | 'primary' | 'success' {
  switch (role) {
    case UserRole.ADMIN: return 'error';
    case UserRole.PHARMACIST: return 'primary';
    case UserRole.CASHIER: return 'success';
  }
}

export function getMovementLabel(type: MovementType): string {
  switch (type) {
    case MovementType.ENTRY: return 'Entrada';
    case MovementType.SALE: return 'Venta';
    case MovementType.ADJUSTMENT: return 'Ajuste';
    case MovementType.EXPIRATION: return 'Vencimiento';
    case MovementType.RETURN: return 'Devolución';
  }
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case PaymentMethod.CASH: return 'Efectivo';
    case PaymentMethod.CARD: return 'Tarjeta';
    case PaymentMethod.TRANSFER: return 'Transferencia';
  }
}

export function getTotalStock(batches: { remainingQuantity: number }[]): number {
  return batches.reduce((sum, b) => sum + b.remainingQuantity, 0);
}
