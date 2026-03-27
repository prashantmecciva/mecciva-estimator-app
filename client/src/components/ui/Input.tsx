import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = '', ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-sm text-lgray mb-1.5 font-dm">{label}</label>}
      <input
        ref={ref}
        className={`
          w-full px-4 py-3 bg-surface border border-dgray rounded-lg
          text-white font-dm text-sm placeholder-lgray/50
          focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/30
          transition-colors duration-200
          ${error ? 'border-red focus:border-red focus:ring-red/30' : ''}
          ${className}
        `}
        {...props}
      />
      {hint && !error && <p className="text-xs text-lgray mt-1">{hint}</p>}
      {error && <p className="text-xs text-red mt-1">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';
