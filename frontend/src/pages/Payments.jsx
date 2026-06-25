import { useState } from 'react';
import { motion } from 'framer-motion';
import { IndianRupee, Clock, CheckCircle2, Download, FileText, CreditCard, X } from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import Card, { CardBody } from '../components/ui/Card';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import PageWrapper from '../components/layout/PageWrapper';
import { usePaymentStore } from '../stores/appStore';
import { formatCurrency, formatDate, cn } from '../utils/helpers';
import toast from 'react-hot-toast';

const tabs = [
  { key: 'all', label: 'All Payments' },
  { key: 'paid', label: 'Completed' },
  { key: 'pending', label: 'Pending' },
];

export default function Payments() {
  const { activeTab, setActiveTab, getFilteredPayments, getTotals, markAsPaid } = usePaymentStore();
  const [showInvoice, setShowInvoice] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const payments = getFilteredPayments();
  const { totalPaid, totalPending } = getTotals();
  const perPage = 10;
  const paginated = payments.slice((currentPage - 1) * perPage, currentPage * perPage);

  const handleMarkPaid = (id) => {
    markAsPaid(id, 'Bank Transfer', `REF${Math.floor(Math.random() * 999999)}`);
    toast.success('Payment marked as completed!');
  };

  const columns = [
    { key: 'id', label: 'Payment ID' },
    { key: 'farmerName', label: 'Farmer' },
    {
      key: 'amount',
      label: 'Amount',
      render: (v) => <span className="font-semibold">{formatCurrency(v)}</span>,
    },
    { key: 'date', label: 'Date', render: (v) => formatDate(v) },
    {
      key: 'status',
      label: 'Status',
      render: (v) => (
        <Badge variant={v === 'paid' ? 'success' : 'warning'} dot>
          {v === 'paid' ? 'Paid' : 'Pending'}
        </Badge>
      ),
    },
    {
      key: 'method',
      label: 'Method',
      render: (v) => v || <span className="text-slate-400">—</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          {row.status === 'pending' && (
            <Button size="sm" variant="secondary" onClick={() => handleMarkPaid(row.id)}>
              Pay
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setShowInvoice(row)}>
            <FileText className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageWrapper>
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">Payments</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Manage farmer payments and invoices</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <StatCard
          title="Total Paid"
          value={totalPaid}
          change={8.3}
          icon={CheckCircle2}
          color="green"
          isCurrency
          delay={0}
        />
        <StatCard
          title="Total Pending"
          value={totalPending}
          change={-5.2}
          icon={Clock}
          color="amber"
          isCurrency
          delay={1}
        />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 p-1.5 bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-900/80 rounded-2xl w-fit shadow-md">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setCurrentPage(1); }}
            className={cn(
              'px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 cursor-pointer',
              activeTab === tab.key
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/40 scale-105'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800'
            )}
          >
            {tab.label}
            <span className={cn(
              'ml-2 px-2 py-0.5 rounded-lg text-xs font-bold',
              activeTab === tab.key
                ? 'bg-white/30 text-white'
                : 'bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
            )}>
              {tab.key === 'all'
                ? usePaymentStore.getState().payments.length
                : usePaymentStore.getState().payments.filter((p) => p.status === tab.key).length}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={paginated}
        currentPage={currentPage}
        perPage={perPage}
        totalItems={payments.length}
        onPageChange={setCurrentPage}
        emptyMessage="No payments found"
      />

      {/* Invoice Preview Modal */}
      <Modal
        isOpen={!!showInvoice}
        onClose={() => setShowInvoice(null)}
        title="Invoice Preview"
        size="md"
        footer={
          <Button icon={Download} onClick={() => { toast.success('Invoice downloaded!'); setShowInvoice(null); }} className="shadow-lg hover:shadow-xl">
            Download Invoice
          </Button>
        }
      >
        {showInvoice && (
          <div className="space-y-6">
            {/* Invoice Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Pooja's Dairy</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Milk Collection Center</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Invoice #{showInvoice.id}</p>
                <p className="text-sm text-slate-500">{formatDate(showInvoice.date)}</p>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-700" />

            {/* Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Bill To</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{showInvoice.farmerName}</p>
                <p className="text-xs text-slate-500">ID: {showInvoice.farmerId}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Status</p>
                <Badge variant={showInvoice.status === 'paid' ? 'success' : 'warning'} dot>
                  {showInvoice.status === 'paid' ? 'Paid' : 'Pending'}
                </Badge>
              </div>
            </div>

            {/* Amount */}
            <div className="p-6 rounded-xl bg-gradient-to-br from-primary/5 to-secondary/5 dark:from-primary/10 dark:to-secondary/10 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Total Amount</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{formatCurrency(showInvoice.amount)}</p>
              {showInvoice.method && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                  Via {showInvoice.method} · Ref: {showInvoice.reference}
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  );
}
