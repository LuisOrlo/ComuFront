import { useEffect, useMemo, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { SearchIcon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { MapPin, Calendar, ChevronLeft, ChevronRight, X } from "lucide-react"
import { ciudadesService, type Ciudad } from "@/services/ciudades.service"
import type { CursoFilters } from "@/services/cursos.service"

export interface FilterBarProps {
  value?: CursoFilters
  onFilterChange?: (filters: CursoFilters) => void
}

const MESES = [
  { value: "1", label: "Ene", full: "Enero" },
  { value: "2", label: "Feb", full: "Febrero" },
  { value: "3", label: "Mar", full: "Marzo" },
  { value: "4", label: "Abr", full: "Abril" },
  { value: "5", label: "May", full: "Mayo" },
  { value: "6", label: "Jun", full: "Junio" },
  { value: "7", label: "Jul", full: "Julio" },
  { value: "8", label: "Ago", full: "Agosto" },
  { value: "9", label: "Sep", full: "Septiembre" },
  { value: "10", label: "Oct", full: "Octubre" },
  { value: "11", label: "Nov", full: "Noviembre" },
  { value: "12", label: "Dic", full: "Diciembre" },
]

const ESTADO_LABELS: Record<string, string> = {
  en_progreso: "En curso",
  pendiente: "Por iniciar",
  completado: "Finalizado",
}

function calcularRangoFechas(mesStr: string, anioStr: string): { fecha_desde?: string; fecha_hasta?: string } {
  if (!mesStr && !anioStr) {
    return { fecha_desde: undefined, fecha_hasta: undefined }
  }

  const anio = anioStr ? parseInt(anioStr, 10) : new Date().getFullYear()

  if (mesStr) {
    const mes = parseInt(mesStr, 10)
    const ultimoDia = new Date(anio, mes, 0).getDate()
    const mesPad = String(mes).padStart(2, "0")
    const ultimoDiaPad = String(ultimoDia).padStart(2, "0")
    return {
      fecha_desde: `${anio}-${mesPad}-01`,
      fecha_hasta: `${anio}-${mesPad}-${ultimoDiaPad}`,
    }
  }

  return {
    fecha_desde: `${anio}-01-01`,
    fecha_hasta: `${anio}-12-31`,
  }
}

function parseMesAnioFromFilters(fechaDesde?: string, fechaHasta?: string): { mes: string; anio: string } {
  if (!fechaDesde) return { mes: "", anio: "" }
  const parts = fechaDesde.split("-")
  if (parts.length < 2) return { mes: "", anio: "" }
  const anio = parts[0]
  const mesDesde = parseInt(parts[1], 10)
  if (fechaHasta && fechaDesde.endsWith("-01-01") && fechaHasta.endsWith("-12-31")) {
    return { mes: "", anio }
  }
  return { mes: isNaN(mesDesde) ? "" : String(mesDesde), anio }
}

export function FilterBar({ value = {}, onFilterChange }: FilterBarProps) {
  const [ciudades, setCiudades] = useState<Ciudad[]>([])
  const [cargando, setCargando] = useState(true)
  const [searchInput, setSearchInput] = useState(value.search ?? "")

  // Estado para el popover de mes y año
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [popoverYear, setPopoverYear] = useState(() => new Date().getFullYear())
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { mes, anio } = useMemo(
    () => parseMesAnioFromFilters(value.fecha_desde, value.fecha_hasta),
    [value.fecha_desde, value.fecha_hasta]
  )

  // Sincronizar input local si value.search cambia externamente (ej. limpiar filtros o botón atrás)
  useEffect(() => {
    setSearchInput(value.search ?? "")
  }, [value.search])

  // Cargar ciudades al montar el componente
  useEffect(() => {
    let active = true
    ciudadesService
      .getCiudadesTodas()
      .then((data) => {
        if (active) setCiudades(data)
      })
      .catch((error) => {
        console.error("Error cargando ciudades:", error)
      })
      .finally(() => {
        if (active) setCargando(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Sincronizar el año del popover cuando se abre
  useEffect(() => {
    if (isCalendarOpen) {
      setPopoverYear(anio ? parseInt(anio, 10) : new Date().getFullYear())
    }
  }, [isCalendarOpen, anio])

  // Cerrar el popover al hacer clic fuera o presionar Escape
  useEffect(() => {
    if (!isCalendarOpen) return

    const handlePointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsCalendarOpen(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsCalendarOpen(false)
      }
    }

    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isCalendarOpen])

  useEffect(
    () => () => {
      if (searchTimer.current) clearTimeout(searchTimer.current)
    },
    []
  )

  const emitChange = (partial: Partial<CursoFilters>) => {
    if (!onFilterChange) return
    const merged: CursoFilters = { ...value, ...partial }
    const cleaned: CursoFilters = {}
    if (merged.ciudad_id) cleaned.ciudad_id = Number(merged.ciudad_id)
    if (merged.modalidad) cleaned.modalidad = merged.modalidad
    if (merged.estado) cleaned.estado = merged.estado
    if (merged.fecha_desde) cleaned.fecha_desde = merged.fecha_desde
    if (merged.fecha_hasta) cleaned.fecha_hasta = merged.fecha_hasta
    if (merged.search?.trim()) cleaned.search = merged.search.trim()
    onFilterChange(cleaned)
  }

  const handleSearchChange = (text: string) => {
    setSearchInput(text)
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      emitChange({ search: text || undefined })
    }, 300)
  }

  const handleSelectMes = (mesValor: string) => {
    const rango = calcularRangoFechas(mesValor, String(popoverYear))
    emitChange(rango)
    setIsCalendarOpen(false)
  }

  const handleSelectTodoElAnio = (anioValor: number) => {
    const rango = calcularRangoFechas("", String(anioValor))
    emitChange(rango)
    setIsCalendarOpen(false)
  }

  const limpiarFechas = () => {
    emitChange({ fecha_desde: undefined, fecha_hasta: undefined })
    setIsCalendarOpen(false)
  }

  const limpiarTodosLosFiltros = () => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
    setSearchInput("")
    setIsCalendarOpen(false)
    onFilterChange?.({})
  }

  const selectedCityId = value.ciudad_id ? String(value.ciudad_id) : ""
  const selectedCityObj = ciudades.find((c) => String(c.id) === selectedCityId)

  // Mostrar hasta 7 ciudades como pills rápidos (asegurando que la seleccionada siempre sea visible)
  const quickCities = useMemo(() => {
    const base = ciudades.slice(0, 7)
    if (selectedCityObj && !base.some((c) => c.id === selectedCityObj.id)) {
      return [selectedCityObj, ...base.slice(0, 6)]
    }
    return base
  }, [ciudades, selectedCityObj])

  const tieneFechaActiva = Boolean(value.fecha_desde || value.fecha_hasta)
  const etiquetaFecha = (() => {
    if (mes && anio) {
      const m = MESES.find((item) => item.value === mes)
      return `${m?.full || "Mes"} ${anio}`
    }
    if (anio && !mes) return `Año ${anio}`
    if (value.fecha_desde) return value.fecha_desde
    return "Mes y Año"
  })()

  const fechaActual = new Date()
  const mesActualNum = String(fechaActual.getMonth() + 1)
  const anioActualNum = fechaActual.getFullYear()

  // Chips de filtros activos
  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = []
  if (value.estado) {
    activeChips.push({
      key: "estado",
      label: `Estado: ${ESTADO_LABELS[value.estado] || value.estado}`,
      onRemove: () => emitChange({ estado: undefined }),
    })
  }
  if (selectedCityId) {
    activeChips.push({
      key: "ciudad",
      label: `Ciudad: ${selectedCityObj?.nombre || `#${selectedCityId}`}`,
      onRemove: () => emitChange({ ciudad_id: undefined }),
    })
  }
  if (value.modalidad) {
    activeChips.push({
      key: "modalidad",
      label: `Modalidad: ${value.modalidad === "presencial" ? "Presencial" : "Virtual"}`,
      onRemove: () => emitChange({ modalidad: undefined }),
    })
  }
  if (tieneFechaActiva) {
    activeChips.push({
      key: "fecha",
      label: `Fecha: ${etiquetaFecha}`,
      onRemove: limpiarFechas,
    })
  }
  if (value.search) {
    activeChips.push({
      key: "search",
      label: `Búsqueda: "${value.search}"`,
      onRemove: () => {
        setSearchInput("")
        emitChange({ search: undefined })
      },
    })
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3">
      {/* Fila 1: Búsqueda, Modalidad rápida, Ciudad (select) y Mes/Año */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Input Búsqueda */}
        <div className="relative flex-1 min-w-[210px]">
          <HugeiconsIcon
            icon={SearchIcon}
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Buscar curso, docente o código..."
            aria-label="Buscar cursos"
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 pr-8 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 outline-none focus:border-[#fd761a] focus:ring-2 focus:ring-[#fd761a]/20 transition-all"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={14} />
            </button>
          )}
        </div>

        {/* Toggle rápido de Modalidad */}
        <div
          role="group"
          aria-label="Filtrar por modalidad"
          className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80"
        >
          {[
            { value: "", label: "Todas" },
            { value: "presencial", label: "Presencial" },
            { value: "virtual", label: "Virtual" },
          ].map((opt) => {
            const active = (value.modalidad || "") === opt.value
            return (
              <button
                key={opt.value || "all"}
                type="button"
                onClick={() => emitChange({ modalidad: opt.value || undefined })}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>

        {/* Select completo de Ciudad (útil cuando hay muchas ciudades) */}
        {ciudades.length > 7 && (
          <div className="relative min-w-[165px]">
            <MapPin
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <select
              value={selectedCityId}
              aria-label="Filtrar cursos por ciudad"
              onChange={(e) => emitChange({ ciudad_id: e.target.value ? Number(e.target.value) : undefined })}
              disabled={cargando}
              className="w-full appearance-none bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl pl-8.5 pr-8 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer focus:border-[#fd761a] focus:ring-2 focus:ring-[#fd761a]/20 transition-all disabled:opacity-50"
            >
              <option value="">{cargando ? "Cargando..." : "Todas las ciudades"}</option>
              {ciudades.map((ciudad) => (
                <option key={ciudad.id} value={String(ciudad.id)}>
                  {ciudad.nombre}
                </option>
              ))}
            </select>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">
              ▼
            </span>
          </div>
        )}

        {/* Popover Calendario de Mes y Año */}
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setIsCalendarOpen((prev) => !prev)}
            aria-expanded={isCalendarOpen}
            aria-label="Filtrar por mes y año"
            className={`h-[38px] px-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer select-none ${
              tieneFechaActiva
                ? "bg-orange-50/70 border-[#fd761a] text-[#fd761a] shadow-2xs"
                : "bg-slate-50 hover:bg-slate-100/70 focus:bg-white border-slate-200 text-slate-700"
            }`}
          >
            <Calendar size={14} className={tieneFechaActiva ? "text-[#fd761a]" : "text-slate-400"} />
            <span>{etiquetaFecha}</span>
            {tieneFechaActiva ? (
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  limpiarFechas()
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.stopPropagation()
                    limpiarFechas()
                  }
                }}
                title="Quitar filtro de fecha"
                className="p-0.5 rounded-full hover:bg-orange-200/50 text-[#fd761a] transition-colors ml-0.5 cursor-pointer"
              >
                <X size={13} />
              </span>
            ) : (
              <span className="text-slate-400 text-[10px] ml-0.5">▼</span>
            )}
          </button>

          {isCalendarOpen && (
            <div className="absolute z-50 mt-2 left-0 sm:left-auto sm:right-0 w-[280px] bg-white border border-slate-200/90 rounded-2xl shadow-xl p-3.5 space-y-3">
              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => setPopoverYear((y) => y - 1)}
                  className="size-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                  title="Año anterior"
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
                  <span>Año</span>
                  <input
                    type="number"
                    value={popoverYear}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10)
                      if (!isNaN(val)) setPopoverYear(val)
                    }}
                    className="w-16 text-center font-bold text-slate-900 bg-slate-100 hover:bg-slate-200/60 focus:bg-white border border-transparent focus:border-[#fd761a] rounded-lg py-0.5 outline-none focus:ring-2 focus:ring-[#fd761a]/20 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setPopoverYear((y) => y + 1)}
                  className="size-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                  title="Año siguiente"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {MESES.map((m) => {
                  const isSelected = mes === m.value && Number(anio) === popoverYear
                  const isCurrentMonth = m.value === mesActualNum && popoverYear === anioActualNum

                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => handleSelectMes(m.value)}
                      className={`py-2 px-1 text-xs font-semibold rounded-xl text-center transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#fd761a] text-white font-bold shadow-xs hover:bg-[#e06310]"
                          : isCurrentMonth
                            ? "bg-orange-50 text-[#fd761a] font-bold border border-orange-200/70 hover:bg-orange-100/70"
                            : "bg-slate-50 hover:bg-slate-100/80 text-slate-700"
                      }`}
                      title={m.full}
                    >
                      {m.label}
                    </button>
                  )
                })}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => handleSelectTodoElAnio(popoverYear)}
                  className="font-bold text-[#fd761a] hover:underline cursor-pointer"
                >
                  Todo el año {popoverYear}
                </button>
                {tieneFechaActiva && (
                  <button
                    type="button"
                    onClick={limpiarFechas}
                    className="font-semibold text-rose-500 hover:text-rose-700 hover:underline cursor-pointer"
                  >
                    Limpiar fecha
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fila 2: Pills rápidos de Ciudad (1 clic) */}
      {!cargando && quickCities.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
            <MapPin size={12} />
            Sede:
          </span>
          <button
            type="button"
            onClick={() => emitChange({ ciudad_id: undefined })}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
              !selectedCityId
                ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/80"
            }`}
          >
            Todas
          </button>
          {quickCities.map((ciudad) => {
            const isSelected = selectedCityId === String(ciudad.id)
            return (
              <button
                key={ciudad.id}
                type="button"
                onClick={() =>
                  emitChange({ ciudad_id: isSelected ? undefined : Number(ciudad.id) })
                }
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                  isSelected
                    ? "bg-orange-50 text-[#fd761a] border-[#fd761a] shadow-2xs"
                    : "bg-white hover:bg-slate-50 text-slate-600 border-slate-200/80"
                }`}
              >
                {ciudad.nombre}
              </button>
            )
          })}
        </div>
      )}

      {/* Fila 3: Chips de filtros activos con remoción individual */}
      {activeChips.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100">
          <span className="text-[11px] font-semibold text-slate-400">Activos:</span>
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-orange-800 border border-orange-200/80"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`Quitar filtro ${chip.label}`}
                className="p-0.5 rounded-full hover:bg-orange-200/60 text-orange-700 transition-colors cursor-pointer"
              >
                <X size={11} />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={limpiarTodosLosFiltros}
            className="text-[11px] font-bold text-rose-600 hover:text-rose-700 hover:underline ml-auto cursor-pointer"
          >
            Limpiar todos
          </button>
        </div>
      )}
    </div>
  )
}
