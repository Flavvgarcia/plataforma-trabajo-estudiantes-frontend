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
| `NEXT_PUBLIC_API_URL` | URL del backend de Talented. |

## Cómo se conecta con el backend

El navegador nunca llama directo al backend: cada sección tiene un *route handler* de Next.js que reenvía la petición al backend con el token del usuario. Así no hace falta configurar CORS.

El token de sesión se guarda en el navegador después de iniciar sesión y se manda como `Authorization: Bearer <token>`.

## Roles y pantallas

| Rol | Pantallas |
| --- | --- |
| Estudiante | Inicio, Vacantes, Detalle de vacante con brechas, Mis cursos, Mis insignias, Mis CVs, Empresas y reseñas, Autoconocimiento, Mi perfil |
| Empresa (reclutador) | Inicio, Resumen, Vacantes, Candidatos, Reseñas, Perfil de empresa |
| Administrador | Inicio, Dashboard, Usuarios, Moderación, Cursos, Revisión de vacantes, Auditoría |

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Compila para producción. |
| `npm run start` | Sirve la compilación de producción. |
| `npm run lint` | Revisa el código con ESLint. |

## Convención de commits

Conventional Commits con emoji, en español: `tipo(alcance)emoji: descripción`. Por ejemplo `feat(vacantes)🔎: se agregaron filtros del backend`. La bitácora está en [`docs/COMMITS.md`](docs/COMMITS.md).

## Estado del proyecto

El plan de integración con el backend se lleva commit por commit; ver [`docs/COMMITS.md`](docs/COMMITS.md).
