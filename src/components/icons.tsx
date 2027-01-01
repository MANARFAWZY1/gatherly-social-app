interface IconProps {
  className?: string
  filled?: boolean
}

export function HeartIcon({ className = 'h-5 w-5', filled = false }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 20.25s-7.5-4.35-7.5-9.3A4.2 4.2 0 0 1 12 8.1a4.2 4.2 0 0 1 7.5 2.85c0 4.95-7.5 9.3-7.5 9.3Z"
      />
    </svg>
  )
}

export function CommentIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.25 12a7.5 7.5 0 0 1-7.5 7.5H8.25L4.5 21v-4.05A7.5 7.5 0 0 1 12.75 4.5 7.5 7.5 0 0 1 20.25 12Z"
      />
    </svg>
  )
}

export function EditIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m16.5 4.5 3 3L8.25 18.75 4.5 19.5l.75-3.75L16.5 4.5Z" />
    </svg>
  )
}

export function TrashIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 7.5h15M9 7.5V5.25h6V7.5M6.75 7.5l.75 11.25h9l.75-11.25M10.5 11.25v4.5M13.5 11.25v4.5" />
    </svg>
  )
}

export function ImageIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.75" y="5.25" width="16.5" height="13.5" rx="2.25" />
      <circle cx="9" cy="10.5" r="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 17.25 4.5-4.5 3 3 2.25-2.25 5.25 5.25" />
    </svg>
  )
}

export function CloseIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function ArrowLeftIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 5.25 4.5 12l6 6.75M4.5 12h15" />
    </svg>
  )
}

export function LockIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="5.25" y="10.5" width="13.5" height="9" rx="2.25" />
      <path strokeLinecap="round" d="M8.25 10.5V8.25a3.75 3.75 0 0 1 7.5 0v2.25" />
    </svg>
  )
}

export function SparkIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75 13.6 9l5.25 1.6-5.25 1.6L12 17.5l-1.6-5.3L5.15 10.6 10.4 9 12 3.75Z" />
    </svg>
  )
}
