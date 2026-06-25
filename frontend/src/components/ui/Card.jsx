import { motion } from 'framer-motion';
import { cn } from '../../utils/helpers';

export default function Card({ children, className = '', hover = true, glass = false, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={hover ? { y: -2, boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)' } : {}}
      className={cn(
        'rounded-2xl transition-all duration-300',
        glass
          ? 'backdrop-blur-xl bg-white/70 dark:bg-slate-800/70 border border-white/20 dark:border-slate-700/50'
          : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700',
        'shadow-md',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={cn('px-6 py-4 border-b border-slate-100 dark:border-slate-700', className)}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={cn('p-6', className)}>{children}</div>;
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={cn('px-6 py-4 border-t border-slate-100 dark:border-slate-700', className)}>
      {children}
    </div>
  );
}
