import { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  padding?: 'sm' | 'md'
}

export function Card({ children, className, padding = 'md', ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'bg-surface border border-border',
        padding === 'sm' ? 'rounded-[10px] p-4' : 'rounded-card p-5',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}
