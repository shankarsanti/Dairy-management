// ============================================================
// Mock Data for Pooja's Dairy Management System
// ============================================================

const farmerNames = [
  'Rajesh Kumar', 'Sunil Patil', 'Manoj Sharma', 'Vikram Singh', 'Anil Yadav',
  'Deepak Joshi', 'Ramesh Gupta', 'Suresh Verma', 'Prakash Reddy', 'Ganesh Naik',
  'Santosh More', 'Vinod Pawar', 'Kiran Deshmukh', 'Amit Kulkarni', 'Sanjay Jadhav',
  'Mahesh Bhosale', 'Nitin Shinde', 'Rahul Gaikwad', 'Sachin Mane', 'Ajay Salunkhe',
];

const locations = [
  'Pune', 'Nashik', 'Kolhapur', 'Satara', 'Sangli',
  'Solapur', 'Ahmednagar', 'Aurangabad', 'Latur', 'Osmanabad',
];

const paymentMethods = ['Bank Transfer', 'UPI', 'Cash', 'Cheque'];

export const farmers = farmerNames.map((name, i) => ({
  id: `F${String(i + 1).padStart(3, '0')}`,
  name,
  phone: `+91 ${9000000000 + Math.floor(Math.random() * 999999999)}`,
  location: locations[i % locations.length],
  joinDate: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString(),
  status: Math.random() > 0.15 ? 'active' : 'inactive',
  totalMilkSupplied: Math.floor(Math.random() * 15000) + 2000,
  totalPaid: Math.floor(Math.random() * 500000) + 50000,
  avatar: null,
  cattleCount: Math.floor(Math.random() * 20) + 2,
}));

// Generate transactions for last 90 days
function generateTransactions() {
  const txns = [];
  const today = new Date();
  let id = 1;

  for (let d = 0; d < 90; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);

    // 5-10 transactions per day
    const count = Math.floor(Math.random() * 6) + 5;
    for (let t = 0; t < count; t++) {
      const farmer = farmers[Math.floor(Math.random() * farmers.length)];
      const quantity = Math.round((Math.random() * 40 + 5) * 10) / 10;
      const fat = Math.round((Math.random() * 3 + 3) * 10) / 10;
      const snf = Math.round((Math.random() * 1.5 + 7.5) * 10) / 10;
      const rate = Math.round((35 + fat * 3) * 100) / 100;
      const amount = Math.round(quantity * rate * 100) / 100;
      const shift = Math.random() > 0.5 ? 'Morning' : 'Evening';

      txns.push({
        id: `TXN${String(id++).padStart(5, '0')}`,
        date: date.toISOString(),
        farmerId: farmer.id,
        farmerName: farmer.name,
        quantity,
        fat,
        snf,
        rate,
        amount,
        shift,
      });
    }
  }
  return txns;
}

export const transactions = generateTransactions();

// Generate payments
function generatePayments() {
  const payments = [];
  let id = 1;
  const today = new Date();

  farmers.forEach(farmer => {
    // 2-4 payments per farmer
    const count = Math.floor(Math.random() * 3) + 2;
    for (let p = 0; p < count; p++) {
      const date = new Date(today);
      date.setDate(date.getDate() - Math.floor(Math.random() * 90));
      const amount = Math.floor(Math.random() * 30000) + 5000;
      const isPaid = Math.random() > 0.3;

      payments.push({
        id: `PAY${String(id++).padStart(5, '0')}`,
        farmerId: farmer.id,
        farmerName: farmer.name,
        amount,
        date: date.toISOString(),
        status: isPaid ? 'paid' : 'pending',
        method: isPaid ? paymentMethods[Math.floor(Math.random() * paymentMethods.length)] : null,
        reference: isPaid ? `REF${Math.floor(Math.random() * 999999)}` : null,
      });
    }
  });
  return payments.sort((a, b) => new Date(b.date) - new Date(a.date));
}

export const payments = generatePayments();

// Dashboard stats
export function getDashboardStats() {
  const totalMilk = transactions.reduce((sum, t) => sum + t.quantity, 0);
  const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);
  const pendingPayments = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
  const activeFarmers = farmers.filter(f => f.status === 'active').length;

  return {
    totalMilk: Math.round(totalMilk),
    totalRevenue: Math.round(totalRevenue),
    pendingPayments: Math.round(pendingPayments),
    activeFarmers,
    milkChange: 12.5,
    revenueChange: 8.3,
    pendingChange: -5.2,
    farmersChange: 3.1,
  };
}

// Chart data generators
export function getDailyMilkData(days = 30) {
  const data = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    const dayTxns = transactions.filter(t =>
      t.date.split('T')[0] === dateStr
    );
    const morning = dayTxns.filter(t => t.shift === 'Morning').reduce((s, t) => s + t.quantity, 0);
    const evening = dayTxns.filter(t => t.shift === 'Evening').reduce((s, t) => s + t.quantity, 0);

    data.push({
      date: date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      morning: Math.round(morning),
      evening: Math.round(evening),
      total: Math.round(morning + evening),
    });
  }
  return data;
}

export function getMonthlyPaymentData() {
  const months = {};
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  payments.forEach(p => {
    const d = new Date(p.date);
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    if (!months[key]) months[key] = { month: key, paid: 0, pending: 0 };
    if (p.status === 'paid') months[key].paid += p.amount;
    else months[key].pending += p.amount;
  });

  return Object.values(months).map(m => ({
    ...m,
    paid: Math.round(m.paid),
    pending: Math.round(m.pending),
  }));
}

export function getCustomerTypeData() {
  const large = farmers.filter(f => f.totalMilkSupplied > 10000).length;
  const medium = farmers.filter(f => f.totalMilkSupplied >= 5000 && f.totalMilkSupplied <= 10000).length;
  const small = farmers.filter(f => f.totalMilkSupplied < 5000).length;

  return [
    { name: 'Large (>10K L)', value: large, fill: '#2563EB' },
    { name: 'Medium (5-10K L)', value: medium, fill: '#10B981' },
    { name: 'Small (<5K L)', value: small, fill: '#F59E0B' },
  ];
}

// Notifications
export const notifications = [
  { id: 1, type: 'payment', title: 'Payment Due', message: 'Payment pending for Rajesh Kumar - ₹15,200', time: '5 min ago', read: false },
  { id: 2, type: 'system', title: 'System Update', message: 'New fat testing standards applied', time: '1 hour ago', read: false },
  { id: 3, type: 'farmer', title: 'New Farmer', message: 'Ganesh Naik has been added to the system', time: '2 hours ago', read: true },
  { id: 4, type: 'payment', title: 'Payment Completed', message: 'Payment of ₹8,500 sent to Sunil Patil', time: '3 hours ago', read: true },
  { id: 5, type: 'alert', title: 'Low Collection', message: 'Milk collection dropped 15% vs last week', time: '5 hours ago', read: false },
  { id: 6, type: 'system', title: 'Backup Complete', message: 'Database backup completed successfully', time: '1 day ago', read: true },
];

// Users
export const users = [
  { id: 1, name: 'Pooja Sharma', email: 'pooja@dairy.com', role: 'admin', status: 'active', lastActive: '2 min ago', avatar: null },
  { id: 2, name: 'Rahul Singh', email: 'rahul@dairy.com', role: 'staff', status: 'active', lastActive: '1 hour ago', avatar: null },
  { id: 3, name: 'Priya Patel', email: 'priya@dairy.com', role: 'staff', status: 'active', lastActive: '3 hours ago', avatar: null },
  { id: 4, name: 'Amit Verma', email: 'amit@dairy.com', role: 'viewer', status: 'inactive', lastActive: '2 days ago', avatar: null },
];

// Recent activity for dashboard
export function getRecentActivity() {
  return transactions.slice(0, 8).map(t => ({
    id: t.id,
    type: 'collection',
    title: `Milk collected from ${t.farmerName}`,
    detail: `${t.quantity}L at ₹${t.rate}/L — ₹${t.amount.toLocaleString('en-IN')}`,
    time: new Date(t.date).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    icon: 'milk',
  }));
}
