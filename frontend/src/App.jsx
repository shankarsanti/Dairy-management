import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';

import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import BottomNav from './components/layout/BottomNav';
import GlobalSearch from './components/layout/GlobalSearch';

import Dashboard from './pages/Dashboard';
import Farmers from './pages/Farmers';
import Transactions from './pages/Transactions';
import Payments from './pages/Payments';
import UsersPage from './pages/Users';
import Settings from './pages/Settings';

import { useThemeStore } from './stores/appStore';
import { useIsMobile } from './hooks/useMediaQuery';

function AppLayout() {
  const { darkMode, sidebarCollapsed } = useThemeStore();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const sidebarWidth = isMobile ? 0 : sidebarCollapsed ? 80 : 260;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar />
      <GlobalSearch />

      <div
        className="transition-all duration-300"
        style={{ marginLeft: sidebarWidth }}
      >
        <Header />
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/farmers" element={<Farmers />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </AnimatePresence>
      </div>

      {isMobile && <BottomNav />}

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: darkMode ? '#1e293b' : '#ffffff',
            color: darkMode ? '#f1f5f9' : '#0f172a',
            border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
            borderRadius: '16px',
            padding: '12px 16px',
            fontSize: '14px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
          },
          success: {
            iconTheme: { primary: '#10B981', secondary: '#ffffff' },
          },
          error: {
            iconTheme: { primary: '#EF4444', secondary: '#ffffff' },
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
