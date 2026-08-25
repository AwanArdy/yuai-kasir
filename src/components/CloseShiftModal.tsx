import { useState } from 'react'
import { ApiError, closeSession } from '../services/api'
import { formatRupiah } from '../utils/format'
import type { ShiftCloseSummary } from '../types'
import { Icon } from './Icon'

export interface ActiveSession {
  employeeId: string
  employeeName: string
  openingCash: number
}

interface CloseShiftModalProps {
  session: ActiveSession
  /** Dipanggil setelah sesi benar-benar ditutup dan ringkasan diselesaikan. */
  onFinish: () => void
}

function SummaryRow({
  label,
  value,
  tone = 'default',
}: {
  label: string
  value: string
  tone?: 'default' | 'positive' | 'negative' | 'strong'
}) {
  const color =
    tone === 'positive'
      ? 'text-semantic-success-text'
      : tone === 'negative'
        ? 'text-error-strong'
        : tone === 'strong'
          ? 'text-on-surface font-bold'
          : 'text-on-surface'
  return (
    <div className="flex justify-between text-sm">
      <span className="text-on-surface-variant">{label}</span>
      <span className={color}>{value}</span>
    </div>
  )
}

export function CloseShiftModal({ session, onFinish }: CloseShiftModalProps) {
  const [pin, setPin] = useState('')
  const [countedStr, setCountedStr] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [summary, setSummary] = useState<ShiftCloseSummary | null>(null)

  const countedCash = countedStr === '' ? undefined : parseInt(countedStr, 10)
  const canSubmit = pin.length >= 4 && !busy && !summary

  const submit = async () => {
    if (!canSubmit) return
    setBusy(true)
    setError(null)
    try {
      const result = await closeSession({
        employeeId: session.employeeId,
        pin,
        ...(countedCash !== undefined ? { countedCash } : {}),
      })
      setSummary(result)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Terjadi kesalahan saat menutup sesi.')
      setPin('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-xl shadow-overlay w-full max-w-md max-h-[92vh] overflow-y-auto hide-scroll">
        <div className="sticky top-0 bg-surface flex items-center justify-between px-5 py-4 border-b border-outline-variant z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-secondary-container flex items-center justify-center">
              <Icon name="logout" className="text-[24px] text-on-secondary-container" filled />
            </div>
            <div>
              <h2 className="text-xl font-bold text-on-surface">Tutup Sesi Kasir</h2>
              <p className="text-xs text-on-surface-variant">Sesi atas nama {session.employeeName}</p>
            </div>
          </div>
          {!summary && (
            <button
              onClick={onFinish}
              disabled={busy}
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-container text-on-surface-variant"
            >
              <Icon name="close" />
            </button>
          )}
        </div>

        {summary ? (
          <div className="p-5 flex flex-col gap-4">
            <div className="rounded-xl bg-semantic-success-bg text-semantic-success-text px-3 py-2.5 flex items-center gap-2 text-sm font-semibold">
              <Icon name="check_circle" className="text-[20px]" filled />
              Sesi ditutup pada {new Date(summary.closedAt).toLocaleTimeString('id-ID')}
            </div>

            <div className="bg-background rounded-xl p-4 border border-outline-variant flex flex-col gap-2">
              <SummaryRow label="Jumlah transaksi lunas" value={`${summary.transactionCount}`} />
              <SummaryRow label="Total penjualan" value={formatRupiah(summary.grossSales)} />
              <div className="border-t border-dashed border-outline-variant my-1" />
              <SummaryRow label="Modal awal" value={formatRupiah(summary.openingCash)} />
              <SummaryRow label="Penjualan tunai" value={formatRupiah(summary.cashSales)} />
              <SummaryRow label="Kas seharusnya" value={formatRupiah(summary.expectedCash)} tone="strong" />
              {summary.countedCash !== null && summary.difference !== null && (
                <>
                  <div className="border-t border-dashed border-outline-variant my-1" />
                  <SummaryRow label="Kas dihitung fisik" value={formatRupiah(summary.countedCash)} />
                  <SummaryRow
                    label="Selisih"
                    value={`${summary.difference > 0 ? '+' : ''}${formatRupiah(summary.difference)}`}
                    tone={
                      summary.difference === 0 ? 'positive' : summary.difference < 0 ? 'negative' : 'default'
                    }
                  />
                </>
              )}
            </div>

            {summary.countedCash === null && (
              <p className="text-xs text-on-surface-variant -mt-1">
                Kas fisik tidak dihitung — isi kolom hitung kas sebelum menutup bila ingin melihat selisih.
              </p>
            )}

            <button
              onClick={onFinish}
              className="w-full h-14 bg-primary text-on-primary rounded-xl text-lg font-bold hover:bg-primary-hover shadow-card active:scale-[0.98] transition-all"
            >
              Selesai
            </button>
          </div>
        ) : (
          <div className="p-5 flex flex-col gap-4">
            <p className="text-sm text-on-surface-variant">
              Masukkan PIN pribadi untuk menutup sesi. Isi jumlah uang fisik di laci (opsional) agar
              selisih kas dihitung otomatis.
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
              <label htmlFor="close-pin" className="text-sm font-semibold text-on-surface">
                PIN Karyawan
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Icon name="lock" className="text-[18px] text-on-surface-variant" />
                </span>
                <input
                  id="close-pin"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  placeholder="••••••"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={6}
                  autoFocus
                  className="w-full pl-10 pr-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-base tracking-[0.4em] placeholder:tracking-normal placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all disabled:opacity-40"
                  disabled={busy}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="counted-cash" className="text-sm font-semibold text-on-surface">
                Hitung Kas Fisik (Rp) · opsional
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm font-semibold">
                  Rp
                </span>
                <input
                  id="counted-cash"
                  value={countedStr}
                  onChange={(e) => setCountedStr(e.target.value.replace(/[^0-9]/g, '').slice(0, 12))}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  placeholder="0"
                  inputMode="numeric"
                  className="w-full pl-10 pr-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all disabled:opacity-40"
                  disabled={busy}
                />
              </div>
              <p className="text-xs text-on-surface-variant">
                Modal awal + penjualan tunai dibandingkan dengan jumlah ini.
              </p>
            </div>

            <button
              onClick={submit}
              disabled={!canSubmit}
              className="w-full h-14 bg-primary text-on-primary rounded-xl text-lg font-bold flex items-center justify-center gap-2 hover:bg-primary-hover shadow-card active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {busy ? (
                <Icon name="progress_activity" className="text-[22px] animate-spin" />
              ) : (
                <Icon name="logout" className="text-[22px]" filled />
              )}
              Tutup Sesi
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
