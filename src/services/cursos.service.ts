import api, { apiMultipart } from "@/services/auth.service"
import type { DatosAsistenciaPDF } from "@/lib/generarAsistenciaPDF"

// ============================================================================
// TIPOS Y INTERFACES - CATÁLOGOS
// ============================================================================

export interface CatalogoCurso {
  id: string
  programa_id?: string
  nombre: string
  descripcion?: string
  creditos?: number
  horas_totales?: number
  modulos_default?: number
  precio_inscripcion?: number
  es_activo: boolean
  categoria: "regular" | "taller" | "personalizado"
  imagen?: string
  color?: string
  cursos_count?: number
  created_at?: string
  updated_at?: string
}

export interface CatalogoCursoResponse {
  data: CatalogoCurso[]
  meta: {
    total: number
    per_page: number
    current_page: number
    last_page: number
  }
}

// ============================================================================
// TIPOS Y INTERFACES - HORARIOS
// ============================================================================

export interface Horario {
  id: string
  curso_abierto_id: string
  dia: number // 1-7 (lunes-domingo)
  hora_inicio: string // HH:mm
  hora_fin: string // HH:mm
  aula?: string
  created_at?: string
}

export interface HorarioResponse {
  data: Horario[]
  meta?: {
    total: number
    per_page: number
  }
}

// ============================================================================
// TIPOS Y INTERFACES - CURSOS ABIERTOS
// ============================================================================

export interface CursoAbierto {
  id: string
  nombre_instancia: string
  semestre: string
  fecha_inicio: string | null
  fecha_fin: string | null
  capacidad_maxima: number
  docente_id?: string | null
  es_personalizado?: boolean
  precio_base?: number
  precio_matricula?: number
  recordatorios_config?: Record<string, unknown>
  es_activo: boolean
  modalidad?: "presencial" | "virtual"
  ciudad_id?: number
  estado: "pendiente" | "confirmado" | "en_progreso" | "completado" | "cancelado"
  catalogo?: {
    id: string
    nombre: string
    descripcion: string
    categoria: "regular" | "taller" | "personalizado"
    color?: string
    imagen?: string
    creditos: number
    horas_totales: number
    modulos_default: number
  }
  docente?: {
    id: string
    nombres: string
    apellidos: string
  }
  ciudad?: {
    id: number
    nombre: string
  }
  horario?: {
    id: string
    dia_semana: number[] | null
    dias_semana?: Array<{ id: number; dia_semana: number }>
    hora_inicio: string
    hora_fin: string
    nombre_referencial?: string
  }
  matriculas?: Array<{
    id: string
    estudiante_id: string
    estado: string
  }>
  modulos?: Array<{
    id: string
    nombre: string
    numero: number
    fecha_inicio?: string | null
    fecha_fin?: string | null
  }>
  observaciones?: string
  total_matriculas?: number
}

export interface Curso {
  id: string
  nombre: string
  tipo: "regular" | "taller" | "personalizado"
  modalidad: "presencial" | "virtual"
  ciudad: string
  instructor: string
  moduloActual: number
  totalModulos: number
  estudiantes: number
  capacidad: number
  estado: "en_progreso" | "pendiente" | "completado"
  fechaInicio: string | null
  fechaFin: string | null
  horaInicio: string
  horaFin: string
  precioBase: number
  precioMatricula?: number
  horasTotales: number
  observaciones: string
  catalogoNombre?: string
  colorCatalogo?: string
  horario?: {
    id: string
    hora_inicio: string
    hora_fin: string
    diasSemana?: Array<{
      id?: string
      dia_semana: number
    }>
  }
}

export interface CursosConteosEstado {
  todos: number
  en_progreso: number
  pendiente: number
  completado: number
}

export interface CursosResponse {
  data: Curso[]
  meta: {
    total: number
    per_page: number
    current_page: number
    last_page: number
    conteos_estado?: CursosConteosEstado
  }
}

export interface CursoFilters {
  modalidad?: string
  ciudad?: string
  ciudad_id?: number | string
  catalogo_curso_id?: string
  estado?: string
  search?: string
  per_page?: number
  dias_desde_inicio?: number
  fecha_desde?: string
  fecha_hasta?: string
}

export interface ModuloPublicoPrecio {
  numero_orden: number
  nombre_modulo: string
  precio_base: number
}

export interface CursoPublicoCartelera {
  id: string
  nombre: string
  catalogo_nombre: string | null
  categoria: string
  color: string
  horas_totales: number | null
  modalidad: "presencial" | "virtual" | string
  ciudad: string | null
  estado_publico: "por_iniciar" | "recien_iniciado"
  fecha_inicio: string | null
  fecha_fin: string | null
  horario: {
    dias: number[]
    hora_inicio: string | null
    hora_fin: string | null
    nombre_referencial?: string | null
  } | null
  precio_base: number
  precio_inscripcion: number
  cantidad_modulos: number
  modulos: ModuloPublicoPrecio[]
  tiene_precios_diferenciados: boolean
  subtotal_modulos: number
  precio_total: number
}

// ============================================================================
// TIPOS Y INTERFACES - NOTIFICACIONES
// ============================================================================

export interface NotificacionItem {
  id: string
  tipo?: "curso" | "taller"
  subtipo?: "matricula" | "solicitud" | "taller"
  titulo?: string
  estudiante: string
  curso: string
  color?: string
  monto: number
  metodo_pago?: string | null
  hora: string
  estado?: string
  aprobado?: boolean
}

export interface NotificacionGrupo {
  fecha: string
  items: NotificacionItem[]
}

export interface NotificacionesResponse {
  pendientes: number
  recientes: NotificacionGrupo[]
}

export interface Nota {
  id: string
  modulo_id: string
  matricula_id: string
  calificacion: number
  modulo?: {
    numero: number
  }
}

export interface MatriculaDetallada {
  id: string
  estado: string
  fecha_inscripcion?: string
  estudiante: {
    id: string
    nombres: string
    apellidos: string
    cedula: string
    correo: string
    celular?: string
    ciudad?: string
    perfil_estudiante?: {
      ocupacion?: string
      direccion?: string
      edad?: number
    } | null
  } | null
  solicitud_inscripcion?: {
    estudiante?: {
      nombres: string
      apellidos: string
      cedula: string
      correo: string
      celular?: string
      ciudad?: string
      perfil_estudiante?: {
        ocupacion?: string
        direccion?: string
        edad?: number
      } | null
    } | null
    participante_externo?: {
      nombres: string
      apellidos: string
      cedula: string
      correo: string
      ciudad?: string
    } | null
  } | null
  notas?: Array<{
    id: string
    calificacion: number
    aprobado: boolean
    modulo_id: string
    modulo?: { numero_orden: number }
  }>
}

export interface MatriculasCursoResponse {
  data: MatriculaDetallada[]
  meta: { total: number; per_page: number; current_page: number; last_page: number }
}

// ============================================================================
// TRANSFORMADORES
// ============================================================================

/**
 * Mapea CursoAbierto del backend a Curso del frontend
 * Calcula campos derivados como moduloActual y deduce modalidad/ciudad
 */
function transformCursoAbiertoToCurso(data: CursoAbierto): Curso {
  const typed = data as CursoAbierto & {
    estudiantes_inscritos?: number
    observaciones?: string
    horario?: {
      id: string
      hora_inicio?: string
      hora_fin?: string
      dias_semana?: Array<{ dia_semana: number }>
      diasSemana?: Array<{ dia_semana: number }>
    }
  }

  const docente = typed.docente as (CursoAbierto["docente"] & { nombre?: string }) | undefined
  const docenteNombre = typed.docente_id && docente
    ? ([
        docente.nombres || docente.nombre,
        docente.apellidos,
      ].filter(Boolean).join(" ") || "Sin asignar")
    : "Sin asignar"

  const modalidad = typed.modalidad || "presencial"
  const ciudad = modalidad === "virtual" ? "" : (typed.ciudad?.nombre || "No especificada")

  return {
    id: typed.id,
    nombre: typed.nombre_instancia || typed.catalogo?.nombre || "Sin nombre",
    tipo: (typed.es_personalizado ? "personalizado" : (typed.catalogo?.categoria || "regular")) as "regular" | "taller" | "personalizado",
    modalidad,
    ciudad,
    instructor: docenteNombre,
    moduloActual: calculateModuloActual(typed.modulos || []),
    totalModulos: typed.modulos?.length || typed.catalogo?.modulos_default || 0,
    estudiantes: typed.estudiantes_inscritos ?? typed.total_matriculas ?? typed.matriculas?.length ?? 0,
    capacidad: typed.capacidad_maxima,
    estado: mapEstadoCurso(typed.estado, typed.modulos),
    fechaInicio: typed.fecha_inicio?.split("T")[0] || null,
    fechaFin: typed.fecha_fin?.split("T")[0] || null,
    horaInicio: typed.horario?.hora_inicio?.substring(0, 5) || "",
    horaFin: typed.horario?.hora_fin?.substring(0, 5) || "",
    precioBase: Number(typed.precio_base) || 0,
    precioMatricula: typed.precio_matricula != null ? Number(typed.precio_matricula) : 0,
    horasTotales: Number(typed.catalogo?.horas_totales) || 0,
    observaciones: typed.observaciones || "",
    colorCatalogo: typed.catalogo?.color,
    catalogoNombre: typed.catalogo?.nombre || "",
    horario: typed.horario ? {
      id: typed.horario.id,
      hora_inicio: typed.horario.hora_inicio?.substring(0, 5) || "",
      hora_fin: typed.horario.hora_fin?.substring(0, 5) || "",
      diasSemana: typed.horario.dias_semana || typed.horario.diasSemana || ([] as Array<{ dia_semana: number }>),
    } : undefined,
  }
}

/**
 * Calcula el módulo actual basado en las fechas de los módulos.
 * Retorna cuántos módulos ya han comenzado (fecha_inicio <= hoy).
 */
function calculateModuloActual(modulos: Array<Record<string, unknown>>): number {
  if (!modulos || modulos.length === 0) return 0

  const hoy = new Date()
  hoy.setHours(23, 59, 59, 999)

  return modulos.filter((m) => {
    if (!m.fecha_inicio) return false
    const inicio = new Date(String(m.fecha_inicio) + "T00:00:00")
    return inicio <= hoy
  }).length
}

/**
 * Deriva el estado del curso basado en las fechas de los módulos
 * como fallback si el backend no tiene un estado explícito.
 */
function mapEstadoCurso(
  estado: "pendiente" | "confirmado" | "en_progreso" | "completado" | "cancelado" | undefined,
  modulos?: Array<Record<string, unknown>>
): "en_progreso" | "pendiente" | "completado" {
  // Si el backend tiene un estado explícito no pendiente, usarlo
  if (estado && estado !== "pendiente") {
    const mapping: Record<string, "en_progreso" | "pendiente" | "completado"> = {
      pendiente: "pendiente",
      confirmado: "en_progreso",
      en_progreso: "en_progreso",
      completado: "completado",
      cancelado: "pendiente",
    }
    return mapping[estado] || "pendiente"
  }

  // Derivar de módulos si no hay estado explícito
  if (modulos && modulos.length > 0) {
    const hoy = new Date()
    hoy.setHours(23, 59, 59, 999)

    const todosFinalizados = modulos.every((m) => {
      if (!m.fecha_fin) return false
      return new Date(String(m.fecha_fin) + "T23:59:59") < hoy
    })

    if (todosFinalizados) return "completado"

    const algunoIniciado = modulos.some((m) => {
      if (!m.fecha_inicio) return false
      return new Date(String(m.fecha_inicio) + "T00:00:00") <= hoy
    })

    if (algunoIniciado) return "en_progreso"
  }

  return "pendiente"
}

// ============================================================================
// SERVICIO DE CURSOS
// ============================================================================

export const cursosService = {
  async inscribirEstudianteDesdePerfil(data: {
    estudiante_id: string
    curso_abierto_id: string
    pagos?: Record<string, unknown>[]
    pago_inicial?: number
    precio_inscripcion?: number
    inscripcion_cubierta?: number
    motivo_ajuste?: string
    metodo_pago?: string
    sin_registro_financiero?: boolean
    archivo_comprobante_url?: string
  }) {
    const response = await api.post("/academic/matriculas/inscribir-desde-perfil", data)
    return response.data
  },

  async getCursosAbiertosParaInscripcion(params?: Record<string, string | number | boolean>) {
    const response = await api.get("/cursos-abiertos", { params })
    return response.data
  },

  async getCursosAbiertosGestion(params?: Record<string, string | number | boolean>): Promise<CursoAbierto[]> {
    const response = await api.get<{ data: CursoAbierto[] }>("/academic/cursos-abiertos", { params })
    return response.data.data
  },

  /**
   * Obtener lista de cursos abiertos con filtros y paginación
   */
  async getCursos(
    filters?: CursoFilters,
    page: number = 1
  ): Promise<CursosResponse> {
    const params: Record<string, string | number> = {
      per_page: filters?.per_page || 15,
      page,
    }

    if (filters?.search) {
      params.buscar = filters.search
    }
    if (filters?.modalidad) {
      params.modalidad = filters.modalidad
    }
    if (filters?.ciudad) {
      params.ciudad = filters.ciudad
    }
    if (filters?.ciudad_id) {
      params.ciudad_id = filters.ciudad_id
    }
    if (filters?.estado) {
      params.estado = filters.estado
    }
    if (filters?.catalogo_curso_id) {
      params.catalogo_curso_id = filters.catalogo_curso_id
    }
    if (filters?.dias_desde_inicio) {
      params.dias_desde_inicio = filters.dias_desde_inicio
    }
    if (filters?.fecha_desde) {
      params.fecha_desde = filters.fecha_desde
    }
    if (filters?.fecha_hasta) {
      params.fecha_hasta = filters.fecha_hasta
    }

    const response = await api.get<{
      data: CursoAbierto[]
      meta: {
        current_page: number
        last_page: number
        per_page: number
        total: number
        conteos_estado?: CursosConteosEstado
      }
    }>(
      "/academic/cursos-abiertos",
      { params }
    )

    const cursosTransformados = response.data.data.map(transformCursoAbiertoToCurso)

    return {
      data: cursosTransformados,
      meta: response.data.meta,
    }
  },

  /**
   * Obtener detalles de un curso específico
   */
  async getCursoById(id: string): Promise<Curso> {
    const response = await api.get<{ data: CursoAbierto }>(
      `/academic/cursos-abiertos/${id}`
    )

    return transformCursoAbiertoToCurso(response.data.data)
  },

  /**
   * Obtener detalles de un curso abierto sin transformar (para edición)
   */
  async getCursoAbiertoById(id: string): Promise<CursoAbierto> {
    const response = await api.get<{ data: CursoAbierto }>(
      `/academic/cursos-abiertos/${id}`
    )

    return response.data.data
  },

  /**
   * Sincronizar clases y horarios de un curso abierto
   */
  async sincronizarClasesCurso(
    id: string,
    clases: Array<{
      id?: string
      fecha_clase: string
      hora_inicio: string
      hora_fin: string
      modulo_id?: string
    }>
  ): Promise<{ message: string; data: Array<Record<string, unknown>> }> {
    const response = await api.put<{ message: string; data: Array<Record<string, unknown>> }>(
      `/academic/cursos-abiertos/${id}/clases`,
      { clases }
    )
    return response.data
  },

  /**
   * Obtener detalles públicos de un curso abierto para matrícula directa (sin autenticación)
   */
  async getCursoPublico(id: string): Promise<CursoAbierto> {
    const response = await api.get<{ data: CursoAbierto }>(
      `/cursos-abiertos/${id}/publico`
    )

    return response.data.data
  },

  /**
   * GET /api/cursos-publicos
   * Cartelera pública informativa de cursos por iniciar o recién iniciados (máx. 14 días)
   */
  async getCarteleraPublica(diasDesdeInicio: number = 14): Promise<CursoPublicoCartelera[]> {
    const response = await api.get<{ data: CursoPublicoCartelera[] }>(
      "/cursos-publicos",
      { params: { dias_desde_inicio: diasDesdeInicio } }
    )
    return response.data.data ?? []
  },

  /**
   * Obtener notas para calcular módulo actual
   */
  async getNotasCurso(cursoId: string): Promise<Nota[]> {
    const response = await api.get<{ data: Nota[] }>(
      `/academic/cursos-abiertos/${cursoId}/notas`
    )

    return response.data.data
  },

  /**
   * Guardar preferencia de modalidad para un curso (localStorage)
   */
  setModalidadCurso(cursoId: string, modalidad: "presencial" | "virtual") {
    localStorage.setItem(`curso_${cursoId}_modalidad`, modalidad)
  },

  /**
   * Guardar preferencia de ciudad para un curso (localStorage)
   */
  setCiudadCurso(cursoId: string, ciudad: string) {
    localStorage.setItem(`curso_${cursoId}_ciudad`, ciudad)
  },

  // ========================================================================
  // MÉTODOS DE CATÁLOGOS
  // ========================================================================

  /**
   * GET /api/academic/catalogos-cursos
   * Listar catálogos de cursos
   */
  async getCatalogos(
    search?: string,
    page: number = 1,
    extraParams?: Record<string, string | number>
  ): Promise<CatalogoCursoResponse> {
    const params: Record<string, string | number> = {
      per_page: 15,
      page,
      ...extraParams,
    }

    if (search) {
      params.buscar = search
    }

    const response = await api.get<CatalogoCursoResponse>(
      "/catalogo-cursos",
      { params }
    )

    return response.data
  },

  /**
   * GET /api/academic/catalogos-cursos/{id}
   * Obtener detalles de un catálogo
   */
  async getCatalogoById(id: string): Promise<CatalogoCurso> {
    const response = await api.get<{ data: CatalogoCurso }>(
      `/academic/catalogos-cursos/${id}`
    )

    return response.data.data
  },

  /**
   * POST /api/academic/catalogos-cursos
   * Crear nuevo catálogo de curso
   */
  async crearCatalogo(data: {
    programa_id?: string
    nombre: string
    descripcion?: string
    creditos?: number
    horas_totales?: number
    modulos_default?: number
    es_activo?: boolean
    categoria?: "regular" | "taller" | "personalizado"
    imagen?: string
  }): Promise<CatalogoCurso> {
    const response = await api.post<{ data: CatalogoCurso; message: string }>(
      "/academic/catalogos-cursos",
      data
    )

    return response.data.data
  },

  /**
   * PUT /api/academic/catalogos-cursos/{id}
   * Actualizar catálogo
   */
  async actualizarCatalogo(
    id: string,
    data: Partial<CatalogoCurso>
  ): Promise<CatalogoCurso> {
    const response = await api.put<{ data: CatalogoCurso; message: string }>(
      `/academic/catalogos-cursos/${id}`,
      data
    )

    return response.data.data
  },

  /**
   * DELETE /api/academic/catalogos-cursos/{id}
   * Eliminar catálogo
   */
  async eliminarCatalogo(id: string): Promise<void> {
    await api.delete(`/academic/catalogos-cursos/${id}`)
  },

  // ========================================================================
  // MÉTODOS DE CURSOS ABIERTOS (CREAR INSTANCIAS)
  // ========================================================================

  /**
   * POST /api/academic/cursos-abiertos
   * Crear nueva instancia de curso (Curso Abierto)
   */
  async crearCursoAbierto(data: {
    catalogo_curso_id: string
    nombre_instancia: string
    semestre?: string
    fecha_inicio: string
    fecha_fin: string
    hora_inicio?: string
    hora_fin?: string
    capacidad_maxima: number
    docente_id?: string
    es_activo?: boolean
    observaciones?: string
    modalidad?: "presencial" | "virtual"
    ciudad_id?: string | number
    precio_base?: number
    precio_matricula?: number
    dias_semana?: number[]
    modulos?: { nombre?: string; fecha_inicio?: string; fecha_fin?: string }[]
    clases?: { id?: string; fecha_clase: string; hora_inicio?: string; hora_fin?: string; modulo_id?: string }[]
  }): Promise<CursoAbierto> {
    const response = await api.post<{ data: CursoAbierto; message: string }>(
      "/academic/cursos-abiertos",
      data
    )

    return response.data.data
  },

  /**
   * PUT /api/academic/cursos-abiertos/{id}
   * Actualizar curso abierto
   */
  async actualizarCursoAbierto(
    id: string,
    data: Record<string, unknown>
  ): Promise<CursoAbierto> {
    const response = await api.put<{ data: CursoAbierto; message: string }>(
      `/academic/cursos-abiertos/${id}`,
      data
    )

    return response.data.data
  },

  /**
   * DELETE /api/academic/cursos-abiertos/{id}
   * Eliminar curso abierto
   */
  async eliminarCursoAbierto(id: string): Promise<void> {
    await api.delete(`/academic/cursos-abiertos/${id}`)
  },

  // ========================================================================
  // MÉTODOS DE HORARIOS
  // ========================================================================

  /**
   * GET /api/academic/horarios?curso_abierto_id=...
   * Obtener horarios de un curso abierto
   */
  async getHorariosCurso(cursoAbiertoId: string): Promise<Horario[]> {
    const response = await api.get<HorarioResponse>("/academic/horarios", {
      params: { curso_abierto_id: cursoAbiertoId },
    })

    return response.data.data
  },

  /**
   * POST /api/academic/horarios
   * Crear nuevo horario
   */
  async crearHorario(data: {
    curso_abierto_id: string
    dia: number // 1-7
    hora_inicio: string // HH:mm
    hora_fin: string // HH:mm
    aula?: string
  }): Promise<Horario> {
    const response = await api.post<{ data: Horario; message: string }>(
      "/academic/horarios",
      data
    )

    return response.data.data
  },

  /**
   * PUT /api/academic/horarios/{id}
   * Actualizar horario
   */
  async actualizarHorario(id: string, data: Partial<Horario>): Promise<Horario> {
    const response = await api.put<{ data: Horario; message: string }>(
      `/academic/horarios/${id}`,
      data
    )

    return response.data.data
  },

  /**
   * DELETE /api/academic/horarios/{id}
   * Eliminar horario
   */
  async eliminarHorario(id: string): Promise<void> {
    await api.delete(`/academic/horarios/${id}`)
  },

  // ========================================================================
  // MÉTODOS DE MATRÍCULAS
  // ========================================================================

  /**
   * GET /api/academic/cursos-abiertos/{id}/matriculas
   * Obtener matrículas de un curso abierto
   */
  async getMatriculasCurso(cursoAbiertoId: string): Promise<MatriculaDetallada[]> {
    const response = await api.get<{ data: MatriculaDetallada[] }>(
      `/academic/cursos-abiertos/${cursoAbiertoId}/matriculas`
    )
    return response.data.data || []
  },

  async getMatriculasCursoPaginadas(cursoAbiertoId: string, page = 1, buscar = "", perPage = 15): Promise<MatriculasCursoResponse> {
    const response = await api.get<MatriculasCursoResponse>(`/academic/cursos-abiertos/${cursoAbiertoId}/matriculas`, {
      params: { page, per_page: perPage, buscar: buscar || undefined },
    })
    return response.data
  },

  // ========================================================================
  // MÉTODOS DE MÓDULOS
  // ========================================================================

  /**
   * GET /api/academic/cursos-abiertos/{id}/modulos
   * Obtener módulos de un curso abierto
   */
  async getModulosCurso(cursoAbiertoId: string): Promise<Record<string, unknown>[]> {
    const response = await api.get(`/academic/modulos`, {
      params: { curso_abierto_id: cursoAbiertoId },
    })
    return response.data.data || []
  },

  async getModulosPorCurso(cursoAbiertoId: string): Promise<Record<string, unknown>[]> {
    return this.getModulosCurso(cursoAbiertoId)
  },

  /**
   * PUT /api/academic/modulos/{id}
   * Actualizar módulo
   */
  async actualizarModulo(id: string, data: Record<string, unknown>): Promise<Record<string, unknown>> {
    const response = await api.put(`/academic/modulos/${id}`, data)
    return response.data.data
  },

  // ========================================================================
  // REGISTRATIONS Y UPLOAD
  // ========================================================================

  /**
   * POST /api/academic/upload/comprobante
   * Subir imagen de comprobante
   */
  async uploadComprobante(file: File): Promise<{ url: string }> {
    const form = new FormData()
    form.append('archivo', file)
    const response = await apiMultipart.post('/upload/comprobante', form)
    return response.data.data
  },

  async uploadSolicitudArchivo(id: string, tipo: "cedula" | "comprobante", file: File) {
    const form = new FormData()
    form.append("archivo", file)
    const response = await apiMultipart.post(`/academic/solicitudes-inscripcion/${id}/${tipo}`, form)
    return response.data
  },

  /**
   * POST /api/academic/registrations
   * Enviar solicitud de matrícula
   */
  async crearSolicitudInscripcion(formData: FormData): Promise<Record<string, unknown>> {
    const response = await apiMultipart.post('/registrations', formData)
    return response.data
  },

  /**
   * GET /api/academic/solicitudes-inscripcion/cursos-con-solicitudes
   * Obtener solo cursos abiertos que tienen estudiantes/solicitudes según contexto
   */
  async getCursosConSolicitudes(params?: {
    categoria?: string
    estado?: string
    ciudad_id?: number | string
    fecha_desde?: string
    fecha_hasta?: string
  }): Promise<{ data: { id: string; nombre: string; nombre_simple: string; catalogo_id: string | null; ciudad_id: number | null; ciudad_nombre: string | null; es_personalizado: boolean }[] }> {
    const response = await api.get('/academic/solicitudes-inscripcion/cursos-con-solicitudes', { params })
    return response.data
  },

  /**
   * GET /api/academic/solicitudes-inscripcion/ciudades-con-solicitudes
   * Obtener solo ciudades que tienen solicitudes según contexto
   */
  async getCiudadesConSolicitudes(params?: {
    categoria?: string
    estado?: string
    fecha_desde?: string
    fecha_hasta?: string
  }): Promise<{ data: { id: number; nombre: string }[] }> {
    const response = await api.get('/academic/solicitudes-inscripcion/ciudades-con-solicitudes', { params })
    return response.data
  },

  /**
   * POST /api/matriculas/validar-cedula
   * Valida de forma rápida si una cédula ya existe registrada en la base de datos
   */
  async validarCedulaExiste(cedula: string): Promise<boolean> {
    const response = await api.post<{ existe: boolean }>('/matriculas/validar-cedula', { cedula })
    return Boolean(response.data?.existe)
  },

  /**
   * DELETE /api/academic/matriculas/{id}
   * Elimina una matrícula y sus cuentas por cobrar asociadas
   */
  async eliminarMatricula(matriculaId: string): Promise<void> {
    await api.delete(`/academic/matriculas/${matriculaId}`)
  },

  /**
   * GET /api/academic/solicitudes-inscripcion
   * Listar solicitudes
   */
  async getSolicitudesInscripcion(params?: {
    estado?: string; per_page?: number; page?: number; categoria?: string; search?: string
    curso_abierto_id?: string; fecha_desde?: string; fecha_hasta?: string; ciudad_id?: number | string
  }): Promise<Record<string, unknown>> {
    const response = await api.get('/academic/solicitudes-inscripcion', { params })
    return response.data
  },

  /**
   * GET /api/academic/solicitudes-inscripcion/{id}
   */
  async getSolicitudInscripcionById(id: string): Promise<Record<string, unknown>> {
    const response = await api.get(`/academic/solicitudes-inscripcion/${id}`)
    return response.data.data
  },

  /**
   * POST /api/academic/solicitudes-inscripcion/{id}/validar
   */
  async aprobarSolicitudInscripcion(id: string, data?: Record<string, unknown>): Promise<Record<string, unknown>> {
    const response = await api.post(`/academic/solicitudes-inscripcion/${id}/validar`, data ?? {})
    return response.data
  },

  /**
   * POST /api/academic/solicitudes-inscripcion/{id}/rechazar
   */
  async rechazarSolicitudInscripcion(id: string, motivo?: string): Promise<Record<string, unknown>> {
    const response = await api.post(`/academic/solicitudes-inscripcion/${id}/rechazar`, { motivo_rechazo: motivo })
    return response.data
  },

  /**
   * Actualizar datos del estudiante/participante externo de una solicitud
   */
  async actualizarEstudiante(id: string, datos: { nombres?: string; apellidos?: string; correo?: string; celular?: string; cedula?: string; ocupacion?: string; direccion?: string; estado_civil?: string; ciudad?: string; edad?: number; nivel_educativo?: string }): Promise<Record<string, unknown>> {
    const response = await api.patch(`/academic/solicitudes-inscripcion/${id}/actualizar-estudiante`, datos)
    return response.data
  },

  async actualizarPago(id: string, datos: { monto_solicitado?: number; tipo_pago?: string; tipo_comprobante?: string; fecha_pago_declarada?: string }): Promise<Record<string, unknown>> {
    const response = await api.patch(`/academic/solicitudes-inscripcion/${id}/actualizar-pago`, datos)
    return response.data
  },

  async actualizarLineasPago(
    id: string,
    lineas: {
      id: string
      monto_abonado: number
      monto_ajustado?: number
      motivo_ajuste?: string
      metodos?: Array<{
        metodo_pago: string
        monto: number
        referencia_pago?: string
        comprobante_url?: string | null
      }>
    }[]
  ): Promise<Record<string, unknown>> {
    const response = await api.patch(`/academic/solicitudes-inscripcion/${id}/actualizar-lineas-pago`, { lineas })
    return response.data
  },

  async reconciliarCurso(id: string, datos: {
    curso_abierto_id: string
    lineas: { modulo_id: string | null; tipo: string; monto_abonado: number; monto_ajustado: number }[]
    permitir_sobrecupo?: boolean
  }): Promise<Record<string, unknown>> {
    const response = await api.post(`/academic/solicitudes-inscripcion/${id}/reconciliar-curso`, datos)
    return response.data
  },

  async actualizarCurso(id: string, datos: { curso_abierto_id: string; permitir_sobrecupo?: boolean }): Promise<Record<string, unknown>> {
    const response = await api.patch(`/academic/solicitudes-inscripcion/${id}/actualizar-curso`, datos)
    return response.data
  },

  async eliminarSolicitud(id: string) {
    const response = await api.delete(`/academic/solicitudes-inscripcion/${id}`)
    return response.data
  },

  async getSolicitudAdjacent(id: string, filtros: Record<string, string | undefined>) {
    const params: Record<string, string> = {}
    for (const [k, v] of Object.entries(filtros)) {
      if (v) params[k] = v
    }
    const response = await api.get<{
      prev_id: string | null; next_id: string | null; first_id: string | null
      position: number; total: number; stale: boolean; stale_estado?: string
    }>(`/academic/solicitudes-inscripcion/${id}/adjacent`, { params })
    return response.data
  },

  async exportarParticipantesCurso(id: string, formato: "csv" | "pdf" = "csv"): Promise<Blob> {
    const response = await api.get(`/academic/cursos-abiertos/${id}/exportar`, {
      params: { formato },
      responseType: "blob",
    })
    return response.data
  },

  // ========================================================================
  // NOTIFICACIONES
  // ========================================================================

  async getNotificaciones(params?: { solo_pendientes?: boolean }): Promise<NotificacionesResponse> {
    const response = await api.get<NotificacionesResponse>("/academic/notificaciones", { params })
    const data = (response.data ?? {}) as Partial<NotificacionesResponse>
    return {
      pendientes: typeof data.pendientes === "number" ? data.pendientes : 0,
      recientes: Array.isArray(data.recientes) ? data.recientes : [],
    }
  },

  async getAsistenciaPDFData(cursoAbiertoId: string): Promise<DatosAsistenciaPDF> {
    const response = await api.get<DatosAsistenciaPDF>(`/academic/cursos-abiertos/${cursoAbiertoId}/asistencia-pdf`)
    return response.data
  },

  async getClase(id: string): Promise<Record<string, unknown>> {
    const response = await api.get(`/academic/clases/${id}`)
    return response.data.data
  },

  async updateClase(id: string, data: { fecha_clase?: string; hora_inicio?: string; hora_fin?: string; instructor_id?: string }): Promise<Record<string, unknown>> {
    const response = await api.put(`/academic/clases/${id}`, data)
    return response.data
  },

  async deleteClase(id: string): Promise<void> {
    await api.delete(`/academic/clases/${id}`)
  },

  async deleteArchivoSolicitud(solicitudId: string, campo: "archivo_comprobante_url" | "archivo_cedula_url") {
    const response = await api.delete(`/academic/solicitudes-inscripcion/${solicitudId}/archivo`, {
      data: { campo },
    })
    return response.data
  },
}

export default api
