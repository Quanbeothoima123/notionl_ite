import React, { ButtonHTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'destructive' | 'ghost';
  loading?: boolean;
}

export function Button({ 
  variant = 'default', 
  loading = false, 
  disabled,
  children,
  className = '',
  ...props 
}: ButtonProps) {
  const baseStyles = 'px-4 py-2 rounded-lg transition-all duration-150 ease-out focus:outline-none focus:ring-2 focus:ring-[var(--workspace-accent)] focus:ring-offset-2';
  
  const variants = {
    default: 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400',
    primary: 'bg-[var(--workspace-accent)] text-white hover:bg-[var(--workspace-accent-hover)] hover:-translate-y-[1px] shadow-sm hover:shadow-md',
    destructive: 'bg-red-500 text-white hover:bg-red-600',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700',
  };
  
  const disabledStyles = 'opacity-50 cursor-not-allowed hover:transform-none';
  
  return (
    <motion.button
      className={`${baseStyles} ${variants[variant]} ${disabled || loading ? disabledStyles : ''} ${className}`}
      disabled={disabled || loading}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          {children}
        </span>
      ) : (
        children
      )}
    </motion.button>
  );
}
