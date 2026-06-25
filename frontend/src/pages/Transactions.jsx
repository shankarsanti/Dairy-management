import { useState } from 'react';
import { Search, Download, Plus, Calendar } from 'lucide-react';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Dropdown from '../components/ui/Dropdown';
import PageWrapper from '../components/layout/PageWrapper';
import { useTransactionStore, useFarmerStore } from '../stores/appStore';
import { formatCurrency, formatDate, exportToCSV } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Transactions() {
  const {
    sortField, sortDirection, currentPage, perPage, searchQuery,
    setSort, setPage, setPerPage, setSearchQuery, setFarmerFilter,
    farmerFilter, getFilteredTransactions, addTransaction,
  } = useTransactionStore();
  const { farmers } = useFarmerStore();
  const [showAdd, setShowAdd] = useState(false);

  const filtered = getFilteredTransactions();
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (v) => formatDate(v) },
    { key: 'farmerName', label: 'Farmer', sortable: true },
    { key: 'shift', label: 'Shift', render: (v) => (
      <Badge variant={v === 'Morning' ? 'info' : 'neutral'}>{v}</Badge>
    )},
    { key: 'quantity', label: 'Qty (L)', sortable: true, render: (v) => <span className="font-semibold">{v}</span> },
    { key: 'fat', label: 'Fat %', sortable: true },
    { key: 'snf', label: 'SNF', sortable: true },
    { key: 'rate', label: 'Rate', sortable: true, render: (v) => `₹${v}` },
    { key: 'amount', label: 'Amount', sortable: true, render: (v) => (
      <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(v)}</span>
    )},
  ];

  const farmerOptions = [
    { label: 'All Farmers', value: '' },
    ...farmers.map((f) => ({ label: `${f.name} (${f.id})`, value: f.id })),
  ];

  const handleExport = () => {
    const exportData = filtered.map((t) => ({
      ID: t.id, Date: formatDate(t.date), Farmer: t.farmerName, Shift: t.shift,
      'Quantity (L)': t.quantity, 'Fat %': t.fat, SNF: t.snf, Rate: t.rate, Amount: t.amount,
    }));
    exportToCSV(exportData, `transactions_${new Date().toISOString().split('T')[0]}`);
    toast.success('Exported successfully!');
  };

  // Summary
  const totalQty = filtered.reduce((s, t) => s + t.quantity, 0);
  const totalAmount = filtered.reduce((s, t) => s + t.amount, 0);

  const [form, setForm] = useState({
    farmerId: '', quantity: '', fat: '', snf: '', shift: 'Morning',
  });

  const handleAdd = () => {
    const farmer = farmers.find((f) => f.id === form.farmerId);
    if (!farmer || !form.quantity) {
      toast.error('Please fill all required fields');
      return;
    }
    const qty = Number(form.quantity);
    const fat = Number(form.fat) || 4.5;
    const snf = Number(form.snf) || 8.0;
    const rate = Math.round((35 + fat * 3) * 100) / 100;
    addTransaction({
      date: new Date().toISOString(),
      farmerId: farmer.id,
      farmerName: farmer.name,
      quantity: qty,
      fat, snf, rate,
      amount: Math.round(qty * rate * 100) / 100,
      shift: form.shift,
    });
    toast.success('Transaction added!');
    setForm({ farmerId: '', quantity: '', fat: '', snf: '', shift: 'Morning' });
    setShowAdd(false);
  };

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-emerald-600 bg-clip-text text-transparent">Transactions</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{filtered.length} records · {totalQty.toLocaleString('en-IN')}L · {formatCurrency(totalAmount)}</p>
        </div>
        <div className="flex gap-2">
          <Button icon={Download} variant="outline" onClick={handleExport} className="shadow-md hover:shadow-lg">
            Export CSV
          </Button>
          <Button icon={Plus} onClick={() => setShowAdd(true)} className="shadow-xl hover:shadow-2xl">
            New Entry
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <Input
            icon={Search}
            placeholder="Search by farmer name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Dropdown
          value={farmerFilter}
          onChange={setFarmerFilter}
          options={farmerOptions}
          className="w-full sm:w-56"
        />
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={paginated}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={setSort}
        currentPage={currentPage}
        perPage={perPage}
        totalItems={filtered.length}
        onPageChange={setPage}
        onPerPageChange={setPerPage}
        emptyMessage="No transactions found"
      />

      {/* Add Transaction Modal */}
      <Modal
        isOpen={showAdd}
        onClose={() => setShowAdd(false)}
        title="New Milk Entry"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Add Entry</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Dropdown
            label="Farmer *"
            value={form.farmerId}
            onChange={(v) => setForm({ ...form, farmerId: v })}
            options={farmers.map((f) => ({ label: f.name, value: f.id }))}
            placeholder="Select farmer..."
          />
          <Input label="Quantity (Litres) *" type="number" placeholder="e.g. 25" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Fat %" type="number" placeholder="e.g. 4.5" value={form.fat} onChange={(e) => setForm({ ...form, fat: e.target.value })} />
            <Input label="SNF" type="number" placeholder="e.g. 8.0" value={form.snf} onChange={(e) => setForm({ ...form, snf: e.target.value })} />
          </div>
          <Dropdown
            label="Shift"
            value={form.shift}
            onChange={(v) => setForm({ ...form, shift: v })}
            options={[
              { label: 'Morning', value: 'Morning' },
              { label: 'Evening', value: 'Evening' },
            ]}
          />
        </div>
      </Modal>
    </PageWrapper>
  );
}
