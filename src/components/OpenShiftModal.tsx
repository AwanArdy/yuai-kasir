import { useState } from 'react'
import { formatClock } from '../utils/format'
import { Icon } from './Icon'

interface OpenShiftModalProps {
  onOpen: (employeeName: string, openingCash: number) => void
}

export function OpenShiftModal({ onOpen }: OpenShiftModalProps) {
  const [name, setName] = useState('')
  const [cashStr, setCashStr] = useState('')
  const cash = parseInt(cashStr || '0', 10)
  const canOpen = name.trim().length > 0

  const submit = () => {
    if (!canOpen) return
    onOpen(name.trim(), cash)
  }

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-xl shadow-overlay w-full max-w-md overflow-y-auto hide-scroll">
        <div className="sticky top-0 bg-surface flex items-center justify-between px-5 py-4 border-b border-outline-variant z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center">
              <Icon name="storefront" className="text-[24px] text-on-primary" filled />
            </div>
            <div>
              <h2 className="text-xl font-bold text-on-surface">Buka Sesi Kasir</h2>
              <p className="text-xs text-on-surface-variant">{formatClock(new Date())} WITA</p>
            </div>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <p className="text-sm text-on-surface-variant">
            Masukkan nama karyawan dan jumlah modal awal untuk memulai sesi kasir hari ini.
          </p>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="employee" className="text-sm font-semibold text-on-surface">
              Nama Karyawan
            </label>
            <input
              id="employee"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              autoFocus
              placeholder="cth. Jane Doe"
              className="w-full px-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              type="text"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="opening-cash" className="text-sm font-semibold text-on-surface">
              Modal Awal (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm font-semibold">
                Rp
              </span>
              <input
                id="opening-cash"
                value={cashStr}
                onChange={(e) => setCashStr(e.target.value.replace(/[^0-9]/g, ''))}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                placeholder="0"
                inputMode="numeric"
                className="w-full pl-10 pr-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
            </div>
          </div>

          <button
            onClick={submit}
            disabled={!canOpen}
            className="w-full h-14 bg-primary text-on-primary rounded-xl text-lg font-bold flex items-center justify-center gap-2 hover:bg-primary-hover shadow-card active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <Icon name="login" className="text-[22px]" />
            Buka Sesi
          </button>
        </div>
      </div>
    </div>
  )
}