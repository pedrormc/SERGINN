import { cn } from '@/utils/cn'

export type StatusDotColor = 'green' | 'yellow' | 'red' | 'blue' | 'gray'

const colors: Record<StatusDotColor, string> = {
  green: 'bg-success',
  yellow: 'bg-warning',
  red: 'bg-danger',
  blue: 'bg-info',
  gray: 'bg-text-muted',
}

interface StatusDotProps {
  color: StatusDotColor
  pulse?: boolean
  className?: string
}

export function StatusDot({ color, pulse = false, className }: StatusDotProps) {
  return (
    <span
      className={cn('inline-block w-2 h-2 rounded-full', colors[color], pulse && 'animate-pulse', className)}
    />
  )
}
