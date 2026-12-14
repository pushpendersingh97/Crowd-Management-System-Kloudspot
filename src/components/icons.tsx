import type { SVGProps } from 'react'

const base = (p: SVGProps<SVGSVGElement>) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...p,
})

export const HomeIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h5v-6h4v6h5V10" /></svg>
)
export const EntriesIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 7l10 10M7 7h4M7 7v4" /></svg>
)
export const LogoutIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M12 3v8" /><path d="M6.3 6.8a8 8 0 1 0 11.4 0" /></svg>
)
export const MenuIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M5 7h14M5 12h14M5 17h14" /></svg>
)
export const PinIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base({ ...p, fill: 'currentColor', stroke: 'none' })}><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg>
)
export const ChevronDownIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="m6 9 6 6 6-6" /></svg>
)
export const ChevronLeftIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="m15 6-6 6 6 6" /></svg>
)
export const ChevronRightIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="m9 6 6 6-6 6" /></svg>
)
export const BellIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></svg>
)
export const CalendarIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></svg>
)
export const TrendIcon = ({ up, ...p }: SVGProps<SVGSVGElement> & { up: boolean }) => (
  <svg {...base({ ...p, viewBox: '0 0 20 12', strokeWidth: 1.4 })}>
    {up ? <path d="M1 10 6 5l3.5 3L18 2M13 2h5v5" /> : <path d="M1 2l5 5 3.5-3L18 10M13 10h5V5" />}
  </svg>
)
export const PersonIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base({ ...p, viewBox: '0 0 12 28', fill: 'currentColor', stroke: 'none' })}>
    <circle cx="6" cy="3" r="2.6" />
    <path d="M2.5 7h7A1.5 1.5 0 0 1 11 8.5V16H9.5v11h-2.6v-9H5.1v9H2.5V16H1V8.5A1.5 1.5 0 0 1 2.5 7Z" />
  </svg>
)
export const PersonDressIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base({ ...p, viewBox: '0 0 12 28', fill: 'currentColor', stroke: 'none' })}>
    <circle cx="6" cy="3" r="2.6" />
    <path d="M3.5 7h5l3 11H9v9H6.9v-9H5.1v9H3v-9H.5l3-11Z" />
  </svg>
)
