import { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type BadgeVariant = 'green' | 'red' | 'yellow' | 'blue' | 'gray' | 'teal'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  children: ReactNode
}

const variants: Record<BadgeVariant, string> = {
  green: 'bg-success-bg text-success',
  red: 'bg-danger-bg text-danger',
  yellow: 'bg-warning-bg text-warning',
  blue: 'bg-info-bg text-info',
  gray: 'bg-[#f1f3f5] text-text-secondary',
  teal: 'bg-success-bg text-[#047857]',
}

export function Badge({ variant = 'gray', className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-[3px] text-[11px] font-medium whitespace-nowrap',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  )
}
