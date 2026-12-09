# Cursos de administración

El frontend usa la sesión de Talented y reenvía el token al backend configurado en
`NEXT_PUBLIC_API_URL` a través del proxy del módulo.

| Acción | API |
| --- | --- |
| Ver cursos activos y retirados, calificaciones e insignias | GET /admin/cursos |
| Ver el temario y los videos de un curso activo | GET /cursos/{id_externo} |
| Retirar o reactivar un curso con motivo de auditoría | PATCH /admin/cursos/{id}/estado |

El servicio externo registra los cursos en Talented. La API de administración
actual permite consultar sus estadísticas y controlar su disponibilidad.

## Probar con una base local

Levanta el [backend de Talented](https://github.com/SethMillan/backend-talented#cómo-levantarlo-en-local)
en una carpeta separada con Docker Compose.

```sh
git clone https://github.com/SethMillan/backend-talented.git
cd backend-talented
cp .env.example .env
```

Para una prueba local, ajusta los puertos a `API_PORT=127.0.0.1:8000` y
`POSTGRES_PORT=127.0.0.1:5432` en `.env` y usa un secreto de desarrollo
propio en `AUTH_SECRETO_DEV`.

```sh
docker compose up -d --build
docker compose exec api alembic upgrade head
curl -fsS http://127.0.0.1:8000/salud
```

En el frontend, configura `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` en
`.env.local`, arráncalo con `npm run dev` y registra una cuenta de prueba
mediante el flujo local de `/registro`. Promuévela en el backend:

```sh
docker compose exec api python -m app.modulos.admin promover cursos-admin@example.com
```

Entra de nuevo con esa cuenta en `/login` y visita `/admin/cursos`. Una base
recién migrada puede tener el listado vacío. Para poblar un curso de prueba,
sigue el [contrato de integración de cursos](https://github.com/SethMillan/backend-talented/blob/main/docs/INTEGRACION_CURSOS.md)
en el backend local y conserva su llave de servicio fuera del frontend.
