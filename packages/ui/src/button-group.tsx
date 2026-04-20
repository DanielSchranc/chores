import * as React from 'react'
import { cn } from './cn'

interface ButtonGroupOption<T extends string> {
  value: T
  label: string
}

interface ButtonGroupProps<T extends string> {
  options: ButtonGroupOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
  'aria-label'?: string
}

export function ButtonGroup<T extends string>({
  options,
  value,
  onChange,
  className,
  'aria-label': ariaLabel = 'Button group',
}: ButtonGroupProps<T>) {
  return (
    <div role="group" aria-label={ariaLabel} className={cn('flex', className)}>
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            'px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:z-10',
            index === 0 && 'rounded-l-md',
            index === options.length - 1 && 'rounded-r-md',
            index > 0 && '-ml-px',
            value === option.value
              ? 'bg-blue-600 text-white border-blue-600 dark:border-blue-600'
              : 'bg-white text-gray-600 hover:bg-gray-100 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-700',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
