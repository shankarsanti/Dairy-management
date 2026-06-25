import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Sliders, Palette, Save, Camera, Sun, Moon, Monitor } from 'lucide-react';
import Card, { CardBody } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import PageWrapper from '../components/layout/PageWrapper';
import { useThemeStore, useUserStore } from '../stores/appStore';
import { cn, getInitials } from '../utils/helpers';
import toast from 'react-hot-toast';

const settingsTabs = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'security', label: 'Security', icon: Lock },
  { key: 'system', label: 'System', icon: Sliders },
  { key: 'appearance', label: 'Appearance', icon: Palette },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const { darkMode, toggleDarkMode } = useThemeStore();
  const { currentUser } = useUserStore();

  const [profile, setProfile] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: '+91 9876543210',
    address: 'Pune, Maharashtra',
  });

  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  const [system, setSystem] = useState({
    dairyName: "Pooja's Dairy",
    defaultRate: '42',
    fiscalYear: '2024-25',
    currency: 'INR',
  });

  const handleSaveProfile = () => {
    toast.success('Profile updated successfully!');
  };

  const handleChangePassword = () => {
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      toast.error('Please fill all fields');
      return;
    }
    if (passwords.new !== passwords.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    toast.success('Password changed successfully!');
    setPasswords({ current: '', new: '', confirm: '' });
  };

  const handleSaveSystem = () => {
    toast.success('System settings saved!');
  };

  return (
    <PageWrapper>
      <div className="mb-6">
        <h3 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-900 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent">Settings</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Manage your account and system preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:w-56 flex-shrink-0">
          <Card hover={false} className="shadow-lg border-slate-200 dark:border-slate-700">
            <div className="p-2">
              {settingsTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 cursor-pointer mb-1',
                    activeTab === tab.key
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/40'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:scale-[1.02]'
                  )}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Profile */}
            {activeTab === 'profile' && (
              <Card hover={false}>
                <CardBody>
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Profile Information</h4>

                  {/* Avatar */}
                  <div className="flex items-center gap-4 mb-8">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                        {getInitials(profile.name)}
                      </div>
                      <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center shadow-md hover:bg-slate-50 dark:hover:bg-slate-600 cursor-pointer">
                        <Camera className="w-4 h-4 text-slate-500" />
                      </button>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{profile.name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{currentUser?.role}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <Input label="Full Name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                    <Input label="Email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                    <Input label="Phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                    <Input label="Address" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
                  </div>

                  <Button icon={Save} onClick={handleSaveProfile} className="shadow-lg hover:shadow-xl">
                    Save Changes
                  </Button>
                </CardBody>
              </Card>
            )}

            {/* Security */}
            {activeTab === 'security' && (
              <Card hover={false}>
                <CardBody>
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Change Password</h4>
                  <div className="max-w-md space-y-4 mb-6">
                    <Input
                      label="Current Password"
                      type="password"
                      placeholder="Enter current password"
                      value={passwords.current}
                      onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    />
                    <Input
                      label="New Password"
                      type="password"
                      placeholder="Enter new password"
                      value={passwords.new}
                      onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                    />
                    <Input
                      label="Confirm New Password"
                      type="password"
                      placeholder="Confirm new password"
                      value={passwords.confirm}
                      onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                    />
                  </div>
                  <Button icon={Lock} onClick={handleChangePassword} className="shadow-lg hover:shadow-xl">
                    Update Password
                  </Button>
                </CardBody>
              </Card>
            )}

            {/* System */}
            {activeTab === 'system' && (
              <Card hover={false}>
                <CardBody>
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">System Configuration</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <Input label="Dairy Name" value={system.dairyName} onChange={(e) => setSystem({ ...system, dairyName: e.target.value })} />
                    <Input label="Default Rate (₹/L)" type="number" value={system.defaultRate} onChange={(e) => setSystem({ ...system, defaultRate: e.target.value })} />
                    <Input label="Fiscal Year" value={system.fiscalYear} onChange={(e) => setSystem({ ...system, fiscalYear: e.target.value })} />
                    <Input label="Currency" value={system.currency} onChange={(e) => setSystem({ ...system, currency: e.target.value })} />
                  </div>
                  <Button icon={Save} onClick={handleSaveSystem} className="shadow-lg hover:shadow-xl">
                    Save Configuration
                  </Button>
                </CardBody>
              </Card>
            )}

            {/* Appearance */}
            {activeTab === 'appearance' && (
              <Card hover={false}>
                <CardBody>
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Appearance</h4>

                  {/* Theme Toggle */}
                  <div className="mb-8">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Theme</p>
                    <div className="flex gap-3">
                      {[
                        { key: 'light', icon: Sun, label: 'Light' },
                        { key: 'dark', icon: Moon, label: 'Dark' },
                      ].map((theme) => (
                        <button
                          key={theme.key}
                          onClick={() => {
                            if ((theme.key === 'dark') !== darkMode) toggleDarkMode();
                          }}
                          className={cn(
                            'flex items-center gap-3 px-6 py-4 rounded-2xl border-2 transition-all duration-300 cursor-pointer shadow-md hover:shadow-xl',
                            (theme.key === 'dark' ? darkMode : !darkMode)
                              ? 'border-blue-600 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 text-blue-700 dark:text-blue-400 scale-105'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 hover:scale-102'
                          )}
                        >
                          <theme.icon className="w-6 h-6" />
                          <span className="text-sm font-semibold">{theme.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Accent Colors */}
                  <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Accent Color</p>
                    <div className="flex gap-4">
                      {[
                        { name: 'Blue', color: '#3B82F6' },
                        { name: 'Green', color: '#10B981' },
                        { name: 'Purple', color: '#8B5CF6' },
                        { name: 'Amber', color: '#F59E0B' },
                        { name: 'Pink', color: '#EC4899' },
                      ].map((c) => (
                        <button
                          key={c.name}
                          className="group flex flex-col items-center gap-2 cursor-pointer"
                          onClick={() => toast.success(`${c.name} theme applied!`)}
                        >
                          <div
                            className={cn(
                              'w-12 h-12 rounded-2xl shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl',
                              c.color === '#3B82F6' && 'ring-4 ring-offset-2 ring-blue-500/50 dark:ring-offset-slate-800 scale-110'
                            )}
                            style={{ background: `linear-gradient(135deg, ${c.color} 0%, ${c.color}dd 100%)` }}
                          />
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </CardBody>
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  );
}
