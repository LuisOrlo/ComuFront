import { Link } from "react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon, UserIcon, Link03Icon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import { CiudadBadge } from "./CiudadBadge"
import { ModalidadBadge } from "@/pages/estudiantes/components/Badges"
import type { Curso } from "@/services/cursos.service"

export type { Curso }

const MESES_ABR = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

function parseLocalDate(fechaStr?: string | null): Date | null {
  if (!fechaStr) return null
  const clean = fechaStr.split("T")[0]
  const parts = clean.split("-").map(Number)
  if (parts.length < 3 || isNaN(parts[0]) || isNaN(parts[1]) || isNaN(parts[2])) return null
  return new Date(parts[0], parts[1] - 1, parts[2])
}

function formatFechaCorta(fechaStr?: string | null): string {
  const date = parseLocalDate(fechaStr)
  if (!date) return fechaStr ? fechaStr.split("T")[0] : ""
  const mesNombre = MESES_ABR[date.getMonth()] || ""
  const anioActual = new Date().getFullYear()
  return date.getFullYear() === anioActual
    ? `${date.getDate()} ${mesNombre}`
    : `${date.getDate()} ${mesNombre} ${date.getFullYear()}`
}

function getFechaContextual(curso: Curso): { texto: string; proximidad?: string } {
  if (!curso.fechaInicio) return { texto: "" }
  const inicioCorta = formatFechaCorta(curso.fechaInicio)
  const finCorta = curso.fechaFin ? formatFechaCorta(curso.fechaFin) : ""

  if (curso.estado === "en_progreso") {
    return {
      texto: finCorta ? `Inició ${inicioCorta} · Fin ${finCorta}` : `Inició ${inicioCorta}`,
    }
  }

  if (curso.estado === "completado") {
    return {
      texto: finCorta ? `${inicioCorta} — ${finCorta}` : `Finalizó ${inicioCorta}`,
    }
  }

  // Por iniciar: calcular proximidad si faltan <= 7 días
  const inicioDate = parseLocalDate(curso.fechaInicio)
  let proximidad: string | undefined
  if (inicioDate) {
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    const diffDias = Math.round((inicioDate.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
    if (diffDias === 0) proximidad = "Hoy"
    else if (diffDias === 1) proximidad = "Mañana"
    else if (diffDias > 1 && diffDias <= 7) proximidad = `En ${diffDias} días`
  }

  return {
    texto: `Inicia ${inicioCorta}`,
    proximidad,
  }
}

export function CourseTable({
  cursos,
  onView,
}: {
  cursos: Curso[]
  onView?: (id: string) => void
}) {
  const handleCopyLink = (cursoId: string) => {
    const url = `${window.location.origin}/matricula/curso/${cursoId}`
    navigator.clipboard.writeText(url)
    toast.success("Enlace de matrícula copiado al portapapeles")
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-slate-200">
              <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                Curso
              </th>
              <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                Modalidad / Sede
              </th>
              <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                Docente
              </th>
              <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                Progreso
              </th>
              <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                Aforo y Cupos
              </th>
              <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cursos.map((c) => {
              const pct = Math.round(((c.estudiantes || 0) / (c.capacidad || 1)) * 100)
              const modPct = Math.min(
                100,
                Math.round(((c.moduloActual || 0) / (c.totalModulos || 1)) * 100)
              )
              const fechaInfo = getFechaContextual(c)
              const esEnCurso = c.estado === "en_progreso"
              const esFinalizado = c.estado === "completado"

              return (
                <tr
                  key={c.id}
                  onClick={() => onView?.(c.id)}
                  className={`group transition-colors cursor-pointer ${
                    esEnCurso
                      ? "bg-amber-50/20 hover:bg-amber-50/50"
                      : esFinalizado
                        ? "opacity-75 hover:opacity-100 hover:bg-slate-50/80"
                        : "hover:bg-slate-50/80"
                  }`}
                >
                  {/* Nombre del curso */}
                  <td className="py-4 px-4 min-w-[220px] max-w-[300px]">
                    <div className="flex items-start gap-2.5">
                      <div
                        className="w-1.5 h-9 rounded-full shrink-0 mt-0.5"
                        style={{
                          backgroundColor: c.colorCatalogo || "#fd761a",
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/cursos/${c.id}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (onView && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                              e.preventDefault()
                              onView(c.id)
                            }
                          }}
                          className="text-[13px] font-bold text-slate-900 group-hover:text-[#fd761a] transition-colors block leading-snug whitespace-normal break-words cursor-pointer"
                        >
                          {c.nombre}
                        </Link>
                        {fechaInfo.texto && (
                          <div className="flex items-center flex-wrap gap-1.5 mt-1">
                            <span
                              className="text-[11px] font-medium text-slate-500"
                              title={c.fechaFin ? `Período: ${c.fechaInicio} al ${c.fechaFin}` : `Inicio: ${c.fechaInicio}`}
                            >
                              {fechaInfo.texto}
                            </span>
                            {fechaInfo.proximidad && (
                              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200/80">
                                {fechaInfo.proximidad}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Modalidad y Ciudad (Sin aula) */}
                  <td className="py-4 px-4">
                    <div className="flex flex-col items-start gap-1.5">
                      <ModalidadBadge modalidad={c.modalidad} />
                      {c.ciudad && <CiudadBadge ciudad={c.ciudad} />}
                    </div>
                  </td>

                  {/* Instructor */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                        {c.instructor && c.instructor !== "Sin asignar" && c.instructor !== "Por designar" ? (
                          c.instructor.slice(0, 2).toUpperCase()
                        ) : (
                          <HugeiconsIcon icon={UserIcon} size={13} className="text-slate-400" />
                        )}
                      </div>
                      <span className="text-sm font-semibold text-slate-800 truncate max-w-[150px]">
                        {c.instructor || "Sin asignar"}
                      </span>
                    </div>
                  </td>

                  {/* Progreso y Estado Integrados (Sin columna Estado separada) */}
                  <td className="py-4 px-4">
                    <div className="space-y-1.5 min-w-[140px] max-w-[170px]">
                      <div className="flex items-center justify-between text-xs gap-1.5">
                        <span className="font-bold text-slate-800">
                          Mód. {c.moduloActual} de {c.totalModulos}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                            c.estado === "en_progreso"
                              ? "bg-amber-50 text-amber-700 border border-amber-200/80"
                              : c.estado === "completado"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-sky-50 text-sky-700 border border-sky-200/80"
                          }`}
                        >
                          {c.estado === "en_progreso" && (
                            <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                          )}
                          {c.estado === "en_progreso"
                            ? "En curso"
                            : c.estado === "completado"
                              ? "Finalizado"
                              : "Por iniciar"}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            c.estado === "completado"
                              ? "bg-emerald-500"
                              : "bg-gradient-to-r from-amber-400 to-[#fd761a]"
                          }`}
                          style={{ width: `${modPct}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Estudiantes / Aforo */}
                  <td className="py-4 px-4">
                    <div className="flex flex-col gap-1.5 w-32">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-mono font-bold text-slate-800">
                          {c.estudiantes} / {c.capacidad}
                        </span>
                        <span
                          className={`text-[11px] font-extrabold font-mono ${
                            pct >= 100
                              ? "text-rose-600"
                              : pct >= 80
                                ? "text-amber-600"
                                : "text-[#fd761a]"
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            pct >= 100
                              ? "bg-rose-500"
                              : pct >= 80
                                ? "bg-gradient-to-r from-amber-400 to-orange-500"
                                : "bg-gradient-to-r from-orange-400 to-[#fd761a]"
                          }`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Acciones */}
                  <td className="py-4 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCopyLink(c.id)
                        }}
                        type="button"
                        title="Copiar enlace de inscripción"
                        aria-label={`Copiar enlace de inscripción de ${c.nombre}`}
                        className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-100 hover:bg-slate-200 hover:text-slate-900 text-slate-600 transition-all shadow-2xs cursor-pointer active:scale-95"
                      >
                        <HugeiconsIcon icon={Link03Icon} size={14} />
                      </button>
                      <Link
                        to={`/cursos/${c.id}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (onView && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                            e.preventDefault()
                            onView(c.id)
                          }
                        }}
                        aria-label={`Ver detalle de ${c.nombre}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 bg-slate-100 hover:bg-[#fd761a] hover:text-white text-slate-700 text-[10px] font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                      >
                        <span>Ver curso</span>
                        <HugeiconsIcon icon={ArrowRight01Icon} size={11} />
                      </Link>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
