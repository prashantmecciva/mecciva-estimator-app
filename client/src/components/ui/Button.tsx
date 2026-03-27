import { ButtonHTMLAttributes, forwardRef } from 'react';
import { motion } from 'framer-motion';

type Variant = 'primary' | 'secondary' | 'amber' | 'danger' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
}

const variantStyles: Record<Variant, string> = {
  primary: 'bg-teal text-navy font-bold hover:bg-teal/90',
  secondary: 'bg-transparent border-2 border-teal text-teal hover:bg-teal/10',
  amber: 'bg-transparent border-2 border-amber text-amber hover:bg-amber/10',
  danger: 'bg-transparent border-2 border-red text-red hover:bg-red/10',
  ghost: 'bg-transparent text-lgray hover:bg-surface',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', fullWidth, className = '', children, disabled, ...props }, ref) => (
    <motion.button
      ref={ref as any}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`
        px-6 py-3 rounded-btn text-sm font-dm transition-all duration-200
        ${variantStyles[variant]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      disabled={disabled}
      {...(props as any)}
    >
      {children}
    </motion.button>
  )
);
Button.displayName = 'Button';
