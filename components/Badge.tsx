import React from 'react';
import { Priority } from '../types';
import { Flame, Sun, Snowflake } from 'lucide-react';

interface BadgeProps {
  priority: Priority;
  showIcon?: boolean;
  className?: string;
  score?: number;
}

const Badge: React.FC<BadgeProps> = ({ priority, showIcon = true, className = "", score }) => {
  const getStyle = () => {
    switch (priority) {
      case Priority.HOT:
        return 'bg-red-50 text-red-700 ring-red-600/10 border-red-100';
      case Priority.WARM:
        return 'bg-amber-50 text-amber-700 ring-amber-600/20 border-amber-100';
      case Priority.COLD:
        return 'bg-slate-100 text-slate-600 ring-slate-500/10 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  const getIcon = () => {
    switch (priority) {
      case Priority.HOT: return <Flame className="w-3.5 h-3.5 fill-current" />;
      case Priority.WARM: return <Sun className="w-3.5 h-3.5" />;
      case Priority.COLD: return <Snowflake className="w-3.5 h-3.5" />;
    }
  };

  const getLabel = () => {
    switch (priority) {
      case Priority.HOT: return 'Quente';
      case Priority.WARM: return 'Morno';
      case Priority.COLD: return 'Frio';
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium border ring-1 ring-inset ${getStyle()} ${className}`}>
      {showIcon && getIcon()}
      <span className="uppercase tracking-wide font-bold">{getLabel()} {score ? `(${score}%)` : ''}</span>
    </span>
  );
};

export default Badge;