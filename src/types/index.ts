export type UserRole = 'admin' | 'resident';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  apartmentNumber: string;
  role: UserRole;
  password: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Due {
  id: string;
  period: string;
  amount: number;
  dueDate: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface ResidentDebt {
  id: string;
  residentId: string;
  dueId: string;
  amount: number;
  status: 'paid' | 'unpaid' | 'partial';
  paymentDate: string | null;
  paymentMethod: 'cash' | 'transfer' | 'card' | null;
  description: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  residentDebtId: string;
  residentId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: 'cash' | 'transfer' | 'card';
  description: string;
  receiptNumber: string;
  createdAt: string;
}

export type AnnouncementPriority = 'low' | 'normal' | 'high';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  isPinned: boolean;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}
