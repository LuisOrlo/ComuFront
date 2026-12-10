import { useRef } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { CreditCardIcon, GraduationCapIcon, BookOpen01Icon, Calendar01Icon, Clock01Icon } from "@hugeicons/core-free-icons"
import { COLORS } from "@/lib/constants"
import type { CursoAbierto } from "@/services/cursos.service"
import type { Taller, HorarioTaller } from "@/services/taller.service"

interface PagoFormProps {
  metodoPago: string
  montoDeclarado?: string
  fechaPago?: string
  showFechaPago?: boolean
  hideAmount?: boolean
  hideMetodoPago?: boolean
  comprobanteFile: File | null
  comprobantePreview: string | null
  paymentErrors: Record<string, string>
  paymentTouched: Record<string, boolean>
  esTaller: boolean
  tallerSel: Taller | undefined
  curso: CursoAbierto | undefined
  loadingSubmit: boolean
  canSubmit: boolean
  metodosPago: Array<{ key: string; label: string }>
  onMetodoPagoChange: (key: string) => void
  onMontoDeclaradoChange?: (val: string) => void
  onFechaPagoChange?: (val: string) => void
  onComprobanteChange: (file: File | null) => void
  onQuitarComprobante: () => void
  onSubmit: () => void
  onBack: () => void
}

const FULL_DAY_NAMES: Record<number, string> = {
  1: "Lunes", 2: "Martes", 3: "Miércoles", 4: "Jueves",
  5: "Viernes", 6: "Sábado", 7: "Domingo",
}

function formatDateRange(start: string | null, end: string | null): string {
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }
  const s = start ? new Date(start).toLocaleDateString("es-ES", opts) : null
  const e = end ? new Date(end).toLocaleDateString("es-ES", opts) : null
  if (!s) return "—"
  if (!e || s === e) return s
  return `${s} → ${e}`
}

function descHorarioTaller(horarios: HorarioTaller[] | undefined): string {
  if (!horarios || horarios.length === 0) return ""
  const groups = new Map<string, string[]>()
  for (const h of horarios) {
    const key = `${h.hora_inicio?.substring(0, 5)}-${h.hora_fin?.substring(0, 5)}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(FULL_DAY_NAMES[h.dia_semana] || `Día ${h.dia_semana}`)
  }
  return Array.from(groups.entries())
    .map(([key, days]) => { const [hs, he] = key.split("-"); return `${days.join(", ")} | ${hs} - ${he}` })
    .join("  ·  ")
}

function descHorarioCurso(horario: CursoAbierto["horario"]): string {
  if (!horario) return ""
  const days: string[] = []
  if (horario.dia_semana && horario.dia_semana.length > 0)
    days.push(...horario.dia_semana.map(d => FULL_DAY_NAMES[d] || `Día ${d}`))
  else if (horario.dias_semana && horario.dias_semana.length > 0)
    days.push(...horario.dias_semana.map(d => FULL_DAY_NAMES[d.dia_semana] || `Día ${d.dia_semana}`))
  const t = [horario.hora_inicio?.substring(0, 5), horario.hora_fin?.substring(0, 5)].filter(Boolean).join(" - ")
  return [days.join(", "), t].filter(Boolean).join(" | ")
}

export function PagoForm({
  metodoPago,
  montoDeclarado,
  fechaPago,
  showFechaPago = true,
  hideAmount = false,
  hideMetodoPago = false,
  comprobanteFile,
  comprobantePreview,
  paymentErrors,
  paymentTouched,
  esTaller,
  tallerSel,
  curso,
  loadingSubmit,
  canSubmit,
  metodosPago,
  onMetodoPagoChange,
  onMontoDeclaradoChange,
  onFechaPagoChange,
  onComprobanteChange,
  onQuitarComprobante,
  onSubmit,
  onBack,
}: PagoFormProps) {
  const comprobanteInputRef = useRef<HTMLInputElement>(null)
  const isPdfComprobante = Boolean(
    comprobanteFile &&
    (comprobanteFile.type === "application/pdf" || comprobanteFile.name.toLowerCase().endsWith(".pdf"))
  )

  return (
    <div className="rounded-xl border p-4 sm:p-6 space-y-6" style={{ borderColor: COLORS.BORDER_SUBTLE }}>
      <h2 className="text-sm font-semibold flex items-center gap-2">
        <HugeiconsIcon icon={CreditCardIcon} size={16} style={{ color: COLORS.ACCENT }} />
        {hideMetodoPago ? "Comprobante de Pago" : "Método de Pago"}
      </h2>
      <p className="text-sm" style={{ color: COLORS.TEXT_MUTED }}>
        {hideMetodoPago
          ? "Sube el comprobante con el pago realizado o acordado (imagen o PDF)."
          : "Selecciona tu método de pago y sube el comprobante con el pago pagado o acordado."}
      </p>
      <div className="space-y-6">
        {!hideMetodoPago && (
          <div>
            <label className="block text-xs font-medium mb-1.5">Método de pago</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {metodosPago.map(m => (
                <button key={m.key} onClick={() => onMetodoPagoChange(m.key)}
                  className="px-3 py-2.5 rounded-lg text-xs font-medium border transition-all hover-orange"
                  style={{ borderColor: metodoPago === m.key ? COLORS.ACCENT : COLORS.BORDER_SUBTLE, backgroundColor: metodoPago === m.key ? `color-mix(in srgb, ${COLORS.ACCENT} 8%, transparent)` : "white", color: metodoPago === m.key ? COLORS.ACCENT : "" }}>
                  {m.label}
                </button>
              ))}
            </div>
            {paymentTouched.metodoPago && paymentErrors.metodoPago && <p className="text-[11px] mt-1 text-red-500">{paymentErrors.metodoPago}</p>}
          </div>
        )}

        {(!hideAmount || showFechaPago) && (
          <div className={`grid grid-cols-1 ${showFechaPago && !hideAmount ? "sm:grid-cols-2" : ""} gap-4`}>
            {!hideAmount && <div>
              <label className="block text-xs font-medium mb-1.5">Monto abonado / pagado ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={montoDeclarado ?? ""}
                onChange={e => onMontoDeclaradoChange?.(e.target.value)}
                placeholder={esTaller ? (tallerSel?.precio ? `Total: $${tallerSel.precio}` : "0.00") : (curso?.precio_base ? `Total: $${curso.precio_base}` : "0.00")}
                className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-1 transition-all bg-white"
                style={{ borderColor: COLORS.BORDER_SUBTLE }}
              />
              <p className="text-[10px] text-gray-500 mt-1">Declara el valor real abonado o depositado.</p>
              {paymentTouched.monto && paymentErrors.monto && <p className="text-[11px] mt-1 text-red-500">{paymentErrors.monto}</p>}
            </div>}
            {showFechaPago && <div>
              <label className="block text-xs font-medium mb-1.5">Fecha del pago</label>
              <input
                type="date"
                value={fechaPago ?? ""}
                onChange={e => onFechaPagoChange?.(e.target.value)}
                className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-1 transition-all bg-white"
                style={{ borderColor: COLORS.BORDER_SUBTLE }}
              />
            </div>}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium mb-1.5">Comprobante (Imagen o PDF)</label>
          <p className="text-[11px] text-gray-500 mb-2">
            Asegúrese de que el archivo sea una imagen (JPG, JPEG, PNG, WEBP) o un documento PDF y no supere los <strong>20 MB</strong> de tamaño.
          </p>
          <input
            ref={comprobanteInputRef}
            type="file"
            accept="image/*,application/pdf,.pdf"
            className="hidden"
            onChange={e => {
              const file = e.target.files?.[0]
              if (file) onComprobanteChange(file)
            }}
          />
          <div
            onClick={() => !(comprobantePreview || comprobanteFile) && comprobanteInputRef.current?.click()}
            className="relative rounded-lg border-2 border-dashed p-4 sm:p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50"
            style={{ borderColor: paymentErrors.comprobante ? "#ef4444" : COLORS.BORDER_SUBTLE }}
          >
            {comprobanteFile && isPdfComprobante ? (
              <div className="flex flex-col items-center justify-center py-2 px-4 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mb-2 shadow-xs">
                  <span className="font-extrabold text-sm tracking-wide">PDF</span>
                </div>
                <p className="text-xs font-bold text-slate-800 max-w-xs truncate" title={comprobanteFile.name}>
                  {comprobanteFile.name}
                </p>
                <span className="text-[11px] text-slate-500 font-mono mt-0.5">
                  {(comprobanteFile.size / 1024).toFixed(0)} KB
                </span>
                {comprobantePreview && (
                  <div className="flex items-center gap-2 mt-3">
                    <a
                      href={comprobantePreview}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>Ver documento</span>
                      <span className="text-[10px]">↗</span>
                    </a>
                  </div>
                )}
              </div>
            ) : comprobantePreview ? (
              <img src={comprobantePreview} className="max-h-64 rounded" alt="Comprobante" />
            ) : (
              <div className="text-xs text-gray-400">
                {comprobanteFile ? comprobanteFile.name : "Subir comprobante (Imagen o PDF)"}
              </div>
            )}
          </div>
          {(comprobantePreview || comprobanteFile) && (
            <div className="flex items-center justify-between mt-1.5">
              <button
                type="button"
                onClick={() => {
                  if (comprobanteInputRef.current) comprobanteInputRef.current.value = ""
                  onQuitarComprobante()
                }}
                className="text-[11px] font-medium hover:underline cursor-pointer"
                style={{ color: "#ef4444" }}
              >
                Quitar comprobante
              </button>
              <button
                type="button"
                onClick={() => comprobanteInputRef.current?.click()}
                className="text-[11px] font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Cambiar archivo
              </button>
            </div>
          )}
          {paymentTouched.comprobante && paymentErrors.comprobante && <p className="text-[11px] mt-1 text-red-500">{paymentErrors.comprobante}</p>}
        </div>
      </div>
      <div className="p-4 rounded-xl border space-y-3" style={{ borderColor: COLORS.BORDER_SUBTLE }}>
        <h3 className="text-xs font-semibold uppercase tracking-wide flex items-center gap-1.5" style={{ color: COLORS.TEXT_MUTED }}>
          <HugeiconsIcon icon={esTaller ? BookOpen01Icon : GraduationCapIcon} size={14} style={{ color: COLORS.ACCENT }} />
          Detalle del {esTaller ? "Taller" : "Curso"}
        </h3>

        <div className="flex items-start gap-2.5">
          <div className="size-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: esTaller ? "oklch(0.92 0.05 80)" : "oklch(0.92 0.08 220)" }}>
            <HugeiconsIcon icon={esTaller ? BookOpen01Icon : GraduationCapIcon} size={16}
              style={{ color: esTaller ? "oklch(0.55 0.12 70)" : "oklch(0.45 0.12 220)" }} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold leading-snug" style={{ color: COLORS.CHARCOAL }}>
              {esTaller ? tallerSel?.nombre : (curso?.nombre_instancia || curso?.catalogo?.nombre)}
            </p>
            {!esTaller && curso?.catalogo?.nombre && (
              <p className="text-[11px] font-medium mt-0.5" style={{ color: COLORS.TEXT_MUTED }}>
                {curso.catalogo.nombre}
              </p>
            )}
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                style={{ backgroundColor: esTaller ? "oklch(0.92 0.05 80)" : "oklch(0.92 0.08 220)", color: esTaller ? "oklch(0.55 0.12 70)" : "oklch(0.45 0.12 220)" }}>
                {esTaller ? "Taller" : "Curso"}
              </span>
              <span className="text-[11px]" style={{ color: COLORS.TEXT_MUTED }}>
                {(esTaller ? (tallerSel?.modalidad || "") : (curso?.modalidad || "")).toUpperCase()}
                {esTaller
                  ? (tallerSel?.ciudad ? ` · ${tallerSel.ciudad.nombre}` : "")
                  : (curso?.modalidad === "presencial" && curso?.ciudad ? ` · ${curso.ciudad.nombre}` : "")
                }
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 text-xs pt-1">
          <div className="flex items-center gap-2">
            <div className="size-6 rounded-md flex items-center justify-center shrink-0"
              style={{ backgroundColor: "oklch(0.92 0.05 80)" }}>
              <HugeiconsIcon icon={Calendar01Icon} size={13} style={{ color: COLORS.ACCENT }} />
            </div>
            <div>
              <p className="text-[10px] font-medium" style={{ color: COLORS.TEXT_MUTED }}>Fecha</p>
              <p className="text-xs font-semibold" style={{ color: COLORS.CHARCOAL }}>
                {esTaller
                  ? formatDateRange(tallerSel?.fecha ?? null, tallerSel?.fecha_fin ?? null)
                  : formatDateRange(curso?.fecha_inicio ?? null, curso?.fecha_fin ?? null)
                }
              </p>
            </div>
          </div>

          {(() => {
            const horarioStr = esTaller
              ? descHorarioTaller(tallerSel?.horarios)
              : descHorarioCurso(curso?.horario)
            if (!horarioStr) return null
            return (
              <div className="flex items-start gap-2">
                <div className="size-6 rounded-md flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "oklch(0.92 0.08 220)" }}>
                  <HugeiconsIcon icon={Clock01Icon} size={13} style={{ color: "oklch(0.45 0.12 220)" }} />
                </div>
                <div>
                  <p className="text-[10px] font-medium" style={{ color: COLORS.TEXT_MUTED }}>Horario</p>
                  <p className="text-xs font-semibold whitespace-pre-line" style={{ color: COLORS.CHARCOAL }}>{horarioStr}</p>
                </div>
              </div>
            )
          })()}
        </div>
      </div>
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={onBack}
          disabled={loadingSubmit}
          className="px-5 py-2.5 rounded-lg text-xs font-semibold border disabled:opacity-50 cursor-pointer"
        >
          Anterior
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit || loadingSubmit}
          className="px-8 py-2.5 rounded-lg text-xs font-semibold text-white disabled:opacity-50 cursor-pointer inline-flex items-center gap-2 transition-all active:scale-[0.98]"
          style={{ backgroundColor: COLORS.ACCENT }}
        >
          {loadingSubmit && (
            <span className="size-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
          )}
          <span>{loadingSubmit ? "Enviando..." : "Confirmar Matrícula"}</span>
        </button>
      </div>

      {loadingSubmit && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 animate-in fade-in duration-200"
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white border p-7 text-center shadow-2xl space-y-5 animate-in zoom-in-95 duration-200"
            style={{ borderColor: COLORS.BORDER_SUBTLE }}
          >
            <div className="relative mx-auto size-20 flex items-center justify-center">
              <div
                className="absolute inset-0 rounded-full opacity-20 animate-ping"
                style={{ backgroundColor: COLORS.ACCENT }}
              />
              <div
                className="absolute inset-0 rounded-full border-4 border-slate-100 animate-spin"
                style={{ borderTopColor: COLORS.ACCENT, borderRightColor: COLORS.ACCENT }}
              />
              <div
                className="size-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `color-mix(in srgb, ${COLORS.ACCENT} 12%, transparent)` }}
              >
                <HugeiconsIcon
                  icon={esTaller ? BookOpen01Icon : GraduationCapIcon}
                  size={24}
                  style={{ color: COLORS.ACCENT }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold" style={{ color: COLORS.CHARCOAL }}>
                Registrando tu matrícula...
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: COLORS.TEXT_MUTED }}>
                Estamos enviando tus datos y comprobante de pago. Por favor, espera un momento y no cierres esta pantalla.
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5 pt-1">
              <span
                className="size-2 rounded-full animate-bounce"
                style={{ backgroundColor: COLORS.ACCENT, animationDelay: "0ms" }}
              />
              <span
                className="size-2 rounded-full animate-bounce"
                style={{ backgroundColor: COLORS.ACCENT, animationDelay: "150ms" }}
              />
              <span
                className="size-2 rounded-full animate-bounce"
                style={{ backgroundColor: COLORS.ACCENT, animationDelay: "300ms" }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
