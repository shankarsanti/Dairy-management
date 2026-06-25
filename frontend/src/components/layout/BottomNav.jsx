import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Receipt, CreditCard, Settings } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { motion } from 'framer-motion';

const items = [
  { path: '/', label: 'Home', icon: LayoutDashboard },
  { path: '/farmers', label: 'Farmers', icon: Users },
  { path: '/transactions', label: 'Records', icon: Receipt },
  { path: '/payments', label: 'Pay', icon: CreditCard },
  { path: '/settings', label: 'More', icon: Settings },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200/50 dark:border-slate-700/50 safe-bottom">
      <div className="flex items-center justify-around px-2 py-1">
        {items.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className="flex flex-col items-center py-2 px-3 min-w-[60px] relative"
            >
              {isActive && (
                <motion.div
                  layoutId="bottomNavActive"
                  className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 rounded-b-full bg-primary"
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                />
              )}
              <item.icon className={cn(
                'w-5 h-5 mb-0.5 transition-colors',
                isActive ? 'text-primary' : 'text-slate-400 dark:text-slate-500'
              )} />
              <span className={cn(
                'text-xs font-medium transition-colors',
                isActive ? 'text-primary' : 'text-slate-400 dark:text-slate-500'
              )}>
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
