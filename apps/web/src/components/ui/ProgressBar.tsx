import { cn } from '@/utils/cn'

interface ProgressBarProps {
  value: number
  max?: number
  color?: string
  className?: string
  showLabel?: boolean
}

export function ProgressBar({
  value,
  max = 100,
  color = '#00b37e',
  className,
  showLabel = false,
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className={cn('w-full flex items-center gap-2', className)}>
      <div className="flex-1 h-2 bg-[#eef1f4] rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      {showLabel && (
        <span className="text-[11px] font-medium text-text-secondary font-mono">
          {Math.round(pct)}%
        </span>
      )}
    </div>
  )
}
