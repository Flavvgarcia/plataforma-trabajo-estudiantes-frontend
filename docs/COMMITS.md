# Bitácora de commits

Plan de integración del frontend con el backend. Cada commit deja la aplicación funcionando.

| # | Commit | Qué cambia |
| --- | --- | --- |
| 1 | `docs(config)📄` | `.env.example`, README real del proyecto y esta bitácora. |
| 2 | `refactor(api)♻️` | Proxy único `/api/[...ruta]` con lista blanca de módulos, cliente `lib/api` (petición, errores y sesión) y `API_URL` solo del servidor. Se borran los 18 proxies por sección. |
