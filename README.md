# 🚀 LogiTrack - Sistema de Seguimiento de Paquetes

LogiTrack es una aplicación full-stack para el seguimiento de paquetes en tiempo real, con un frontend moderno en **React + Vite** y un backend robusto en **Go** con arquitectura limpia.

---

## 📋 Características

### Frontend (React + Vite)
- ⚡ Desarrollo ultrarrápido con Vite
- 🎨 Interfaz moderna con Tailwind CSS
- 📱 Diseño responsivo para todos los dispositivos
- 🗺️ Mapa interactivo con Leaflet para seguimiento en tiempo real
- 📊 Línea de tiempo visual del estado del paquete
- ✅ Validación de formularios con Zod y React Hook Form
- 🎭 Animaciones fluidas con Framer Motion

### Backend (Go - Golang)
- 🏗️ Arquitectura Clean con separación de responsabilidades
- 📦 Principios SOLID aplicados
- 🗃️ Base de datos SQLite embebida
- 🔐 Validaciones de estado (`CREADO → EN_TRANSITO → ENTREGADO`)
- 📝 Logging estructurado con Zerolog
- 🌐 CORS configurado para desarrollo
- 🚀 API RESTful con Gin Framework

---

## 🛠️ Requisitos del Sistema

### Backend (Go)
- Go 1.21 o superior
- Git

### Frontend (React)
- Node.js 18.0 o superior
- npm o yarn

---

## ⚙️ Instalación y Configuración

### Paso 1: Clonar el Repositorio
```bash
git clone <url-del-repositorio>
cd logitrack
```

### Paso 2: Configurar el Backend (Go)

Navegar a la carpeta backend:

cd backend

Instalar dependencias de Go:

go mod tidy

Configurar variables de entorno (opcional) creando un archivo .env:

ENV=development

PORT=3000

DB_PATH=logitrack.db

LOG_LEVEL=info


### Paso 3: Configurar el Frontend (React)

Navegar a la carpeta frontend:

cd frontend

Instalar dependencias de Node.js:

npm install

o si usas yarn:

yarn install


Principales dependencias:

React + TypeScript

Tailwind CSS

React Router DOM

Leaflet (mapas)

Framer Motion (animaciones)

React Hook Form + Zod (formularios)


📡 Endpoints de la API

Paquetes

POST /api/paquetes - Crear nuevo paquete

GET /api/paquetes - Listar todos los paquetes

GET /api/paquetes/{id} - Obtener paquete específico

PUT /api/paquetes/{id}/estado - Actualizar estado

DELETE /api/paquetes/{id} - Eliminar paquete

ejemplo:
# Crear paquete
curl -X POST http://localhost:3000/api/paquetes \
  -H "Content-Type: application/json" \
  -d '{"recipientName": "Juan Pérez", "address": "Av. Principal 123, Lima"}'

# Listar paquetes
curl http://localhost:3000/api/paquetes

# Actualizar estado
curl -X PUT http://localhost:3000/api/paquetes/{id}/estado \
  -H "Content-Type: application/json" \
  -d '{"status": "EN_TRANSITO"}'


Flujo de la Aplicación

Crear paquete → http://localhost:5173/

Ingresa nombre del destinatario y dirección

El estado inicial será CREADO

Listar paquetes → Misma página principal

Verás todos los paquetes creados

Puedes cambiar su estado (CREADO → EN_TRANSITO → ENTREGADO)

Seguimiento detallado → http://localhost:5173/track-delivery/{id}

Haz clic en cualquier paquete de la lista

Verás mapa interactivo, línea de tiempo e información detallada