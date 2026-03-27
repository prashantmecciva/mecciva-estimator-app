import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', hover, onClick }: CardProps) {
  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, borderColor: '#00D4FF' } : undefined}
      onClick={onClick}
      className={`bg-card rounded-xl border border-dgray/50 ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}
