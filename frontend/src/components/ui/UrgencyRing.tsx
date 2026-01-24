import { motion } from 'framer-motion';

interface UrgencyRingProps {
  score: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const UrgencyRing = ({ score, size = 'md', showLabel = false }: UrgencyRingProps) => {
  // Determine urgency level and color
  const getUrgencyConfig = () => {
    if (score >= 80) {
      return {
        level: 'critical',
        color: 'stroke-urgency-critical',
        bgColor: 'bg-urgency-critical',
        glowColor: 'shadow-[0_0_12px_rgba(255,51,102,0.6)]',
        label: 'Critical',
      };
    }
    if (score >= 60) {
      return {
        level: 'high',
        color: 'stroke-urgency-high',
        bgColor: 'bg-urgency-high',
        glowColor: 'shadow-[0_0_10px_rgba(255,107,53,0.5)]',
        label: 'High',
      };
    }
    if (score >= 40) {
      return {
        level: 'medium',
        color: 'stroke-urgency-medium',
        bgColor: 'bg-urgency-medium',
        glowColor: 'shadow-[0_0_8px_rgba(255,193,7,0.4)]',
        label: 'Medium',
      };
    }
    if (score >= 20) {
      return {
        level: 'low',
        color: 'stroke-urgency-low',
        bgColor: 'bg-urgency-low',
        glowColor: 'shadow-[0_0_6px_rgba(0,212,170,0.3)]',
        label: 'Low',
      };
    }
    return {
      level: 'none',
      color: 'stroke-urgency-none',
      bgColor: 'bg-urgency-none',
      glowColor: '',
      label: 'None',
    };
  };

  const config = getUrgencyConfig();

  // Size configurations
  const sizeConfig = {
    sm: { outer: 28, stroke: 3, textSize: 'text-[8px]' },
    md: { outer: 36, stroke: 3.5, textSize: 'text-[10px]' },
    lg: { outer: 44, stroke: 4, textSize: 'text-xs' },
  };

  const { outer, stroke, textSize } = sizeConfig[size];
  const radius = (outer - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Background ring */}
      <svg
        width={outer}
        height={outer}
        className={`transform -rotate-90 ${config.glowColor}`}
      >
        {/* Track */}
        <circle
          cx={outer / 2}
          cy={outer / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-cyber-border/30"
        />
        {/* Progress */}
        <motion.circle
          cx={outer / 2}
          cy={outer / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={config.color}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ strokeDasharray: circumference }}
        />
      </svg>

      {/* Center score */}
      <div className={`absolute inset-0 flex items-center justify-center ${textSize} font-bold text-cyber-text-primary`}>
        {score}
      </div>

      {/* Label */}
      {showLabel && (
        <span className={`absolute -bottom-4 left-1/2 -translate-x-1/2 text-[9px] font-medium ${config.color.replace('stroke-', 'text-')}`}>
          {config.label}
        </span>
      )}
    </div>
  );
};

export default UrgencyRing;
