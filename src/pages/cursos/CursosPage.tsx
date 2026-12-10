import { useMemo } from "react"
import { useQuery, keepPreviousData } from "@tanstack/react-query"
import { useNavigate, Link, useSearchParams } from "react-router"
import { usePermission } from "@/hooks/usePermission"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AddCircleIcon,
  GridViewIcon,
  Table01Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Book02Icon,
} from "@hugeicons/core-free-icons"
import { FilterBar } from "@/components/cursos/FilterBar"
import { CourseTable, type Curso } from "@/components/cursos/CourseTable"
import { CourseCardGrid } from "@/components/cursos/CourseCardGrid"
import { cursosService, type CursoFilters } from "@/services/cursos.service"

type Vista = "tabla" | "cards"
type EstadoTab = "" | "en_progreso" | "pendiente" | "completado"

const ESTADO_TABS: Array<{
  key: EstadoTab
  label: string
  countKey: "todos" | "en_progreso" | "pendiente" | "completado"
  dotClass?: string
}> = [
  { key: "", label: "Todos", countKey: "todos" },
  { key: "en_progreso", label: "En curso", countKey: "en_progreso", dotClass: "bg-amber-500 animate-pulse" },
  { key: "pendiente", label: "Por iniciar", countKey: "pendiente", dotClass: "bg-sky-500" },
  { key: "completado", label: "Finalizados", countKey: "completado", dotClass: "bg-emerald-500" },
]

export function CursosPage() {
  const navigate = useNavigate()
  const { isAdmin } = usePermission()
  const [searchParams, setSearchParams] = useSearchParams()

  const vista: Vista = searchParams.get("vista") === "cards" ? "cards" : "tabla"
  const currentPage = Math.max(1, Number(searchParams.get("page") || "1") || 1)

  const filtros: CursoFilters = useMemo(() => {
    const f: CursoFilters = {}
    const ciudadId = searchParams.get("ciudad_id")
    const modalidad = searchParams.get("modalidad")
    const estado = searchParams.get("estado")
    const search = searchParams.get("search")
    const fechaDesde = searchParams.get("fecha_desde")
    const fechaHasta = searchParams.get("fecha_hasta")

    if (ciudadId && !isNaN(Number(ciudadId))) f.ciudad_id = Number(ciudadId)
    if (modalidad) f.modalidad = modalidad
    if (estado) f.estado = estado
    if (search) f.search = search
    if (fechaDesde) f.fecha_desde = fechaDesde
    if (fechaHasta) f.fecha_hasta = fechaHasta
    return f
  }, [searchParams])

  const updateParams = (nextFilters: CursoFilters, nextPage: number, nextVista: Vista = vista) => {
    const params = new URLSearchParams()
    if (nextFilters.estado) params.set("estado", nextFilters.estado)
    if (nextFilters.ciudad_id) params.set("ciudad_id", String(nextFilters.ciudad_id))
    if (nextFilters.modalidad) params.set("modalidad", nextFilters.modalidad)
    if (nextFilters.search) params.set("search", nextFilters.search)
    if (nextFilters.fecha_desde) params.set("fecha_desde", nextFilters.fecha_desde)
    if (nextFilters.fecha_hasta) params.set("fecha_hasta", nextFilters.fecha_hasta)
    if (nextPage > 1) params.set("page", String(nextPage))
    if (nextVista === "cards") params.set("vista", "cards")
    setSearchParams(params, { replace: true })
  }

  const cursosQuery = useQuery({
    queryKey: ["cursos", "listado", filtros, currentPage],
    queryFn: () => cursosService.getCursos(filtros, currentPage),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })

  const cursos: Curso[] = cursosQuery.data?.data ?? []
  const total = cursosQuery.data?.meta.total ?? 0
  const perPage = cursosQuery.data?.meta.per_page ?? 15
  const totalPages = cursosQuery.data?.meta.last_page ?? 1
  const conteosEstado = cursosQuery.data?.meta.conteos_estado
  const loading = cursosQuery.isLoading
  const fetching = cursosQuery.isFetching && !cursosQuery.isLoading
  const error = cursosQuery.isError ? "Error al cargar los cursos. Por favor, intenta de nuevo." : null

  const handleFilterChange = (nuevosFiltros: CursoFilters) => {
    updateParams(nuevosFiltros, 1)
  }

  const handleSelectEstadoTab = (estado: EstadoTab) => {
    const next: CursoFilters = { ...filtros }
    if (estado) next.estado = estado
    else delete next.estado
    updateParams(next, 1)
  }

  const handleSetVista = (nextVista: Vista) => {
    updateParams(filtros, currentPage, nextVista)
  }

  const handleViewCurso = (id: string) => {
    navigate(`/cursos/${id}`)
  }

  const irAPagina = (pagina: number) => {
    if (pagina >= 1 && pagina <= totalPages) {
      updateParams(filtros, pagina)
    }
  }

  const inicio = (currentPage - 1) * perPage + 1
  const fin = Math.min(currentPage * perPage, total)

  // Generar botones de paginación
  const paginasBotones: number[] = []
  const maxBotones = 5
  let desde = Math.max(1, currentPage - Math.floor(maxBotones / 2))
  const hasta = Math.min(totalPages, desde + maxBotones - 1)

  if (hasta - desde + 1 < maxBotones) {
    desde = Math.max(1, hasta - maxBotones + 1)
  }

  for (let i = desde; i <= hasta; i++) {
    paginasBotones.push(i)
  }

  const estadoActivo: EstadoTab =
    filtros.estado === "en_progreso" || filtros.estado === "pendiente" || filtros.estado === "completado"
      ? filtros.estado
      : ""

  return (
    <div className="min-h-[100dvh] flex flex-col overflow-hidden bg-slate-50/50">
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-5">
          {/* Header */}
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Cursos
              </h1>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                Gestiona los cursos en progreso, próximos a iniciar e historial por sede.
              </p>
            </div>
            {isAdmin && (
              <Link
                to="/cursos/nuevo"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#fd761a] hover:bg-[#e06310] shadow-sm shadow-[#fd761a]/30 transition-all active:scale-95 cursor-pointer select-none"
              >
                <HugeiconsIcon icon={AddCircleIcon} size={18} />
                <span>Nuevo Curso</span>
              </Link>
            )}
          </header>

          {/* Pestañas rápidas de estado con contadores */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filtrar cursos por estado"
              className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto max-w-full"
            >
              {ESTADO_TABS.map((tab) => {
                const isActive = estadoActivo === tab.key
                const count = conteosEstado ? conteosEstado[tab.countKey] : undefined
                return (
                  <button
                    key={tab.key || "todos"}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectEstadoTab(tab.key)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {tab.dotClass && (
                      <span className={`size-2 rounded-full shrink-0 ${tab.dotClass}`} />
                    )}
                    <span>{tab.label}</span>
                    {count !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold font-mono ${
                          isActive
                            ? "bg-white/15 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Controles de vista y contador */}
            <div className="flex items-center gap-3 ml-auto">
              <span className="text-xs font-semibold text-slate-500 hidden md:inline">
                Mostrando <span className="text-slate-800 font-bold">{total > 0 ? inicio : 0} - {fin}</span> de{" "}
                <span className="text-slate-800 font-bold">{total}</span>
              </span>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => handleSetVista("tabla")}
                  aria-pressed={vista === "tabla"}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    vista === "tabla"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <HugeiconsIcon icon={Table01Icon} size={14} />
                  <span>Tabla</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSetVista("cards")}
                  aria-pressed={vista === "cards"}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    vista === "cards"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <HugeiconsIcon icon={GridViewIcon} size={14} />
                  <span>Tarjetas</span>
                </button>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <FilterBar value={filtros} onFilterChange={handleFilterChange} />

          {/* Estado de carga */}
          {loading && (
            <div className="flex items-center justify-center py-24 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex flex-col items-center gap-3">
                <div className="size-9 rounded-full border-3 border-orange-100 border-t-[#fd761a] animate-spin" />
                <span className="text-sm font-semibold text-slate-500">Cargando cursos...</span>
              </div>
            </div>
          )}

          {/* Estado de error */}
          {error && !loading && (
            <div className="p-6 rounded-2xl bg-rose-50/70 border border-rose-200 text-rose-800 shadow-xs">
              <p className="text-sm font-semibold">{error}</p>
              <button
                type="button"
                onClick={() => { void cursosQuery.refetch() }}
                className="mt-3 text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition-colors shadow-2xs cursor-pointer"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* Sin resultados */}
          {!loading && cursos.length === 0 && !error && (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-center px-4">
              <div className="w-14 h-14 rounded-2xl bg-orange-50 text-[#fd761a] flex items-center justify-center mb-3">
                <HugeiconsIcon icon={Book02Icon} size={28} />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">
                No se encontraron cursos
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mb-4">
                No hay cursos disponibles que coincidan con los filtros aplicados.
              </p>
              <button
                type="button"
                onClick={() => handleFilterChange({})}
                className="text-xs font-bold px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          )}

          {/* Tabla o Cards */}
          {!loading && cursos.length > 0 && (
            <div className={fetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
              {vista === "tabla" ? (
                <CourseTable cursos={cursos} onView={handleViewCurso} />
              ) : (
                <CourseCardGrid
                  cursos={cursos}
                  onView={handleViewCurso}
                  onNewCurso={isAdmin ? () => navigate("/cursos/nuevo") : undefined}
                />
              )}
            </div>
          )}

          {/* Paginación */}
          {!loading && total > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 pb-6">
              <span className="text-xs font-semibold text-slate-500 order-2 sm:order-1">
                Mostrando {inicio} - {fin} de {total} cursos
              </span>
              <div className="flex items-center gap-1.5 order-1 sm:order-2">
                <button
                  type="button"
                  onClick={() => irAPagina(currentPage - 1)}
                  aria-label="Página anterior"
                  disabled={currentPage === 1}
                  className="size-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-2xs transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <HugeiconsIcon icon={ChevronLeftIcon} size={16} />
                </button>

                {paginasBotones.map((pagina) => (
                  <button
                    key={pagina}
                    type="button"
                    onClick={() => irAPagina(pagina)}
                    aria-label={`Ir a la página ${pagina}`}
                    aria-current={pagina === currentPage ? "page" : undefined}
                    className={`size-9 flex items-center justify-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      pagina === currentPage
                        ? "bg-[#fd761a] text-white shadow-xs shadow-[#fd761a]/30"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-2xs"
                    }`}
                  >
                    {pagina}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => irAPagina(currentPage + 1)}
                  aria-label="Página siguiente"
                  disabled={currentPage === totalPages}
                  className="size-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-2xs transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <HugeiconsIcon icon={ChevronRightIcon} size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
