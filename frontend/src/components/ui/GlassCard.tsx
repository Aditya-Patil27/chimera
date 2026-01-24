import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'subtle';
  glow?: 'none' | 'cyan' | 'magenta' | 'violet';
  className?: string;
}

const GlassCard = ({
  children,
  variant = 'default',
  glow = 'none',
  className = '',
  ...motionProps
}: GlassCardProps) => {
  const variantClasses = {
    default: 'glass-card',
    elevated: 'glass-card shadow-2xl',
    subtle: 'glass-card-sm',
  };

  const glowClasses = {
    none: '',
    cyan: 'neon-border',
    magenta: 'neon-border-magenta',
    violet: 'neon-border-violet',
  };

  return (
    <motion.div
      className={`${variantClasses[variant]} ${glowClasses[glow]} ${className}`}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
