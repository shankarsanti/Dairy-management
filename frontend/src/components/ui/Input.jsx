import { cn } from '../../utils/helpers';

export default function Input({
  label,
  type = 'text',
  error,
  icon: Icon,
  className = '',
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        )}
        {type === 'textarea' ? (
          <textarea
            className={cn(
              'w-full rounded-xl border border-slate-200 dark:border-slate-600',
              'bg-white dark:bg-slate-700 text-slate-900 dark:text-white',
              'px-4 py-2.5 text-sm placeholder:text-slate-400',
              'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary',
              'transition-all duration-200',
              error && 'border-red-400 focus:ring-red-400/30 focus:border-red-400',
              Icon && 'pl-10',
              className
            )}
            rows={4}
            {...props}
          />
        ) : (
          <input
            type={type}
            className={cn(
              'w-full rounded-xl border border-slate-200 dark:border-slate-600',
              'bg-white dark:bg-slate-700 text-slate-900 dark:text-white',
              'px-4 py-2.5 text-sm placeholder:text-slate-400',
              'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary',
              'transition-all duration-200',
              error && 'border-red-400 focus:ring-red-400/30 focus:border-red-400',
              Icon && 'pl-10',
              className
            )}
            {...props}
          />
        )}
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
