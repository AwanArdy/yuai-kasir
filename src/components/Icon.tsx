interface IconProps {
  name: string
  className?: string
  filled?: boolean
}

export function Icon({ name, className = 'text-[18px]', filled }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined select-none leading-none ${filled ? 'material-symbols-fill' : ''} ${className}`}
    >
      {name}
    </span>
  )
}