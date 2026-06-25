import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, MapPin, Phone, Filter, Milk, IndianRupee, MoreVertical, Edit, Trash2, Eye, UserPlus } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import Dropdown from '../components/ui/Dropdown';
import PageWrapper from '../components/layout/PageWrapper';
import { useFarmerStore } from '../stores/appStore';
import { cn, getInitials, formatCurrency, formatNumber, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const colors = ['from-blue-500 to-blue-600', 'from-emerald-500 to-emerald-600', 'from-purple-500 to-purple-600', 'from-amber-500 to-amber-600', 'from-pink-500 to-pink-600', 'from-cyan-500 to-cyan-600'];

export default function Farmers() {
  const { searchQuery, setSearchQuery, filterStatus, setFilterStatus, getFilteredFarmers, addFarmer, deleteFarmer } = useFarmerStore();
  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [menuOpen, setMenuOpen] = useState(null);

  const filteredFarmers = getFilteredFarmers();

  const [form, setForm] = useState({
    name: '', phone: '', location: '', cattleCount: '',
  });

  const handleAdd = () => {
    if (!form.name || !form.phone || !form.location) {
      toast.error('Please fill all required fields');
      return;
    }
    addFarmer({
      ...form,
      cattleCount: Number(form.cattleCount) || 0,
      status: 'active',
      joinDate: new Date().toISOString(),
      totalMilkSupplied: 0,
      totalPaid: 0,
      avatar: null,
    });
    toast.success(`${form.name} added successfully!`);
    setForm({ name: '', phone: '', location: '', cattleCount: '' });
    setShowAdd(false);
  };

  const handleDelete = (farmer) => {
    deleteFarmer(farmer.id);
    toast.success(`${farmer.name} removed`);
    setMenuOpen(null);
  };

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Farmers & Suppliers</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{filteredFarmers.length} farmers found</p>
        </div>
        <Button icon={Plus} onClick={() => setShowAdd(true)}>Add Farmer</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <Input
            icon={Search}
            placeholder="Search by name, ID, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Dropdown
          value={filterStatus}
          onChange={setFilterStatus}
          options={[
            { label: 'All Status', value: 'all' },
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
          ]}
          className="w-full sm:w-44"
        />
      </div>

      {/* Farmer Grid */}
      {filteredFarmers.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="No farmers found"
          description="Try adjusting your search or add a new farmer."
          actionLabel="Add Farmer"
          onAction={() => setShowAdd(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredFarmers.map((farmer, i) => (
            <motion.div
              key={farmer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card className="relative group">
                <div className="p-5">
                  {/* Menu */}
                  <div className="absolute top-3 right-3">
                    <button
                      onClick={() => setMenuOpen(menuOpen === farmer.id ? null : farmer.id)}
                      className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer"
                    >
                      <MoreVertical className="w-4 h-4 text-slate-400" />
                    </button>
                    {menuOpen === farmer.id && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute right-0 mt-1 w-36 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-xl overflow-hidden z-10"
                      >
                        <button
                          onClick={() => { setShowDetail(farmer); setMenuOpen(null); }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" /> View
                        </button>
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 cursor-pointer">
                          <Edit className="w-4 h-4" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(farmer)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </motion.div>
                    )}
                  </div>

                  {/* Avatar + Info */}
                  <div className="flex flex-col items-center text-center mb-4">
                    <div className={cn(
                      'w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white text-lg font-bold shadow-lg mb-3',
                      colors[i % colors.length]
                    )}>
                      {getInitials(farmer.name)}
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{farmer.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{farmer.id}</p>
                    <Badge variant={farmer.status === 'active' ? 'success' : 'neutral'} dot className="mt-2">
                      {farmer.status === 'active' ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{farmer.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{farmer.phone}</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                    <div className="text-center p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50">
                      <Milk className="w-3.5 h-3.5 text-blue-500 mx-auto mb-1" />
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">{formatNumber(farmer.totalMilkSupplied)}L</p>
                      <p className="text-[10px] text-slate-400">Supplied</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50">
                      <IndianRupee className="w-3.5 h-3.5 text-emerald-500 mx-auto mb-1" />
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">{formatCurrency(farmer.totalPaid)}</p>
                      <p className="text-[10px] text-slate-400">Total Paid</p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Farmer Modal */}
      <Modal
        isOpen={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add New Farmer"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Add Farmer</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Full Name *" placeholder="Enter farmer's name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Phone Number *" placeholder="+91 XXXXXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Location *" placeholder="Village/City" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <Input label="Number of Cattle" type="number" placeholder="e.g. 5" value={form.cattleCount} onChange={(e) => setForm({ ...form, cattleCount: e.target.value })} />
        </div>
      </Modal>

      {/* Farmer Detail Modal */}
      <Modal
        isOpen={!!showDetail}
        onClose={() => setShowDetail(null)}
        title="Farmer Details"
        size="md"
      >
        {showDetail && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xl font-bold shadow-lg">
                {getInitials(showDetail.name)}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{showDetail.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{showDetail.id} · {showDetail.location}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">Phone</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{showDetail.phone}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">Joined</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{formatDate(showDetail.joinDate)}</p>
              </div>
              <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20">
                <p className="text-xs text-blue-600 dark:text-blue-400">Total Milk</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-300">{formatNumber(showDetail.totalMilkSupplied)}L</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20">
                <p className="text-xs text-emerald-600 dark:text-emerald-400">Total Paid</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{formatCurrency(showDetail.totalPaid)}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  );
}
