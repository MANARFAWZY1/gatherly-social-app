import { initialsOf } from '../lib/format'

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl'

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
}

interface AvatarProps {
  name?: string
  src?: string
  size?: AvatarSize
  className?: string
}

export function Avatar({ name, src, size = 'md', className = '' }: AvatarProps) {
  const base = `shrink-0 overflow-hidden rounded-full ring-1 ring-slate-200 ${SIZE_CLASSES[size]} ${className}`

  if (src) {
    return <img src={src} alt={name ? `${name}'s avatar` : 'Avatar'} className={`${base} object-cover`} loading="lazy" />
  }

  return (
    <div className={`${base} grid place-items-center bg-brand-100 font-semibold text-brand-700`} aria-hidden="true">
      {initialsOf(name)}
    </div>
  )
}
