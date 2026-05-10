import type { User, Due, ResidentDebt, Payment, Announcement } from '@/types';

const KEYS = {
  users: 'aidat_users',
  dues: 'aidat_dues',
  debts: 'aidat_debts',
  payments: 'aidat_payments',
  announcements: 'aidat_announcements',
  auth: 'aidat_auth',
} as const;

// Seed demo data
function seedData() {
  if (localStorage.getItem(KEYS.users)) return;

  const users: User[] = [
    {
      id: 'U001',
      name: 'Ali Can Yönetici',
      email: 'admin@demo.com',
      phone: '0555 111 22 33',
      apartmentNumber: 'Yönetim',
      role: 'admin',
      password: '123456',
      status: 'active',
      createdAt: '2024-01-15T10:00:00Z',
    },
    {
      id: 'U002',
      name: 'Ayşe Yılmaz',
      email: 'ayse@demo.com',
      phone: '0555 222 33 44',
      apartmentNumber: 'A-101',
      role: 'resident',
      password: '123456',
      status: 'active',
      createdAt: '2024-01-20T10:00:00Z',
    },
    {
      id: 'U003',
      name: 'Mehmet Demir',
      email: 'mehmet@demo.com',
      phone: '0555 333 44 55',
      apartmentNumber: 'A-102',
      role: 'resident',
      password: '123456',
      status: 'active',
      createdAt: '2024-02-01T10:00:00Z',
    },
    {
      id: 'U004',
      name: 'Fatma Kaya',
      email: 'fatma@demo.com',
      phone: '0555 444 55 66',
      apartmentNumber: 'B-201',
      role: 'resident',
      password: '123456',
      status: 'active',
      createdAt: '2024-02-15T10:00:00Z',
    },
    {
      id: 'U005',
      name: 'Ahmet Şahin',
      email: 'ahmet@demo.com',
      phone: '0555 555 66 77',
      apartmentNumber: 'B-202',
      role: 'resident',
      password: '123456',
      status: 'active',
      createdAt: '2024-03-01T10:00:00Z',
    },
    {
      id: 'U006',
      name: 'Zeynep Çelik',
      email: 'zeynep@demo.com',
      phone: '0555 666 77 88',
      apartmentNumber: 'C-301',
      role: 'resident',
      password: '123456',
      status: 'active',
      createdAt: '2024-03-10T10:00:00Z',
    },
    {
      id: 'U007',
      name: 'Mustafa Arslan',
      email: 'mustafa@demo.com',
      phone: '0555 777 88 99',
      apartmentNumber: 'C-302',
      role: 'resident',
      password: '123456',
      status: 'inactive',
      createdAt: '2024-03-15T10:00:00Z',
    },
    {
      id: 'U008',
      name: 'Elif Yıldız',
      email: 'elif@demo.com',
      phone: '0555 888 99 00',
      apartmentNumber: 'D-401',
      role: 'resident',
      password: '123456',
      status: 'active',
      createdAt: '2024-04-01T10:00:00Z',
    },
  ];

  const dues: Due[] = [
    { id: 'D001', period: '2025-01', amount: 500, dueDate: '2025-01-31', status: 'active', createdAt: '2024-12-20T10:00:00Z' },
    { id: 'D002', period: '2025-02', amount: 500, dueDate: '2025-02-28', status: 'active', createdAt: '2025-01-20T10:00:00Z' },
    { id: 'D003', period: '2025-03', amount: 500, dueDate: '2025-03-31', status: 'active', createdAt: '2025-02-20T10:00:00Z' },
    { id: 'D004', period: '2025-04', amount: 500, dueDate: '2025-04-30', status: 'active', createdAt: '2025-03-20T10:00:00Z' },
    { id: 'D005', period: '2025-05', amount: 500, dueDate: '2025-05-31', status: 'active', createdAt: '2025-04-20T10:00:00Z' },
    { id: 'D006', period: '2024-11', amount: 500, dueDate: '2024-11-30', status: 'inactive', createdAt: '2024-10-20T10:00:00Z' },
    { id: 'D007', period: '2024-12', amount: 500, dueDate: '2024-12-31', status: 'inactive', createdAt: '2024-11-20T10:00:00Z' },
  ];

  const debts: ResidentDebt[] = [
    // Current period debts
    { id: 'RD001', residentId: 'U002', dueId: 'D001', amount: 500, status: 'unpaid', paymentDate: null, paymentMethod: null, description: 'Ocak 2025 aidatı', createdAt: '2025-01-01T10:00:00Z' },
    { id: 'RD002', residentId: 'U003', dueId: 'D001', amount: 500, status: 'paid', paymentDate: '2025-01-15', paymentMethod: 'cash', description: 'Ocak 2025 aidatı', createdAt: '2025-01-01T10:00:00Z' },
    { id: 'RD003', residentId: 'U004', dueId: 'D001', amount: 500, status: 'paid', paymentDate: '2025-01-20', paymentMethod: 'transfer', description: 'Ocak 2025 aidatı', createdAt: '2025-01-01T10:00:00Z' },
    { id: 'RD004', residentId: 'U005', dueId: 'D001', amount: 500, status: 'unpaid', paymentDate: null, paymentMethod: null, description: 'Ocak 2025 aidatı', createdAt: '2025-01-01T10:00:00Z' },
    { id: 'RD005', residentId: 'U006', dueId: 'D001', amount: 500, status: 'paid', paymentDate: '2025-01-10', paymentMethod: 'card', description: 'Ocak 2025 aidatı', createdAt: '2025-01-01T10:00:00Z' },
    { id: 'RD006', residentId: 'U008', dueId: 'D001', amount: 500, status: 'unpaid', paymentDate: null, paymentMethod: null, description: 'Ocak 2025 aidatı', createdAt: '2025-01-01T10:00:00Z' },
    // February
    { id: 'RD007', residentId: 'U002', dueId: 'D002', amount: 500, status: 'unpaid', paymentDate: null, paymentMethod: null, description: 'Şubat 2025 aidatı', createdAt: '2025-02-01T10:00:00Z' },
    { id: 'RD008', residentId: 'U003', dueId: 'D002', amount: 500, status: 'paid', paymentDate: '2025-02-14', paymentMethod: 'transfer', description: 'Şubat 2025 aidatı', createdAt: '2025-02-01T10:00:00Z' },
    { id: 'RD009', residentId: 'U004', dueId: 'D002', amount: 500, status: 'unpaid', paymentDate: null, paymentMethod: null, description: 'Şubat 2025 aidatı', createdAt: '2025-02-01T10:00:00Z' },
    { id: 'RD010', residentId: 'U005', dueId: 'D002', amount: 500, status: 'paid', paymentDate: '2025-02-18', paymentMethod: 'cash', description: 'Şubat 2025 aidatı', createdAt: '2025-02-01T10:00:00Z' },
    // Previous period debts
    { id: 'RD011', residentId: 'U002', dueId: 'D007', amount: 500, status: 'paid', paymentDate: '2024-12-20', paymentMethod: 'cash', description: 'Aralık 2024 aidatı', createdAt: '2024-12-01T10:00:00Z' },
    { id: 'RD012', residentId: 'U003', dueId: 'D007', amount: 500, status: 'paid', paymentDate: '2024-12-15', paymentMethod: 'transfer', description: 'Aralık 2024 aidatı', createdAt: '2024-12-01T10:00:00Z' },
    { id: 'RD013', residentId: 'U006', dueId: 'D006', amount: 500, status: 'paid', paymentDate: '2024-11-25', paymentMethod: 'card', description: 'Kasım 2024 aidatı', createdAt: '2024-11-01T10:00:00Z' },
  ];

  const payments: Payment[] = [
    { id: 'P001', residentDebtId: 'RD002', residentId: 'U003', amount: 500, paymentDate: '2025-01-15', paymentMethod: 'cash', description: 'Ocak 2025 aidat ödemesi', receiptNumber: 'F001', createdAt: '2025-01-15T10:00:00Z' },
    { id: 'P002', residentDebtId: 'RD003', residentId: 'U004', amount: 500, paymentDate: '2025-01-20', paymentMethod: 'transfer', description: 'Ocak 2025 aidat ödemesi', receiptNumber: 'F002', createdAt: '2025-01-20T10:00:00Z' },
    { id: 'P003', residentDebtId: 'RD005', residentId: 'U006', amount: 500, paymentDate: '2025-01-10', paymentMethod: 'card', description: 'Ocak 2025 aidat ödemesi', receiptNumber: 'F003', createdAt: '2025-01-10T10:00:00Z' },
    { id: 'P004', residentDebtId: 'RD008', residentId: 'U003', amount: 500, paymentDate: '2025-02-14', paymentMethod: 'transfer', description: 'Şubat 2025 aidat ödemesi', receiptNumber: 'F004', createdAt: '2025-02-14T10:00:00Z' },
    { id: 'P005', residentDebtId: 'RD010', residentId: 'U005', amount: 500, paymentDate: '2025-02-18', paymentMethod: 'cash', description: 'Şubat 2025 aidat ödemesi', receiptNumber: 'F005', createdAt: '2025-02-18T10:00:00Z' },
    { id: 'P006', residentDebtId: 'RD011', residentId: 'U002', amount: 500, paymentDate: '2024-12-20', paymentMethod: 'cash', description: 'Aralık 2024 aidat ödemesi', receiptNumber: 'F006', createdAt: '2024-12-20T10:00:00Z' },
    { id: 'P007', residentDebtId: 'RD012', residentId: 'U003', amount: 500, paymentDate: '2024-12-15', paymentMethod: 'transfer', description: 'Aralık 2024 aidat ödemesi', receiptNumber: 'F007', createdAt: '2024-12-15T10:00:00Z' },
    { id: 'P008', residentDebtId: 'RD013', residentId: 'U006', amount: 500, paymentDate: '2024-11-25', paymentMethod: 'card', description: 'Kasım 2024 aidat ödemesi', receiptNumber: 'F008', createdAt: '2024-11-25T10:00:00Z' },
  ];

  const announcements: Announcement[] = [
    {
      id: 'A001',
      title: 'Asansör Bakımı',
      content: 'Değerli sakinlerimiz, 15 Mart 2025 tarihinde asansörümüzün periyodik bakımı yapılacaktır. Bu tarihte asansör kullanılamayacaktır. Anlayışınız için teşekkür ederiz.',
      priority: 'high',
      isPinned: true,
      authorId: 'U001',
      createdAt: '2025-03-10T10:00:00Z',
      updatedAt: '2025-03-10T10:00:00Z',
    },
    {
      id: 'A002',
      title: 'Ocak 2025 Aidat Duyurusu',
      content: 'Ocak 2025 dönemi aidat tutarı 500 TL olarak belirlenmiştir. Son ödeme tarihi 31 Ocak 2025\'tir. Ödemelerinizi zamanında yapmanızı rica ederiz.',
      priority: 'normal',
      isPinned: true,
      authorId: 'U001',
      createdAt: '2025-01-05T10:00:00Z',
      updatedAt: '2025-01-05T10:00:00Z',
    },
    {
      id: 'A003',
      title: 'Site Bahçe Düzenlemesi',
      content: 'Bahçe düzenleme çalışmaları bu hafta sonu gerçekleştirilecektir. Araçlarınızı otopark alanına park etmeyi unutmayınız.',
      priority: 'low',
      isPinned: false,
      authorId: 'U001',
      createdAt: '2025-03-01T10:00:00Z',
      updatedAt: '2025-03-01T10:00:00Z',
    },
    {
      id: 'A004',
      title: 'Su Sayacı Okuma',
      content: 'Su sayaçları 20 Mart 2025 tarihinde okunacaktır. Lütfen dairelerinize erişimi sağlayınız.',
      priority: 'normal',
      isPinned: false,
      authorId: 'U001',
      createdAt: '2025-03-15T10:00:00Z',
      updatedAt: '2025-03-15T10:00:00Z',
    },
  ];

  localStorage.setItem(KEYS.users, JSON.stringify(users));
  localStorage.setItem(KEYS.dues, JSON.stringify(dues));
  localStorage.setItem(KEYS.debts, JSON.stringify(debts));
  localStorage.setItem(KEYS.payments, JSON.stringify(payments));
  localStorage.setItem(KEYS.announcements, JSON.stringify(announcements));
}

// Initialize
seedData();

// Generic CRUD helpers
function getItem<T>(key: string): T[] {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function setItem<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// Users
export const userStore = {
  getAll: (): User[] => getItem<User>(KEYS.users),
  getById: (id: string): User | undefined => getItem<User>(KEYS.users).find(u => u.id === id),
  getByEmail: (email: string): User | undefined => getItem<User>(KEYS.users).find(u => u.email === email),
  getResidents: (): User[] => getItem<User>(KEYS.users).filter(u => u.role === 'resident'),
  create: (user: User): void => {
    const users = getItem<User>(KEYS.users);
    users.push(user);
    setItem(KEYS.users, users);
  },
  update: (id: string, updates: Partial<User>): void => {
    const users = getItem<User>(KEYS.users).map(u => u.id === id ? { ...u, ...updates } : u);
    setItem(KEYS.users, users);
  },
  delete: (id: string): void => {
    const users = getItem<User>(KEYS.users).filter(u => u.id !== id);
    setItem(KEYS.users, users);
  },
};

// Dues
export const dueStore = {
  getAll: (): Due[] => getItem<Due>(KEYS.dues),
  getById: (id: string): Due | undefined => getItem<Due>(KEYS.dues).find(d => d.id === id),
  getActive: (): Due[] => getItem<Due>(KEYS.dues).filter(d => d.status === 'active'),
  create: (due: Due): void => {
    const dues = getItem<Due>(KEYS.dues);
    dues.push(due);
    setItem(KEYS.dues, dues);
  },
  update: (id: string, updates: Partial<Due>): void => {
    const dues = getItem<Due>(KEYS.dues).map(d => d.id === id ? { ...d, ...updates } : d);
    setItem(KEYS.dues, dues);
  },
  delete: (id: string): void => {
    const dues = getItem<Due>(KEYS.dues).filter(d => d.id !== id);
    setItem(KEYS.dues, dues);
  },
};

// Debts
export const debtStore = {
  getAll: (): ResidentDebt[] => getItem<ResidentDebt>(KEYS.debts),
  getById: (id: string): ResidentDebt | undefined => getItem<ResidentDebt>(KEYS.debts).find(d => d.id === id),
  getByResident: (residentId: string): ResidentDebt[] => getItem<ResidentDebt>(KEYS.debts).filter(d => d.residentId === residentId),
  getByDue: (dueId: string): ResidentDebt[] => getItem<ResidentDebt>(KEYS.debts).filter(d => d.dueId === dueId),
  getUnpaid: (): ResidentDebt[] => getItem<ResidentDebt>(KEYS.debts).filter(d => d.status === 'unpaid'),
  create: (debt: ResidentDebt): void => {
    const debts = getItem<ResidentDebt>(KEYS.debts);
    debts.push(debt);
    setItem(KEYS.debts, debts);
  },
  update: (id: string, updates: Partial<ResidentDebt>): void => {
    const debts = getItem<ResidentDebt>(KEYS.debts).map(d => d.id === id ? { ...d, ...updates } : d);
    setItem(KEYS.debts, debts);
  },
  delete: (id: string): void => {
    const debts = getItem<ResidentDebt>(KEYS.debts).filter(d => d.id !== id);
    setItem(KEYS.debts, debts);
  },
};

// Payments
export const paymentStore = {
  getAll: (): Payment[] => getItem<Payment>(KEYS.payments),
  getById: (id: string): Payment | undefined => getItem<Payment>(KEYS.payments).find(p => p.id === id),
  getByResident: (residentId: string): Payment[] => getItem<Payment>(KEYS.payments).filter(p => p.residentId === residentId),
  create: (payment: Payment): void => {
    const payments = getItem<Payment>(KEYS.payments);
    payments.push(payment);
    setItem(KEYS.payments, payments);
  },
  delete: (id: string): void => {
    const payments = getItem<Payment>(KEYS.payments).filter(p => p.id !== id);
    setItem(KEYS.payments, payments);
  },
};

// Announcements
export const announcementStore = {
  getAll: (): Announcement[] => getItem<Announcement>(KEYS.announcements),
  getById: (id: string): Announcement | undefined => getItem<Announcement>(KEYS.announcements).find(a => a.id === id),
  getPinned: (): Announcement[] => getItem<Announcement>(KEYS.announcements).filter(a => a.isPinned),
  create: (announcement: Announcement): void => {
    const announcements = getItem<Announcement>(KEYS.announcements);
    announcements.push(announcement);
    setItem(KEYS.announcements, announcements);
  },
  update: (id: string, updates: Partial<Announcement>): void => {
    const announcements = getItem<Announcement>(KEYS.announcements).map(a => a.id === id ? { ...a, ...updates } : a);
    setItem(KEYS.announcements, announcements);
  },
  delete: (id: string): void => {
    const announcements = getItem<Announcement>(KEYS.announcements).filter(a => a.id !== id);
    setItem(KEYS.announcements, announcements);
  },
};

// Auth
export const authStore = {
  getUser: (): User | null => {
    const data = localStorage.getItem(KEYS.auth);
    return data ? JSON.parse(data) : null;
  },
  setUser: (user: User | null): void => {
    if (user) {
      localStorage.setItem(KEYS.auth, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.auth);
    }
  },
  login: (email: string, password: string): User | null => {
    const user = userStore.getByEmail(email);
    if (user && user.password === password) {
      authStore.setUser(user);
      return user;
    }
    return null;
  },
  logout: (): void => {
    localStorage.removeItem(KEYS.auth);
  },
};

// Generate IDs
export function generateId(prefix: string): string {
  return `${prefix}${Date.now().toString(36).toUpperCase()}`;
}
