import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Shield, ShieldCheck, Eye, MoreVertical, Edit, Trash2, Mail, Clock } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Dropdown from '../components/ui/Dropdown';
import PageWrapper from '../components/layout/PageWrapper';
import { useUserStore } from '../stores/appStore';
import { cn, getInitials } from '../utils/helpers';
import toast from 'react-hot-toast';

const roleConfig = {
  admin: { label: 'Admin', variant: 'error', icon: ShieldCheck, color: 'from-red-500 to-rose-600' },
  staff: { label: 'Staff', variant: 'info', icon: Shield, color: 'from-blue-500 to-indigo-600' },
  viewer: { label: 'Viewer', variant: 'neutral', icon: Eye, color: 'from-slate-500 to-slate-600' },
};

const permissions = [
  { key: 'dashboard', label: 'View Dashboard' },
  { key: 'farmers_view', label: 'View Farmers' },
  { key: 'farmers_edit', label: 'Add/Edit Farmers' },
  { key: 'transactions_view', label: 'View Transactions' },
  { key: 'transactions_edit', label: 'Add Transactions' },
  { key: 'payments_view', label: 'View Payments' },
  { key: 'payments_edit', label: 'Process Payments' },
  { key: 'users_manage', label: 'Manage Users' },
  { key: 'settings', label: 'System Settings' },
];

const rolePermissions = {
  admin: permissions.map((p) => p.key),
  staff: ['dashboard', 'farmers_view', 'farmers_edit', 'transactions_view', 'transactions_edit', 'payments_view'],
  viewer: ['dashboard', 'farmers_view', 'transactions_view', 'payments_view'],
};

export default function UsersPage() {
  const { users, addUser, deleteUser } = useUserStore();
  const [showAdd, setShowAdd] = useState(false);
  const [showPerms, setShowPerms] = useState(null);
  const [menuOpen, setMenuOpen] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'staff' });

  const handleAdd = () => {
    if (!form.name || !form.email) {
      toast.error('Please fill all fields');
      return;
    }
    addUser({ ...form, status: 'active', lastActive: 'Just now', avatar: null });
    toast.success(`${form.name} added as ${form.role}!`);
    setForm({ name: '', email: '', role: 'staff' });
    setShowAdd(false);
  };

  const handleDelete = (user) => {
    if (user.role === 'admin') {
      toast.error('Cannot delete admin user');
      return;
    }
    deleteUser(user.id);
    toast.success(`${user.name} removed`);
    setMenuOpen(null);
  };

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">User Management</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage roles and permissions</p>
        </div>
        <Button icon={UserPlus} onClick={() => setShowAdd(true)} className="shadow-xl hover:shadow-2xl">
          Add User
        </Button>
      </div>

      {/* Role Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {Object.entries(roleConfig).map(([key, config], i) => {
          const count = users.filter((u) => u.role === key).length;
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-4 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
            >
              <div className={cn('w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white shadow-xl', config.color)}>
                <config.icon className="w-7 h-7" />
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{count}</p>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{config.label}s</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* User Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {users.map((user, i) => {
          const config = roleConfig[user.role];
          return (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="relative group">
                <div className="p-5">
                  {/* Menu */}
                  <div className="absolute top-3 right-3">
                    <button
                      onClick={() => setMenuOpen(menuOpen === user.id ? null : user.id)}
                      className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer"
                    >
                      <MoreVertical className="w-4 h-4 text-slate-400" />
                    </button>
                    {menuOpen === user.id && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute right-0 mt-1 w-40 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-xl overflow-hidden z-10"
                      >
                        <button
                          onClick={() => { setShowPerms(user); setMenuOpen(null); }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 cursor-pointer"
                        >
                          <Shield className="w-4 h-4" /> Permissions
                        </button>
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 cursor-pointer">
                          <Edit className="w-4 h-4" /> Edit
                        </button>
                        {user.role !== 'admin' && (
                          <button
                            onClick={() => handleDelete(user)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" /> Remove
                          </button>
                        )}
                      </motion.div>
                    )}
                  </div>

                  {/* Avatar + Info */}
                  <div className="flex flex-col items-center text-center">
                    <div className={cn(
                      'w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white text-lg font-bold shadow-lg mb-3',
                      config.color
                    )}>
                      {getInitials(user.name)}
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{user.name}</h4>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <Mail className="w-3 h-3" />
                      <span>{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Badge variant={config.variant}>{config.label}</Badge>
                      <Badge variant={user.status === 'active' ? 'success' : 'neutral'} dot>
                        {user.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-400 mt-2">
                      <Clock className="w-3 h-3" />
                      <span>Active {user.lastActive}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Add User Modal */}
      <Modal
        isOpen={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add New User"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Add User</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Full Name" placeholder="Enter name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" placeholder="email@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Dropdown
            label="Role"
            value={form.role}
            onChange={(v) => setForm({ ...form, role: v })}
            options={[
              { label: 'Admin', value: 'admin' },
              { label: 'Staff', value: 'staff' },
              { label: 'Viewer', value: 'viewer' },
            ]}
          />
        </div>
      </Modal>

      {/* Permissions Modal */}
      <Modal
        isOpen={!!showPerms}
        onClose={() => setShowPerms(null)}
        title={showPerms ? `Permissions — ${showPerms.name}` : ''}
        size="md"
      >
        {showPerms && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <Badge variant={roleConfig[showPerms.role].variant}>{roleConfig[showPerms.role].label}</Badge>
              <span className="text-sm text-slate-500 dark:text-slate-400">role permissions</span>
            </div>
            {permissions.map((perm) => {
              const hasAccess = rolePermissions[showPerms.role]?.includes(perm.key);
              return (
                <div
                  key={perm.key}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-xl transition-colors',
                    hasAccess ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-slate-50 dark:bg-slate-700/50'
                  )}
                >
                  <span className="text-sm text-slate-700 dark:text-slate-300">{perm.label}</span>
                  <div className={cn(
                    'w-10 h-6 rounded-full flex items-center transition-colors',
                    hasAccess ? 'bg-emerald-500 justify-end' : 'bg-slate-300 dark:bg-slate-600 justify-start'
                  )}>
                    <div className="w-5 h-5 rounded-full bg-white shadow-md mx-0.5" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </PageWrapper>
  );
}
