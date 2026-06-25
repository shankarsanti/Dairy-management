import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  farmers as mockFarmers,
  transactions as mockTransactions,
  payments as mockPayments,
  notifications as mockNotifications,
  users as mockUsers,
} from '../utils/mockData';

// Theme Store
export const useThemeStore = create(
  persist(
    (set) => ({
      darkMode: false,
      sidebarOpen: true,
      sidebarCollapsed: false,
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    }),
    { name: 'pooja-dairy-theme' }
  )
);

// Farmer Store
export const useFarmerStore = create((set, get) => ({
  farmers: mockFarmers,
  searchQuery: '',
  filterStatus: 'all',
  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterStatus: (s) => set({ filterStatus: s }),
  getFilteredFarmers: () => {
    const { farmers, searchQuery, filterStatus } = get();
    return farmers.filter((f) => {
      const matchSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = filterStatus === 'all' || f.status === filterStatus;
      return matchSearch && matchStatus;
    });
  },
  addFarmer: (farmer) =>
    set((s) => ({
      farmers: [{ ...farmer, id: `F${String(s.farmers.length + 1).padStart(3, '0')}` }, ...s.farmers],
    })),
  updateFarmer: (id, data) =>
    set((s) => ({
      farmers: s.farmers.map((f) => (f.id === id ? { ...f, ...data } : f)),
    })),
  deleteFarmer: (id) =>
    set((s) => ({ farmers: s.farmers.filter((f) => f.id !== id) })),
}));

// Transaction Store
export const useTransactionStore = create((set, get) => ({
  transactions: mockTransactions,
  sortField: 'date',
  sortDirection: 'desc',
  currentPage: 1,
  perPage: 10,
  searchQuery: '',
  dateRange: { start: null, end: null },
  farmerFilter: '',
  setSort: (field) =>
    set((s) => ({
      sortField: field,
      sortDirection: s.sortField === field && s.sortDirection === 'asc' ? 'desc' : 'asc',
    })),
  setPage: (page) => set({ currentPage: page }),
  setPerPage: (pp) => set({ perPage: pp, currentPage: 1 }),
  setSearchQuery: (q) => set({ searchQuery: q, currentPage: 1 }),
  setDateRange: (range) => set({ dateRange: range, currentPage: 1 }),
  setFarmerFilter: (f) => set({ farmerFilter: f, currentPage: 1 }),
  getFilteredTransactions: () => {
    const { transactions, searchQuery, dateRange, farmerFilter, sortField, sortDirection } = get();
    let filtered = [...transactions];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.farmerName.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q)
      );
    }
    if (farmerFilter) {
      filtered = filtered.filter((t) => t.farmerId === farmerFilter);
    }
    if (dateRange.start) {
      filtered = filtered.filter((t) => new Date(t.date) >= new Date(dateRange.start));
    }
    if (dateRange.end) {
      filtered = filtered.filter((t) => new Date(t.date) <= new Date(dateRange.end));
    }

    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (sortField === 'date') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  },
  addTransaction: (txn) =>
    set((s) => ({
      transactions: [
        { ...txn, id: `TXN${String(s.transactions.length + 1).padStart(5, '0')}` },
        ...s.transactions,
      ],
    })),
}));

// Payment Store
export const usePaymentStore = create((set, get) => ({
  payments: mockPayments,
  activeTab: 'all',
  setActiveTab: (tab) => set({ activeTab: tab }),
  getFilteredPayments: () => {
    const { payments, activeTab } = get();
    if (activeTab === 'all') return payments;
    return payments.filter((p) => p.status === activeTab);
  },
  addPayment: (payment) =>
    set((s) => ({
      payments: [
        { ...payment, id: `PAY${String(s.payments.length + 1).padStart(5, '0')}` },
        ...s.payments,
      ],
    })),
  markAsPaid: (id, method, reference) =>
    set((s) => ({
      payments: s.payments.map((p) =>
        p.id === id ? { ...p, status: 'paid', method, reference } : p
      ),
    })),
  getTotals: () => {
    const { payments } = get();
    const totalPaid = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
    const totalPending = payments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0);
    return { totalPaid, totalPending };
  },
}));

// Notification Store
export const useNotificationStore = create((set, get) => ({
  notifications: mockNotifications,
  showPanel: false,
  togglePanel: () => set((s) => ({ showPanel: !s.showPanel })),
  closePanel: () => set({ showPanel: false }),
  markAsRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),
  getUnreadCount: () => get().notifications.filter((n) => !n.read).length,
}));

// User Store
export const useUserStore = create((set) => ({
  users: mockUsers,
  currentUser: mockUsers[0],
  addUser: (user) =>
    set((s) => ({ users: [...s.users, { ...user, id: s.users.length + 1 }] })),
  updateUser: (id, data) =>
    set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...data } : u)) })),
  deleteUser: (id) =>
    set((s) => ({ users: s.users.filter((u) => u.id !== id) })),
}));

// Search Store
export const useSearchStore = create((set) => ({
  isOpen: false,
  query: '',
  open: () => set({ isOpen: true, query: '' }),
  close: () => set({ isOpen: false, query: '' }),
  setQuery: (q) => set({ query: q }),
}));
