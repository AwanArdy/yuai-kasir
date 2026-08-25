import { useEffect, useState } from 'react'
import { ApiError, fetchEmployees, openSession } from '../services/api'
import { formatClock } from '../utils/format'
import type { Employee } from '../types'
import { Icon } from './Icon'

export interface OpenSessionData {
  employeeId: string
  employeeName: string
  openingCash: number
}

interface OpenShiftModalProps {
  onOpen: (session: OpenSessionData) => void
}

export function OpenShiftModal({ onOpen }: OpenShiftModalProps) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [employeeId, setEmployeeId] = useState('')
  const [pin, setPin] = useState('')
  const [cashStr, setCashStr] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const cash = parseInt(cashStr || '0', 10)
  const canOpen = employeeId !== '' && pin.length >= 4 && !busy

  useEffect(() => {
    let alive = true
    fetchEmployees().then((emps) => {
      if (!alive) return
      setEmployees(emps)
      setEmployeeId((prev) => prev || emps[0]?.id || '')
    })
    return () => {
      alive = false
    }
  }, [])

  const submit = async () => {
    if (!canOpen) return
    setBusy(true)
    setError(null)
    try {
      const result = await openSession({ employeeId, pin, openingCash: cash })
      onOpen({
        employeeId: result.employeeId,
        employeeName: result.employeeName,
        openingCash: cash,
      })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Terjadi kesalahan saat membuka sesi.')
      setPin('')
      setBusy(false)
    }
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
            Pilih nama karyawan lalu masukkan PIN pribadi Anda untuk memulai sesi kasir hari ini.
          </p>

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-semantic-danger-bg text-semantic-danger-text px-3 py-2.5 text-sm">
              <Icon name="error" className="text-[18px] flex-none" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold">{error}</p>
                <p className="text-xs mt-0.5">Periksa kembali PIN Anda.</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="w-6 h-6 flex-none flex items-center justify-center rounded-md hover:bg-black/5 text-semantic-danger-text"
                title="Tutup"
              >
                <Icon name="close" className="text-[16px]" />
              </button>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="employee" className="text-sm font-semibold text-on-surface">
              Nama Karyawan
            </label>
            <select
              id="employee"
              value={employeeId}
              onChange={(e) => {
                setEmployeeId(e.target.value)
                setPin('')
                setError(null)
              }}
              autoFocus
              className="w-full px-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all disabled:opacity-40"
              disabled={employees.length === 0 || busy}
            >
              {employees.length === 0 && <option value="">Memuat…</option>}
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} — {emp.role}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="employee-pin" className="text-sm font-semibold text-on-surface">
              PIN Karyawan
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Icon name="lock" className="text-[18px] text-on-surface-variant" />
              </span>
              <input
                id="employee-pin"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                placeholder="••••••"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                className="w-full pl-10 pr-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-base tracking-[0.4em] placeholder:tracking-normal placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all disabled:opacity-40"
                disabled={busy}
              />
            </div>
            <p className="text-xs text-on-surface-variant">PIN pribadi 4–6 digit, berbeda tiap karyawan.</p>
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
                className="w-full pl-10 pr-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all disabled:opacity-40"
                disabled={busy}
              />
            </div>
          </div>

          <button
            onClick={submit}
            disabled={!canOpen}
            className="w-full h-14 bg-primary text-on-primary rounded-xl text-lg font-bold flex items-center justify-center gap-2 hover:bg-primary-hover shadow-card active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {busy ? (
              <Icon name="progress_activity" className="text-[22px] animate-spin" />
            ) : (
              <Icon name="login" className="text-[22px]" />
            )}
            Buka Sesi
          </button>
        </div>
      </div>
    </div>
  )
}
