import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Milk, IndianRupee, Clock, Users, Plus, CreditCard, UserPlus, ArrowRight, Droplets } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import StatCard from '../components/ui/StatCard';
import Card, { CardHeader, CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { SkeletonCard, SkeletonChart } from '../components/ui/Loader';
import PageWrapper from '../components/layout/PageWrapper';
import { getDashboardStats, getDailyMilkData, getMonthlyPaymentData, getCustomerTypeData, getRecentActivity } from '../utils/mockData';
import { formatCurrency, formatNumber } from '../utils/helpers';
import { useThemeStore } from '../stores/appStore';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl px-4 py-3">
      <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: p.color }} />
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString('en-IN') : p.value}
        </p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const { darkMode } = useThemeStore();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const stats = getDashboardStats();
  const milkData = getDailyMilkData(30);
  const paymentData = getMonthlyPaymentData();
  const customerData = getCustomerTypeData();
  const recentActivity = getRecentActivity();

  const gridColor = darkMode ? '#334155' : '#e2e8f0';
  const textColor = darkMode ? '#94a3b8' : '#64748b';

  if (loading) {
    return (
      <PageWrapper>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart />
          <SkeletonChart />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Milk Collected"
          value={stats.totalMilk}
          change={stats.milkChange}
          icon={Milk}
          color="blue"
          delay={0}
        />
        <StatCard
          title="Total Revenue"
          value={stats.totalRevenue}
          change={stats.revenueChange}
          icon={IndianRupee}
          color="green"
          isCurrency
          delay={1}
        />
        <StatCard
          title="Pending Payments"
          value={stats.pendingPayments}
          change={stats.pendingChange}
          icon={Clock}
          color="amber"
          isCurrency
          delay={2}
        />
        <StatCard
          title="Active Farmers"
          value={stats.activeFarmers}
          change={stats.farmersChange}
          icon={Users}
          color="purple"
          delay={3}
        />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Button icon={Plus} variant="primary" size="md" className="shadow-xl hover:shadow-2xl">
          New Milk Entry
        </Button>
        <Button icon={CreditCard} variant="secondary" size="md" className="shadow-xl hover:shadow-2xl">
          Record Payment
        </Button>
        <Button icon={UserPlus} variant="outline" size="md" className="border-2">
          Add Farmer
        </Button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Daily Milk Collection */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Daily Milk Collection</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Last 30 days trend</p>
              </div>
              <Badge variant="info">Live</Badge>
            </div>
          </CardHeader>
          <CardBody className="pt-2">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={milkData}>
                <defs>
                  <linearGradient id="morningGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="eveningGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: textColor }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11, fill: textColor }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="morning" name="Morning" stroke="#2563EB" fill="url(#morningGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="evening" name="Evening" stroke="#10B981" fill="url(#eveningGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Payment Distribution */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Payment Distribution</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Monthly paid vs pending</p>
              </div>
            </div>
          </CardHeader>
          <CardBody className="pt-2">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={paymentData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: textColor }} />
                <YAxis tick={{ fontSize: 11, fill: textColor }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="paid" name="Paid" fill="#10B981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Types Pie Chart */}
        <Card>
          <CardHeader>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Customer Types</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">By milk supply volume</p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={customerData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {customerData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Recent Activity</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Latest collections and updates</p>
              </div>
              <Button variant="ghost" size="sm" iconRight={ArrowRight}>View All</Button>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {recentActivity.slice(0, 6).map((activity, i) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 px-6 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <Droplets className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{activity.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{activity.detail}</p>
                  </div>
                  <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">{activity.time}</span>
                </motion.div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </PageWrapper>
  );
}
