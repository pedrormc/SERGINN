import { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface MetricCardProps {
  label: string
  value: ReactNode
  subtitle?: ReactNode
  delta?: { value: string; direction: 'up' | 'down' }
  accentColor?: string
  className?: string
}

export function MetricCard({
  label,
  value,
  subtitle,
  delta,
  accentColor = '#00b37e',
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-surface border border-border rounded-card p-5',
        className,
      )}
    >
      <div
        className="absolute top-0 left-0 right-0 h-[3px]"
        style={{ background: accentColor }}
      />
      <div className="text-[12px] font-medium text-text-muted uppercase tracking-wider mb-2">
        {label}
      </div>
      <div className="text-[26px] font-semibold text-text-primary font-mono tracking-tight leading-tight">
        {value}
      </div>
      {subtitle && <div className="text-[12px] text-text-muted mt-1">{subtitle}</div>}
      {delta && (
        <div
          className={cn(
            'inline-flex items-center gap-[3px] text-[11px] font-medium px-[7px] py-[2px] rounded-full mt-1.5',
            delta.direction === 'up' ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger',
          )}
        >
          <span>{delta.direction === 'up' ? '▲' : '▼'}</span>
          <span>{delta.value}</span>
        </div>
      )}
    </div>
  )
}
