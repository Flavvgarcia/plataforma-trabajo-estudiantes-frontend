# Bitácora de commits

Plan de integración del frontend con el backend. Cada commit deja la aplicación funcionando.

| # | Commit | Qué cambia |
| --- | --- | --- |
| 1 | `docs(config)📄` | `.env.example`, README real del proyecto y esta bitácora. |
| 2 | `refactor(api)♻️` | Proxy único `/api/[...ruta]` con lista blanca de módulos, cliente `lib/api` (petición, errores y sesión) y `API_URL` solo del servidor. Se borran los 18 proxies por sección. |
| 3 | `feat(sesion)🔐` | Protección de rutas por rol en `AppShell` (`useGuardiaDeRol`), regreso a la página pedida tras el login y nombre real del usuario en el menú; se quitan los usuarios fijos de los layouts. |
| 4 | `feat(login)🔑` | Inicio de sesión y registro con Neon Auth (correo y contraseña, y Google) usando `@neon/auth`; el JWT se manda al backend y se renueva cada 4 minutos. El token de desarrollo queda solo con `NEXT_PUBLIC_AUTH_MODO=dev`. Cerrar sesión también cierra la de Neon Auth. |
| 5 | `feat(registro)📝` | Paso para completar el registro después de entrar con Google (`/registro/completar`), se recuerda el tipo de cuenta elegido y se pide la fecha de nacimiento del estudiante. |
| 6 | `feat(vacantes)🔎` | Vacantes con búsqueda, ubicación, modalidad y tipo filtrados en el backend, paginación con «Cargar más», cursos sugeridos en cada brecha y «Vacantes para ti» en el inicio del estudiante (`/coincidencias/recomendadas`). Se eliminan los datos de prueba y los errores se muestran con opción de reintentar. |
| 7 | `feat(empresa)🏢` | Vacantes de la empresa contra el backend: lista, detalle (con `GET /empresa/vacantes/{id}`, backend 48), publicar, editar, pausar, reanudar y retirar con confirmación. Se agregan el enlace de postulación, ciudad y estado por separado, prácticas como tipo, carreras y habilidades del catálogo (obligatorias o deseables). Se quitan el guardado en `localStorage`, el sueldo y las métricas que el backend no tiene, y los `generateStaticParams` con ids de prueba. |
| 8 | `fix(admin)🛠️` | Dashboard y Usuarios del administrador solo con datos del backend: sin datos de ejemplo, sin barras de tendencia inventadas y sin el selector de periodo que no hacía nada (las métricas son de 30 días). Si la API falla se muestra el error con «Reintentar». |
| 9 | `feat(admin)🗂️` | Revisión de vacantes del administrador conectada por completo: lista con filtros por estado, búsqueda y paginación del backend; detalle real; reactivar, pausar y retirar con motivo obligatorio; eliminar con confirmación; candidatos ordenados por coincidencia, e historial tomado de la auditoría. Los conteos salen de `/admin/metricas`. |
| 10 | `feat(admin)🏛️` | Nueva pantalla Admin › Empresas (`/admin/empresas`): lista con estado, vacantes, reseñas y reportes pendientes; verificar o quitar la verificación, y suspender o reactivar, siempre con motivo para la bitácora. |
