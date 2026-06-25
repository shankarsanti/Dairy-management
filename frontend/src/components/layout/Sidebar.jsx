import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, Receipt, CreditCard, UserCog, Settings,
  ChevronLeft, ChevronRight, Milk, X,
} from 'lucide-react';
import { cn } from '../../utils/helpers';
import { useThemeStore } from '../../stores/appStore';
import { useIsMobile } from '../../hooks/useMediaQuery';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/farmers', label: 'Farmers', icon: Users },
  { path: '/transactions', label: 'Transactions', icon: Receipt },
  { path: '/payments', label: 'Payments', icon: CreditCard },
  { path: '/users', label: 'Users', icon: UserCog },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen, sidebarCollapsed, toggleSidebar } = useThemeStore();
  const isMobile = useIsMobile();
  const location = useLocation();

  const isCollapsed = !isMobile && sidebarCollapsed;

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isMobile && sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: isCollapsed ? 80 : 260,
          x: isMobile ? (sidebarOpen ? 0 : -260) : 0,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={cn(
          'fixed top-0 left-0 h-screen z-50 flex flex-col',
          'bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl',
          'border-r border-slate-200/80 dark:border-slate-700/80',
          'shadow-2xl shadow-slate-200/40 dark:shadow-slate-900/60',
          isMobile ? 'w-[260px]' : ''
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-6 border-b border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-r from-blue-50/50 to-emerald-50/50 dark:from-blue-950/20 dark:to-emerald-950/20">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-emerald-600 flex items-center justify-center shadow-xl shadow-blue-500/30 ring-2 ring-blue-400/20 dark:ring-blue-500/30">
            <Milk className="w-6 h-6 text-white drop-shadow-md" />
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <h1 className="text-lg font-bold bg-gradient-to-r from-blue-700 to-emerald-600 bg-clip-text text-transparent">Pooja's Dairy</h1>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Management System</p>
              </motion.div>
            )}
          </AnimatePresence>

          {isMobile && (
            <button
              onClick={() => setSidebarOpen(false)}
              className="ml-auto p-2 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-slate-500 dark:text-slate-400 cursor-pointer transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-8 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => isMobile && setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3.5 px-4 py-4 rounded-xl text-sm font-semibold transition-all duration-300',
                  'group relative overflow-hidden',
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/40 scale-[1.02]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-gradient-to-r hover:from-slate-100 hover:to-slate-50 dark:hover:from-slate-800 dark:hover:to-slate-800/80 hover:text-slate-900 dark:hover:text-white hover:scale-[1.01] hover:shadow-md'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute left-0 top-0 bottom-0 w-1 rounded-r-full bg-white"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <item.icon className={cn(
                  'w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110',
                  isActive ? 'text-white drop-shadow-md' : 'text-slate-500 dark:text-slate-400'
                )} />
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Tooltip for collapsed */}
                {isCollapsed && (
                  <div className="absolute left-full ml-3 px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                    {item.label}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900 dark:border-r-slate-700"></div>
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse toggle (desktop only) */}
        {!isMobile && (
          <div className="p-3 border-t border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-r from-slate-50/50 to-slate-100/50 dark:from-slate-900/50 dark:to-slate-800/50">
            <button
              onClick={toggleSidebar}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white hover:shadow-md transition-all cursor-pointer"
            >
              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              {!isCollapsed && <span>Collapse</span>}
            </button>
          </div>
        )}
      </motion.aside>
    </>
  );
}

export { navItems };
