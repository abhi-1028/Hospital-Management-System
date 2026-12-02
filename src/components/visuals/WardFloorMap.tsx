import { motion } from 'framer-motion'
import { BedDouble, Wrench, HeartPulse, CheckCircle2 } from 'lucide-react'
import type { Bed, Ward } from '../../types/hospital'

interface WardFloorMapProps {
  wards: Ward[]
  beds: Bed[]
  onToggleMaintenance?: (bed: Bed) => void
}

export function WardFloorMap({ wards, beds, onToggleMaintenance }: WardFloorMapProps) {
  return (
    <div className="space-y-4">
      {wards.map((ward) => {
        const wardBeds = beds.filter((b) => b.ward_id === ward.id)
        const occ = wardBeds.filter((b) => b.status === 'Occupied').length
        const pct = wardBeds.length ? Math.round((occ / wardBeds.length) * 100) : 0

        return (
          <div key={ward.id} className="rounded-2xl glass-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-slate-900 dark:text-white">{ward.name}</h4>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-300 font-medium">
                    {ward.category} · {ward.floor} Floor
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{ward.description}</p>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Occupancy: <strong className="text-slate-900 dark:text-white">{occ}/{wardBeds.length}</strong> ({pct}%)
                </div>
                <div className="w-32 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-1 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      pct >= 85 ? 'bg-rose-500' : pct >= 50 ? 'bg-amber-500' : 'bg-teal-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {wardBeds.map((bed) => {
                const isOccupied = bed.status === 'Occupied'
                const isMaint = bed.status === 'Maintenance'
                const style = isOccupied
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                  : isMaint
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-200'
                    : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'

                return (
                  <motion.div
                    key={bed.id}
                    whileHover={{ y: -2 }}
                    className={`relative rounded-xl border p-2.5 transition-all ${style}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5" />
                        {bed.bed_number}
                      </span>
                      {isOccupied && (
                        <HeartPulse className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                      )}
                      {isMaint && <Wrench className="w-3.5 h-3.5 text-amber-500" />}
                      {!isOccupied && !isMaint && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    </div>

                    <div className="mt-1.5 text-[11px] font-medium truncate">
                      {isOccupied ? bed.patient_name || 'Occupied' : bed.status}
                    </div>
                    {bed.adm_code && (
                      <div className="text-[10px] font-mono opacity-75">{bed.adm_code}</div>
                    )}

                    {onToggleMaintenance && !isOccupied && (
                      <button
                        type="button"
                        onClick={() => onToggleMaintenance(bed)}
                        className="mt-2 w-full text-[10px] font-semibold py-1 rounded-lg bg-white/70 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900 transition"
                      >
                        {isMaint ? 'Mark Available' : 'Set Maintenance'}
                      </button>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
