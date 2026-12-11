# Talented · Frontend

Sitio web adaptable a móvil que conecta a estudiantes y recién egresados con vacantes y residencias profesionales, les dice qué les falta para calificar y les ayuda a cerrar esa brecha.

Este repositorio es la interfaz. Toda la información (cuentas, perfiles, vacantes, coincidencias, cursos, reseñas, auditoría) vive en el backend: [backend-talented](https://github.com/SethMillan/backend-talented).

## Tecnologías

- **Next.js 16** (App Router) con **React 19** y **TypeScript**.
- **Tailwind CSS 4** y módulos CSS; los colores y medidas de la marca están en `styles/tokens.css`.
- **lucide-react** para íconos.

## Cómo levantarlo

Requisitos: Node.js 20 o superior y el backend corriendo (por defecto en `http://localhost:8000`, ver su README).

```bash
git clone https://github.com/Flavvgarcia/plataforma-trabajo-estudiantes-frontend.git
cd plataforma-trabajo-estudiantes-frontend
cp .env.example .env.local      # en Windows: copy .env.example .env.local
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

### Variables de entorno

| Variable | Para qué sirve |
| --- | --- |
| `API_URL` | URL del backend de Talented. Solo la lee el servidor de Next.js. Si ya tenías `NEXT_PUBLIC_API_URL`, sigue funcionando, pero conviene renombrarla. |
| `NEXT_PUBLIC_AUTH_MODO` | `neon` (por defecto) o `dev`. Ver «Inicio de sesión». |
| `NEON_AUTH_BASE_URL` | Auth URL de Neon Auth, de la misma rama de Neon que usa el backend. |
| `NEON_AUTH_COOKIE_SECRET` | Secreto de 32 caracteres o más para la cookie de sesión (`openssl rand -base64 32`). |

## Cómo se conecta con el backend

El navegador nunca llama directo al backend. Todo pasa por un solo proxy de Next.js, `app/api/[...ruta]/route.ts`: `/api/vacantes?pagina=2` se reenvía a `API_URL/vacantes?pagina=2` con el token del usuario. Así no hace falta configurar CORS y la URL del backend no se expone. El proxy solo deja pasar los módulos públicos del backend (no `/integraciones` ni la documentación).

En el código se usa el cliente de `lib/api`:

- `apiJson("/vacantes")` hace la petición, agrega el token y lanza `ApiError` con el mensaje del backend si algo falla.
- `apiFetch(ruta)` regresa la respuesta sin procesar (para PDF e imágenes).
- `obtenerToken()`, `obtenerSesion()`, `guardarSesion()` y `borrarSesion()` son el único acceso a la sesión guardada en el navegador.

## Inicio de sesión

Con `NEXT_PUBLIC_AUTH_MODO=neon` se usa **Neon Auth** (Better Auth administrado por Neon):

1. El formulario llama a Neon Auth por `/api/auth/*` (`app/api/auth/[...path]/route.ts`), del mismo dominio de la app, así que la cookie de sesión no es de terceros.
2. Con la sesión iniciada se pide el JWT a Neon Auth y se manda al backend como `Authorization: Bearer <jwt>`. El backend lo valida con las llaves públicas (JWKS) de la misma rama.
3. Si la cuenta existe en Neon Auth pero todavía no en Talented (por ejemplo, la primera vez que entra con Google), se manda a `/registro/completar` para elegir tipo de cuenta y llenar sus datos; el correo y el nombre vienen de Google.
4. El JWT dura unos 15 minutos; la app lo renueva cada 4 minutos mientras está abierta.

Google usa las credenciales compartidas de Neon Auth; `localhost` ya está permitido. Para producción hay que agregar el dominio en Neon Auth (*trusted domains*).

Con `NEXT_PUBLIC_AUTH_MODO=dev` se usa el token de desarrollo del backend: se entra solo con el correo, sin contraseña. Sirve para probar en local sin Neon Auth y la pantalla lo avisa. El backend solo lo acepta con `AUTH_MODO_DEV=true`, que debe estar apagado en producción.

## Sesión y permisos

Cada sección (`/inicio`, `/vacantes`, `/empresa/...`, `/admin/...`) pasa por `AppShell`, que usa `useGuardiaDeRol` (`lib/api/useSesion.ts`):

- Sin sesión, manda a `/login?siguiente=<ruta>` y, al iniciar sesión, regresa a esa ruta.
- Con otro rol (por ejemplo, un estudiante que abre `/admin`), manda al inicio de su rol.
- Al entrar confirma la cuenta con `GET /cuenta`; si el token expiró o la cuenta está suspendida, cierra la sesión.

El backend vuelve a validar el rol en cada endpoint, así que esta protección es de experiencia de usuario, no la única barrera.

## Roles y pantallas

| Rol | Pantallas |
| --- | --- |
| Estudiante | Inicio, Vacantes, Detalle de vacante con brechas y postulación, Mis postulaciones (con invitaciones de empresas), Mis cursos, Mis insignias, Mis CVs, Empresas y reseñas, Autoconocimiento, Mi perfil |
| Empresa (reclutador) | Inicio, Resumen, Vacantes, Candidatos (con quién se postuló e invitación a postularse si el estudiante comparte su correo), Reseñas, Perfil de empresa |
| Administrador | Inicio, Dashboard, Usuarios, Moderación, Cursos, Revisión de vacantes, Auditoría |

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Compila para producción. |
| `npm run start` | Sirve la compilación de producción. |
| `npm run lint` | Revisa el código con ESLint. |
| `npm run typecheck` | Genera los tipos de rutas y revisa TypeScript. |
| `npm test` | Pruebas con Vitest (cliente de API y proxy), en `tests/`. |

GitHub Actions (`.github/workflows/ci.yml`) corre lint, tipos, pruebas y build en cada push a `main` o `develop` y en cada pull request.

## Convención de commits

Conventional Commits con emoji, en español: `tipo(alcance)emoji: descripción`. Por ejemplo `feat(vacantes)🔎: se agregaron filtros del backend`. La bitácora está en [`docs/COMMITS.md`](docs/COMMITS.md).

## Estado del proyecto

El plan de integración con el backend se lleva commit por commit; ver [`docs/COMMITS.md`](docs/COMMITS.md).
