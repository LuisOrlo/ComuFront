import { useEffect, useMemo, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  BookOpen01Icon,
  Calendar03Icon,
  Clock01Icon,
  SearchIcon,
  Cancel01Icon,
  AlertCircleIcon,
} from "@hugeicons/core-free-icons"
import { COLORS } from "@/lib/constants"
import { cursosService, type CursoPublicoCartelera } from "@/services/cursos.service"
import { CiudadBadge } from "@/components/cursos/CiudadBadge"
import { ModalidadBadge } from "@/pages/estudiantes/components/Badges"

type EstadoPublicoFiltro = "todos" | "por_iniciar" | "recien_iniciado"

const MESES_ABR = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

const DIAS_SINGULAR: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
  7: "Domingo",
}

const DIAS_PLURAL: Record<number, string> = {
  1: "lunes",
  2: "martes",
  3: "miércoles",
  4: "jueves",
  5: "viernes",
  6: "sábados",
  7: "domingos",
}

function parseLocalDate(fechaStr?: string | null): Date | null {
  if (!fechaStr) return null
  const clean = fechaStr.split("T")[0]
  const parts = clean.split("-").map(Number)
  if (parts.length < 3 || isNaN(parts[0]) || isNaN(parts[1]) || isNaN(parts[2])) return null
  return new Date(parts[0], parts[1] - 1, parts[2])
}

function formatFechaHumana(fechaStr?: string | null): string {
  const d = parseLocalDate(fechaStr)
  if (!d) return "Por definir"
  return `${d.getDate()} ${MESES_ABR[d.getMonth()]} ${d.getFullYear()}`
}

function getEtiquetaRelativa(fechaInicio?: string | null): string | null {
  const inicio = parseLocalDate(fechaInicio)
  if (!inicio) return null
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const diff = Math.round((inicio.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
  if (diff === 0) return "Inicia hoy"
  if (diff === 1) return "Inicia mañana"
  if (diff > 1 && diff <= 30) return `Inicia en ${diff} días`
  if (diff === -1) return "Inició ayer"
  if (diff < -1) return `Inició hace ${Math.abs(diff)} días`
  return null
}

function formatearDiasHorario(dias: number[] | undefined, nombreReferencial?: string | null): string {
  if (!dias || dias.length === 0) {
    return nombreReferencial || "Horario por confirmar"
  }
  const ordenados = Array.from(new Set(dias)).sort((a, b) => a - b)

  if (ordenados.length === 1) {
    return `Solo ${DIAS_PLURAL[ordenados[0]] || `día ${ordenados[0]}`}`
  }

  const nombres = ordenados.map((d) => DIAS_SINGULAR[d] || `Día ${d}`)
  if (nombres.length === 2) {
    return `${nombres[0]} y ${nombres[1]}`
  }

  return `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`
}

function formatearMoneda(valor: number): string {
  return `$${Number(valor || 0).toLocaleString("es-EC", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatearCategoria(categoria: string): string {
  if (!categoria) return "General"
  return categoria.charAt(0).toUpperCase() + categoria.slice(1)
}

export function OfertaAcademicaPublicaPage() {
  const [cursos, setCursos] = useState<CursoPublicoCartelera[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Filtros en cliente
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoPublicoFiltro>("todos")
  const [categoriaFiltro, setCategoriaFiltro] = useState("")
  const [ciudadFiltro, setCiudadFiltro] = useState("")
  const [modalidadFiltro, setModalidadFiltro] = useState("")
  const [search, setSearch] = useState("")

  const cargarCursos = () => {
    setLoading(true)
    setErrorMsg(null)
    cursosService
      .getCarteleraPublica(14)
      .then((data) => {
        setCursos(data)
      })
      .catch(() => {
        setErrorMsg("No pudimos cargar la oferta académica en este momento. Por favor, intenta de nuevo.")
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    cargarCursos()
  }, [])

  const categoriasDisponibles = useMemo(() => {
    const set = new Set<string>()
    cursos.forEach((c) => {
      if (c.categoria) set.add(c.categoria)
    })
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [cursos])

  const ciudadesDisponibles = useMemo(() => {
    const set = new Set<string>()
    cursos.forEach((c) => {
      if (c.ciudad) set.add(c.ciudad)
    })
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [cursos])

  const cursosBaseFiltrados = useMemo(() => {
    const term = search.trim().toLowerCase()
    return cursos.filter((c) => {
      if (categoriaFiltro && c.categoria !== categoriaFiltro) return false
      if (ciudadFiltro && (c.ciudad || "") !== ciudadFiltro) return false
      if (modalidadFiltro && c.modalidad.toLowerCase() !== modalidadFiltro) return false
      if (term) {
        const texto = `${c.nombre} ${c.categoria} ${c.ciudad || ""} ${c.modalidad}`.toLowerCase()
        if (!texto.includes(term)) return false
      }
      return true
    })
  }, [cursos, categoriaFiltro, ciudadFiltro, modalidadFiltro, search])

  const conteos = useMemo(() => {
    let porIniciar = 0
    let recienIniciados = 0
    cursosBaseFiltrados.forEach((c) => {
      if (c.estado_publico === "por_iniciar") porIniciar++
      else recienIniciados++
    })
    return {
      todos: cursosBaseFiltrados.length,
      por_iniciar: porIniciar,
      recien_iniciado: recienIniciados,
    }
  }, [cursosBaseFiltrados])

  const cursosVisibles = useMemo(() => {
    if (estadoFiltro === "todos") return cursosBaseFiltrados
    return cursosBaseFiltrados.filter((c) => c.estado_publico === estadoFiltro)
  }, [cursosBaseFiltrados, estadoFiltro])

  const tieneFiltrosActivos = Boolean(
    estadoFiltro !== "todos" || categoriaFiltro || ciudadFiltro || modalidadFiltro || search.trim()
  )

  const limpiarFiltros = () => {
    setEstadoFiltro("todos")
    setCategoriaFiltro("")
    setCiudadFiltro("")
    setModalidadFiltro("")
    setSearch("")
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50/70">
      {/* Encabezado público */}
      <header className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className="size-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
                style={{ backgroundColor: `color-mix(in srgb, ${COLORS.ACCENT} 12%, transparent)` }}
              >
                <HugeiconsIcon icon={BookOpen01Icon} size={24} style={{ color: COLORS.ACCENT }} />
              </div>
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-orange-50 text-[#fd761a] border border-orange-200/70 mb-1.5">
                  Cartelera Informativa
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                  Oferta Académica
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
                  Consulta nuestros cursos próximos a iniciar y recientemente iniciados, con sus horarios, sedes, fechas y detalle completo de inversión.
                </p>
              </div>
            </div>
            {!loading && !errorMsg && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100/80 border border-slate-200/70 text-xs font-bold text-slate-700 self-start sm:self-center">
                <span className="size-2 rounded-full bg-[#fd761a]" />
                <span>
                  {cursosVisibles.length} {cursosVisibles.length === 1 ? "curso disponible" : "cursos disponibles"}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Pestañas de estado y filtros */}
        {!loading && !errorMsg && cursos.length > 0 && (
          <section className="space-y-3">
            {/* Pestañas de estado */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Filtrar cursos por inicio"
                className="inline-flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs"
              >
                {[
                  { key: "todos" as EstadoPublicoFiltro, label: "Todos", count: conteos.todos },
                  { key: "por_iniciar" as EstadoPublicoFiltro, label: "Por iniciar", count: conteos.por_iniciar, dot: "bg-sky-500" },
                  { key: "recien_iniciado" as EstadoPublicoFiltro, label: "Recién iniciados", count: conteos.recien_iniciado, dot: "bg-amber-500 animate-pulse" },
                ].map((tab) => {
                  const active = estadoFiltro === tab.key
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setEstadoFiltro(tab.key)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? "bg-slate-900 text-white shadow-xs"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      {tab.dot && <span className={`size-2 rounded-full ${tab.dot}`} />}
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold font-mono ${
                          active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Toggle Modalidad */}
              <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80">
                {[
                  { value: "", label: "Todas" },
                  { value: "presencial", label: "Presencial" },
                  { value: "virtual", label: "Virtual" },
                ].map((opt) => {
                  const active = modalidadFiltro === opt.value
                  return (
                    <button
                      key={opt.value || "all"}
                      type="button"
                      onClick={() => setModalidadFiltro(opt.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        active ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Buscador + Categoría + Ciudad */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-xs flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <HugeiconsIcon
                  icon={SearchIcon}
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nombre, categoría o ciudad..."
                  aria-label="Buscar cursos"
                  className="w-full pl-10 pr-8 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 outline-none focus:border-[#fd761a] focus:ring-2 focus:ring-[#fd761a]/20 transition-all"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={14} />
                  </button>
                )}
              </div>

              {categoriasDisponibles.length > 0 && (
                <div className="relative min-w-[165px]">
                  <select
                    value={categoriaFiltro}
                    onChange={(e) => setCategoriaFiltro(e.target.value)}
                    aria-label="Filtrar por categoría"
                    className="w-full appearance-none bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl px-3.5 pr-8 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer focus:border-[#fd761a] focus:ring-2 focus:ring-[#fd761a]/20 transition-all"
                  >
                    <option value="">Todas las categorías</option>
                    {categoriasDisponibles.map((cat) => (
                      <option key={cat} value={cat}>
                        {formatearCategoria(cat)}
                      </option>
                    ))}
                  </select>
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">
                    ▼
                  </span>
                </div>
              )}

              {ciudadesDisponibles.length > 0 && (
                <div className="relative min-w-[165px]">
                  <select
                    value={ciudadFiltro}
                    onChange={(e) => setCiudadFiltro(e.target.value)}
                    aria-label="Filtrar por ciudad"
                    className="w-full appearance-none bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl px-3.5 pr-8 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer focus:border-[#fd761a] focus:ring-2 focus:ring-[#fd761a]/20 transition-all"
                  >
                    <option value="">Todas las ciudades</option>
                    {ciudadesDisponibles.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">
                    ▼
                  </span>
                </div>
              )}

              {tieneFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200/70 transition-all cursor-pointer"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={13} />
                  <span>Limpiar</span>
                </button>
              )}
            </div>
          </section>
        )}

        {/* Estado de carga */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="size-10 rounded-full border-3 border-orange-100 border-t-[#fd761a] animate-spin mb-3" />
            <span className="text-sm font-semibold text-slate-500">Cargando oferta académica...</span>
          </div>
        )}

        {/* Estado de error */}
        {errorMsg && !loading && (
          <div className="max-w-lg mx-auto bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-4 shadow-xs">
            <div className="size-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
              <HugeiconsIcon icon={AlertCircleIcon} size={26} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">No se pudo cargar la información</h2>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{errorMsg}</p>
            </div>
            <button
              type="button"
              onClick={cargarCursos}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: COLORS.ACCENT }}
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Estado vacío */}
        {!loading && !errorMsg && cursosVisibles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-center px-6">
            <div className="size-14 rounded-2xl bg-orange-50 text-[#fd761a] flex items-center justify-center mb-3">
              <HugeiconsIcon icon={BookOpen01Icon} size={28} />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {cursos.length === 0
                ? "Por el momento no hay cursos próximos publicados"
                : "No encontramos cursos con esos filtros"}
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-md leading-relaxed">
              {cursos.length === 0
                ? "Vuelve pronto para consultar nuestras nuevas fechas de inicio."
                : "Prueba quitando algún filtro de ciudad, categoría o modalidad para ver toda la oferta disponible."}
            </p>
            {tieneFiltrosActivos && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                Ver todos los cursos
              </button>
            )}
          </div>
        )}

        {/* Grilla de tarjetas informativas */}
        {!loading && !errorMsg && cursosVisibles.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pb-10">
            {cursosVisibles.map((curso) => {
              const etiquetaRelativa = getEtiquetaRelativa(curso.fecha_inicio)
              const diasTexto = formatearDiasHorario(
                curso.horario?.dias,
                curso.horario?.nombre_referencial
              )
              const horasTexto =
                curso.horario?.hora_inicio && curso.horario?.hora_fin
                  ? `${curso.horario.hora_inicio} - ${curso.horario.hora_fin}`
                  : curso.horario?.hora_inicio || null
              const esRecienIniciado = curso.estado_publico === "recien_iniciado"

              return (
                <article
                  key={curso.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Franja superior de color del catálogo */}
                    <div
                      className="h-2 w-full"
                      style={{ backgroundColor: curso.color || COLORS.ACCENT }}
                    />

                    <div className="p-5 space-y-4">
                      {/* Categoría + Estado */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-wide border"
                          style={{
                            color: curso.color || COLORS.ACCENT,
                            backgroundColor: `color-mix(in srgb, ${curso.color || COLORS.ACCENT} 10%, white)`,
                            borderColor: `color-mix(in srgb, ${curso.color || COLORS.ACCENT} 28%, transparent)`,
                          }}
                        >
                          {formatearCategoria(curso.categoria)}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                            esRecienIniciado
                              ? "bg-amber-50 text-amber-800 border border-amber-200/80"
                              : "bg-sky-50 text-sky-700 border border-sky-200/80"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              esRecienIniciado ? "bg-amber-500 animate-pulse" : "bg-sky-500"
                            }`}
                          />
                          {esRecienIniciado ? "Recién iniciado" : "Por iniciar"}
                        </span>
                      </div>

                      {/* Título + Modalidad y Ciudad */}
                      <div className="space-y-2">
                        <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
                          {curso.nombre}
                        </h2>
                        <div className="flex items-center flex-wrap gap-1.5">
                          <ModalidadBadge modalidad={curso.modalidad} />
                          {curso.ciudad && <CiudadBadge ciudad={curso.ciudad} />}
                        </div>
                      </div>

                      {/* Bloque Fechas y Horario */}
                      <div className="rounded-xl bg-slate-50/90 border border-slate-100 p-3.5 space-y-2.5">
                        {/* Fechas */}
                        <div className="flex items-start gap-2.5">
                          <div className="size-7 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center shrink-0 text-[#fd761a]">
                            <HugeiconsIcon icon={Calendar03Icon} size={15} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Fechas del curso
                              </span>
                              {etiquetaRelativa && (
                                <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200/80">
                                  {etiquetaRelativa}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-bold text-slate-800 mt-0.5 space-y-0.5">
                              <p>
                                <span className="text-slate-500 font-semibold">Inicio: </span>
                                {formatFechaHumana(curso.fecha_inicio)}
                              </p>
                              <p>
                                <span className="text-slate-500 font-semibold">Fin: </span>
                                {formatFechaHumana(curso.fecha_fin)}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="h-px bg-slate-200/70" />

                        {/* Horario y días */}
                        <div className="flex items-start gap-2.5">
                          <div className="size-7 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center shrink-0 text-blue-600">
                            <HugeiconsIcon icon={Clock01Icon} size={15} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                              Días y horario
                            </span>
                            <p className="text-xs font-bold text-slate-800 mt-0.5">
                              {diasTexto}
                            </p>
                            {horasTexto && (
                              <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                                {horasTexto}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bloque de Inversión / Precios */}
                  <div className="px-5 pb-5">
                    <div className="rounded-xl border border-slate-200/80 bg-white overflow-hidden">
                      <div className="p-3.5 space-y-2 text-xs">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                          Detalle de inversión
                        </span>

                        {curso.tiene_precios_diferenciados && curso.modulos.length > 0 ? (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-slate-500">
                              <span>Precio base referencial</span>
                              <span className="font-mono font-semibold text-slate-700">
                                {formatearMoneda(curso.precio_base)}
                              </span>
                            </div>
                            <div className="rounded-lg bg-slate-50 border border-slate-100 p-2 space-y-1">
                              {curso.modulos.map((mod) => (
                                <div
                                  key={mod.numero_orden}
                                  className="flex items-center justify-between gap-2 text-[11px]"
                                >
                                  <span className="text-slate-600 font-medium truncate">
                                    Módulo {mod.numero_orden}
                                    {mod.nombre_modulo && mod.nombre_modulo !== `Módulo ${mod.numero_orden}`
                                      ? `: ${mod.nombre_modulo}`
                                      : ""}
                                  </span>
                                  <span className="font-mono font-bold text-slate-800 shrink-0">
                                    {formatearMoneda(mod.precio_base)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-600 font-medium">
                              Precio por módulo
                              {curso.cantidad_modulos > 0 && (
                                <span className="text-slate-400 font-semibold">
                                  {" "}({curso.cantidad_modulos} {curso.cantidad_modulos === 1 ? "módulo" : "módulos"})
                                </span>
                              )}
                            </span>
                            <span className="font-mono font-bold text-slate-800 shrink-0">
                              {formatearMoneda(curso.precio_base)}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-600 font-medium">Inscripción</span>
                          <span className="font-mono font-bold text-slate-800 shrink-0">
                            {curso.precio_inscripcion > 0
                              ? formatearMoneda(curso.precio_inscripcion)
                              : "Sin costo ($0.00)"}
                          </span>
                        </div>
                      </div>

                      {/* Total destacado */}
                      <div className="px-3.5 py-3 bg-orange-50/80 border-t border-orange-100 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-800/80 block">
                            Valor total del curso
                          </span>
                          <span className="text-[11px] text-orange-900/60 font-medium">
                            {curso.precio_inscripcion > 0 ? "Incluye módulos e inscripción" : "Total por todos los módulos"}
                          </span>
                        </div>
                        <span className="text-lg font-black font-mono text-[#fd761a] shrink-0">
                          {formatearMoneda(curso.precio_total)}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

export default OfertaAcademicaPublicaPage
