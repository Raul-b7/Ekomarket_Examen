# EcoMarket

Tienda de productos ecológicos y sostenibles. Proyecto de la asignatura **DSY1104 Desarrollo Fullstack II** (DuocUC).

Este repositorio contiene el sistema completo:

| Carpeta     | Parte                                  | Detalle                                      |
| ----------- | -------------------------------------- | -------------------------------------------- |
| `frontend/` | React 19 + Vite + Bootstrap            | [frontend/README.md](frontend/README.md)     |
| `backend/`  | Spring Boot 3.5 + MongoDB Atlas + JWT  | [backend/README.md](backend/README.md)       |

## Descargar

```bash
git clone https://github.com/Raul-b7/Ekomarket_Examen.git
cd Ekomarket_Examen
```

## Abrir en VS Code

Abre `Ekomarket.code-workspace` (**File → Open Workspace from File…**). Verás el frontend y el backend en la misma ventana.

## Ejecutar

1. **Backend**: crea `backend/.env` a partir de `backend/.env.example` (conexión a MongoDB Atlas, JWT y usuarios de demostración) y ejecuta:

   ```bash
   cd backend
   .\mvnw.cmd spring-boot:run      # Windows
   ./mvnw spring-boot:run          # macOS / Linux
   ```

   API: `http://localhost:8080/api/v1` · Swagger: `http://localhost:8080/swagger-ui.html`

2. **Frontend** (en otra terminal):

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Sitio: `http://localhost:5173`

## Pruebas

```bash
cd frontend && npm test          # Karma + Jasmine, con cobertura
cd backend && .\mvnw.cmd test    # JUnit 5 + Mockito + MockMvc
```

## Equipo

El historial de commits de ambas partes se conserva en este repositorio.
