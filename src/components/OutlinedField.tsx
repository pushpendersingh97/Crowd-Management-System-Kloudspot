import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  trailing?: ReactNode
  invalid?: boolean
}

/** Outlined input with a notched floating label (as in the design). */
export function OutlinedField({ label, trailing, invalid, required, className = '', ...rest }: Props) {
  const id = useId()
  return (
    <div className={`relative ${className}`}>
      <input
        id={id}
        required={required}
        aria-invalid={invalid || undefined}
        className={`peer h-14 w-full rounded-md border bg-white px-4 pt-1 text-[15px] text-slate-900 outline-none transition
          ${invalid ? 'border-red-500' : 'border-slate-300 hover:border-slate-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500'}
          ${trailing ? 'pr-12' : ''}`}
        {...rest}
      />
      <label
        htmlFor={id}
        className={`absolute -top-2.5 left-3 bg-white px-1 text-sm ${invalid ? 'text-red-600' : 'text-slate-500 peer-focus:text-brand-600'}`}
      >
        {label}
        {required && ' *'}
      </label>
      {trailing && <div className="absolute inset-y-0 right-3 flex items-center">{trailing}</div>}
    </div>
  )
}
