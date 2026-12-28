# TAS9: aplicación fullstack con Docker Compose

Biblioteca con frontend (Nginx), backend (Express + TypeScript), PostgreSQL y pgAdmin.

```bash
cp .env.example .env
docker compose up -d --build
```

| Servicio | Dirección |
|---|---|
| Aplicación | http://localhost:8080 |
| API | http://localhost:3000/libros |
| pgAdmin | http://localhost:5050 |

Las credenciales locales de ejemplo están en [.env.example](.env.example).

El informe de la práctica está en [informe.md](informe.md).
