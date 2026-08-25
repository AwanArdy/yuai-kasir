import { formatClock, formatRupiah } from '../utils/format'
import { Icon } from './Icon'

interface TopNavProps {
  date: Date
  employeeName: string
  openingCash: number
  view: 'pos' | 'orders' | 'history'
  onNavigate: (view: 'pos' | 'orders' | 'history') => void
  /** Tampil hanya saat ada sesi kasir aktif. */
  onCloseShift?: () => void
}

interface NavLinkProps {
  label: string
  icon: string
  active?: boolean
  disabled?: boolean
  onClick?: () => void
}

function NavLink({ label, icon, active, disabled, onClick }: NavLinkProps) {
  if (disabled) {
    return (
      <a
        href="#"
        onClick={(e) => e.preventDefault()}
        aria-disabled
        title="Fitur belum tersedia"
        className="h-full flex items-center gap-1 border-b-2 border-transparent text-on-surface-variant/50 cursor-not-allowed"
      >
        <Icon name={icon} />
        <span className="text-sm font-semibold uppercase tracking-wide">{label}</span>
      </a>
    )
  }
  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault()
        onClick?.()
      }}
      className={`h-full flex items-center gap-1 border-b-2 transition-colors ${
        active
          ? 'text-primary-strong border-primary'
          : 'text-on-surface-variant border-transparent hover:text-primary-strong hover:border-outline-variant'
      }`}
    >
      <Icon name={icon} filled={active} />
      <span className="text-sm font-semibold uppercase tracking-wide">{label}</span>
    </a>
  )
}

export function TopNav({ date, employeeName, openingCash, view, onNavigate, onCloseShift }: TopNavProps) {
  return (
    <header className="h-[72px] flex-none z-10 border-b border-outline-variant flex justify-between items-center w-full px-4 md:px-8 bg-surface">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
          <Icon name="point_of_sale" className="text-[24px] text-on-primary" filled />
        </div>
        <h1 className="font-display text-xl font-bold text-primary-strong">YuaiPOS</h1>
        <span className="hidden lg:inline-flex items-center gap-1 ml-2 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-xs font-medium">
          <Icon name="store" className="text-[14px]" />
          Outlet Utama · Makassar
        </span>
        {openingCash > 0 && (
          <span className="hidden lg:inline-flex items-center gap-1 ml-2 px-3 py-1 rounded-full bg-primary-container text-on-primary-container text-xs font-semibold">
            <Icon name="account_balance_wallet" className="text-[14px]" />
            Modal Awal {formatRupiah(openingCash)}
          </span>
        )}
      </div>

      <nav className="hidden md:flex items-center gap-6 h-full">
        <NavLink label="Home" icon="home" active={view === 'pos'} onClick={() => onNavigate('pos')} />
        <NavLink
          label="Order List"
          icon="list_alt"
          active={view === 'orders'}
          onClick={() => onNavigate('orders')}
        />
        <NavLink
          label="History"
          icon="history"
          active={view === 'history'}
          onClick={() => onNavigate('history')}
        />
        <NavLink label="Setting" icon="settings" disabled />
      </nav>

      <div className="flex items-center gap-3 pl-4 border-l border-outline-variant">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-on-surface">{employeeName || '—'}</p>
          <p className="text-xs text-on-surface-variant">{formatClock(date)}</p>
        </div>
        {onCloseShift && (
          <button
            onClick={onCloseShift}
            title={`Tutup sesi ${employeeName}`}
            className="h-10 px-3 flex items-center gap-1.5 rounded-lg border border-outline-variant text-on-surface-variant text-sm font-semibold hover:bg-error-container hover:text-on-error-container hover:border-transparent transition-colors"
          >
            <Icon name="logout" className="text-[18px]" />
            <span className="hidden lg:inline">Tutup Sesi</span>
          </button>
        )}
        <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center border border-outline-variant">
          <Icon name="person" className="text-[22px] text-on-surface-variant" />
        </div>
      </div>
    </header>
  )
}
