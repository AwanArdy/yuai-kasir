import { formatClock } from '../utils/format'
import { Icon } from './Icon'

interface NavLinkProps {
  label: string
  icon: string
  active?: boolean
}

function NavLink({ label, icon, active }: NavLinkProps) {
  return (
    <a
      href="#"
      onClick={(e) => e.preventDefault()}
      className={`h-full flex items-center gap-1 border-b-2 transition-colors ${
        active
          ? 'text-primary border-primary'
          : 'text-on-surface-variant border-transparent hover:text-primary hover:border-outline-variant'
      }`}
    >
      <Icon name={icon} filled={active} />
      <span className="text-sm font-semibold uppercase tracking-wide">{label}</span>
    </a>
  )
}

export function TopNav({ date }: { date: Date }) {
  return (
    <header className="h-[72px] flex-none z-10 border-b border-outline-variant flex justify-between items-center w-full px-4 md:px-8 bg-surface">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-primary-container rounded-lg flex items-center justify-center">
          <Icon name="point_of_sale" className="text-[24px] text-primary" filled />
        </div>
        <h1 className="font-display text-xl font-bold text-primary">Cashy POS</h1>
        <span className="hidden lg:inline-flex items-center gap-1 ml-2 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-xs font-medium">
          <Icon name="store" className="text-[14px]" />
          Outlet Utama · Makassar
        </span>
      </div>

      <nav className="hidden md:flex items-center gap-6 h-full">
        <NavLink label="Home" icon="home" active />
        <NavLink label="Order List" icon="list_alt" />
        <NavLink label="History" icon="history" />
        <NavLink label="Bills" icon="receipt" />
        <NavLink label="Setting" icon="settings" />
      </nav>

      <div className="flex items-center gap-3 pl-4 border-l border-outline-variant">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-on-surface">Jane Doe</p>
          <p className="text-xs text-on-surface-variant">{formatClock(date)}</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center border border-outline-variant">
          <Icon name="person" className="text-[22px] text-on-surface-variant" />
        </div>
      </div>
    </header>
  )
}