# 1. Título

Práctica 9: Contenerización y despliegue de aplicación fullstack

Estudiante: Wilmer Alexander Ruilova Merchan  
Materia: Tendencias Tecnológicas  
Docente: Marco Guaman  
Fecha: 28 de diciembre de 2026

## 2. Tiempo de duración

Desarrollo de la aplicación, configuración de Docker y comprobaciones: aproximadamente 45 minutos. Este tiempo no incluye la grabación del video.

## 3. Fundamentos

Una aplicación fullstack tiene una parte visible (frontend), una parte que aplica las reglas (backend) y una base de datos que guarda la información. En esta práctica se creó una biblioteca: una página web envía peticiones a una API hecha con Express y TypeScript, y la API guarda los libros en PostgreSQL.

Una imagen de Docker es una plantilla con la aplicación y todo lo que necesita. Un contenedor es una imagen en ejecución. El archivo `Dockerfile` indica cómo se construye la imagen.

Docker Compose describe varios contenedores en un solo archivo y los levanta con un comando. Los contenedores de una misma red se encuentran por el nombre del servicio, por eso el backend y pgAdmin se conectan al host `postgres` y no a `localhost`. Los volúmenes guardan los datos fuera del contenedor, así no se pierden al eliminarlo. pgAdmin es una aplicación web para administrar PostgreSQL.

El archivo `.env` reúne usuarios, contraseñas y puertos. Compose los entrega a cada servicio sin escribirlos dentro del código.

La construcción multi-etapa (multi-stage build) usa varios `FROM` en un mismo Dockerfile. Cada etapa puede copiar archivos de una anterior con `COPY --from` y solo la última forma la imagen final. Las herramientas para compilar no llegan a producción, lo que reduce el tamaño y deja menos programas expuestos. La compilación ocurre dentro de Docker, así que se automatiza con un solo comando y en cualquier computadora da el mismo resultado. Además, Docker guarda en caché cada paso: si no cambian los archivos `package*.json`, no vuelve a instalar las dependencias.

<img src="capturas/01-frontend.png" width="800" alt="Página de la biblioteca con la lista de libros">

Figura 1. El frontend muestra los libros guardados en PostgreSQL.

## 4. Conocimientos previos

- Usar la terminal y comandos básicos de Docker.
- Entender los métodos HTTP y el formato JSON.
- Conocer HTML, JavaScript y SQL básicos.

## 5. Objetivos a alcanzar

- Levantar PostgreSQL y pgAdmin con volúmenes y redes propias.
- Crear un backend con CRUD de una tabla y un frontend que lo use.
- Construir las imágenes y ejecutarlas como servicios de Compose.
- Aplicar un Dockerfile multi-etapa y compararlo con uno de una sola etapa.

## 6. Equipo necesario

Computadora con Windows, Docker 29.9.2, Docker Compose 5.6.1 y navegador web. En los contenedores se usaron Node 22.23.5, PostgreSQL 17.12, Nginx (`nginx:alpine`) y `dpage/pgadmin4:latest`.

## 7. Material de apoyo

Indicaciones de TAS9 en el EVA, plantilla de informe del docente y documentación oficial de Docker, PostgreSQL, pgAdmin, Express y Nginx.

## 8. Procedimiento

### Paso 1. Crear el backend

El código está en [backend/src](backend/src). Las consultas usan parámetros (`$1`, `$2`) para evitar inyección SQL.

| Método | Ruta | Acción |
|---|---|---|
| GET | `/health` | Comprobar la conexión con la base |
| GET | `/libros` | Listar |
| GET | `/libros/:id` | Consultar uno |
| POST | `/libros` | Crear |
| PUT | `/libros/:id` | Actualizar |
| DELETE | `/libros/:id` | Borrar |

La tabla se crea sola la primera vez con [db/init.sql](db/init.sql).

### Paso 2. Crear el frontend

La página [frontend/index.html](frontend/index.html) permite agregar, editar y borrar libros. Nginx la sirve y reenvía las rutas `/api` al backend, según [frontend/nginx.conf](frontend/nginx.conf). Su imagen se define en [frontend/Dockerfile](frontend/Dockerfile).

### Paso 3. Definir las variables de entorno

Se creó [.env.example](.env.example) y se copió como `.env`, que no se sube al repositorio:

```bash
cp .env.example .env
```

En el equipo ya había un PostgreSQL usando el puerto 5432, por lo que el contenedor se publicó en el 5433.

### Paso 4. Configurar los servicios

Se creó [docker-compose.yml](docker-compose.yml) con:

- Cuatro servicios: `postgres`, `pgadmin`, `backend` y `frontend`.
- Dos volúmenes: `pgdata` y `pgadmin-data`.
- Dos redes: `db-net` (base de datos, pgAdmin y backend) y `web-net` (backend y frontend). El frontend no puede llegar directamente a la base.
- Un `healthcheck` en PostgreSQL, para que los demás esperen a que la base esté lista.

El archivo [pgadmin/servers.json](pgadmin/servers.json) registra el servidor en pgAdmin automáticamente.

### Paso 5. Crear la imagen del backend

Se escribió [Dockerfile.simple](backend/Dockerfile.simple), de una sola etapa, y el [Dockerfile](backend/Dockerfile) multi-etapa:

- **`build`**: instala todas las dependencias y compila TypeScript.
- **`deps`**: instala solo las dependencias de producción.
- **`final`**: copia `node_modules` y `dist`, y ejecuta la aplicación con el usuario `node`.

La imagen base fue `node:22-alpine` por ser ligera. El archivo [.dockerignore](backend/.dockerignore) evita copiar `node_modules` y `.env`.

### Paso 6. Levantar los contenedores

```bash
docker compose up -d --build
docker compose ps
```

La aplicación queda en `http://localhost:8080`, la API en `http://localhost:3000` y pgAdmin en `http://localhost:5050`.

### Paso 7. Verificar pgAdmin

Se inició sesión con las credenciales del `.env`, se abrió el servidor **PostgreSQL TAS9** y se escribió la contraseña de la base.

<img src="capturas/02-pgadmin-conexion.png" width="800" alt="pgAdmin conectado a PostgreSQL mostrando la tabla libros">

Figura 2. pgAdmin conectado al servidor, con la base `tas9db` y la tabla `libros`.

### Paso 8. Probar el CRUD

Se ejecutó [probar-crud.sh](probar-crud.sh) desde Git Bash, sobre una base recién creada:

```bash
sh probar-crud.sh
```

La salida está en [capturas/crud.txt](capturas/crud.txt). Se obtuvieron los códigos 200, 201 y 204 en las operaciones correctas, 404 para un libro borrado y 400 para datos incorrectos. También se agregó, editó y borró un libro desde la página.

<img src="capturas/03-pgadmin-datos.png" width="800" alt="Registros de la tabla libros en pgAdmin">

Figura 3. pgAdmin muestra los cambios hechos desde la API: el libro 2 se borró y el 3 se creó y actualizó.

### Paso 9. Comprobar la persistencia

```bash
docker compose down
docker volume ls --filter name=tas9
docker compose up -d
```

Los volúmenes se conservaron y los libros seguían guardados ([capturas/persistencia.txt](capturas/persistencia.txt)).

### Paso 10. Comparar las imágenes

```bash
docker build -f backend/Dockerfile.simple -t tas9-backend:simple backend
docker images tas9-backend
```

| Medida | Una etapa | Multi-etapa |
|---|---|---|
| Tamaño en disco | 296 MB | 245 MB |
| Tamaño del contenido | 73.9 MB | 62.2 MB |
| Carpeta `/app` | 31.2 MB | 5.2 MB |
| Código fuente y TypeScript | Incluidos | No incluidos |
| Usuario | root | node |

La imagen base `node:22-alpine` ocupa 239 MB, por eso la diferencia se nota sobre todo en la carpeta de la aplicación. Los datos están en [capturas/estado.txt](capturas/estado.txt).

## 9. Resultados

| Comprobación | Resultado |
|---|---|
| Servicios | Los cuatro contenedores en ejecución |
| Redes y volúmenes | `tas9_db-net`, `tas9_web-net`, `tas9_pgdata` y `tas9_pgadmin-data` creados |
| Conexión de pgAdmin | Correcta con el host `postgres` |
| Conexión del backend | `/health` responde `baseDeDatos: conectada` |
| CRUD | Crear, leer, actualizar y borrar funcionan desde la API y la página |
| Persistencia | Los datos se mantienen después de `docker compose down` |
| Multi-etapa | Imagen 51 MB más pequeña y sin herramientas de desarrollo |

La práctica permitió desplegar una aplicación completa en un entorno local con un solo comando, manteniendo los datos y separando la compilación de la ejecución.

## 10. Bibliografía

- Docker, Inc. (s. f.). *Multi-stage builds*. https://docs.docker.com/build/building/multi-stage/
- Docker, Inc. (s. f.). *Compose file reference*. https://docs.docker.com/reference/compose-file/
- Docker Official Images. (s. f.). *Postgres*. https://hub.docker.com/_/postgres
- Docker Official Images. (s. f.). *Nginx*. https://hub.docker.com/_/nginx
- pgAdmin Development Team. (s. f.). *Container deployment*. https://www.pgadmin.org/docs/pgadmin4/latest/container_deployment.html
- OpenJS Foundation. (s. f.). *Express*. https://expressjs.com/
- Guaman, M. (s. f.). *Plantilla de informe de Tendencias Tecnológicas*. https://github.com/maguaman2/informe-tendencias
