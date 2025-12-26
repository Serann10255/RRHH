# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.
# TalentoX 2.0 - Sistema de Gestión de Recursos Humanos

TalentoX 2.0 es una aplicación web moderna para la gestión integral de recursos humanos, desarrollada con Next.js 15 y TypeScript. La aplicación está diseñada para facilitar el reclutamiento, incorporación de empleados, gestión de nómina, formación y más.

## 🏗️ Estructura del Proyecto

La nueva arquitectura está organizada de manera modular y escalable:

```
📁 PROYECTO RAÍZ
├── 📁 src/
│   ├── 📁 core/                         # 🧩 Lógica de negocio central
│   │   ├── 📁 types/                    # Definiciones de tipos TypeScript
│   │   ├── 📁 constants/                # Constantes de la aplicación
│   │   ├── 📁 config/                   # Configuraciones
│   │   └── 📁 utils/                    # Utilidades generales
│   ├── 📁 features/                     # 🎯 Funcionalidades por módulo
│   │   ├── 📁 auth/                     # Autenticación y autorización
│   │   ├── 📁 users/                    # Gestión de usuarios y perfiles
│   │   ├── 📁 vacancies/                # Gestión de vacantes laborales
│   │   ├── 📁 onboarding/               # Incorporación de empleados
│   │   └── 📁 dashboard/                # Panel de administración
│   ├── 📁 shared/                       # 🔗 Componentes compartidos
│   │   ├── 📁 components/               # Componentes reutilizables
│   │   │   ├── 📁 ui/                   # Componentes de UI (shadcn/ui)
│   │   │   ├── 📁 layout/               # Componentes de layout
│   │   │   └── 📁 features/             # Componentes específicos
│   │   ├── 📁 hooks/                    # Hooks personalizados
│   │   └── 📁 layouts/                  # Layouts de la aplicación
│   ├── 📁 services/                     # 🔧 Servicios externos
│   │   ├── 📁 database/                 # Conexiones y queries de DB
│   │   └── 📁 ai/                       # Servicios de IA (Genkit)
│   └── 📁 app/                          # 🚀 App Router de Next.js
├── 📁 docs/                             # 📚 Documentación
└── 📁 public/                           # 🎨 Assets públicos
```

## 🎯 Alias de Importación

Para facilitar el desarrollo, se han configurado alias de importación:

```typescript
// Alias disponibles en tsconfig.json
"@/*"           // ./src/*
"@/core/*"      // ./src/core/*
"@/shared/*"    // ./src/shared/*
"@/features/*"  // ./src/features/*
"@/services/*"  // ./src/services/*
"@/components/*" // ./src/shared/components/*
"@/ui/*"        // ./src/shared/components/ui/*
"@/layouts/*"   // ./src/shared/layouts/*
"@/utils/*"     // ./src/core/utils/*
"@/types/*"     // ./src/core/types/*
"@/constants/*" // ./src/core/constants/*
```

### Ejemplos de uso:
```typescript
// Antes (estructura antigua)
import { Button } from "@/components/ui/button";
import { User } from "@/lib/definitions";

// Después (nueva estructura)
import { Button } from "@/ui/button";
import { User } from "@/types";
```

## 🚀 Funcionalidades Principales

### 🔐 Autenticación (`/features/auth`)
- Sistema de login y registro
- Gestión de sesiones con JWT
- Protección de rutas

### 👥 Gestión de Usuarios (`/features/users`)
- Perfiles de empleados y candidatos
- Datos personales y documentación
- Estados de empleados (proceso, aprobado, contratado, etc.)

### 💼 Vacantes (`/features/vacancies`)
- Publicación y gestión de vacantes
- Sistema de recomendaciones con IA
- Matching de candidatos

### 🎯 Incorporación (`/features/onboarding`)
- Proceso de incorporación de nuevos empleados
- Gestión de documentos
- Asignación de recursos

### 📊 Dashboard (`/features/dashboard`)
- Panel de control administrativo
- Métricas y reportes
- Gestión integral de RRHH

## 🛠️ Tecnologías Utilizadas

### Frontend
- **Next.js 15** - Framework de React con App Router
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Framework de CSS utility-first
- **shadcn/ui** - Librería de componentes
- **Lucide React** - Iconografía

### Backend & Database
- **PostgreSQL** - Base de datos principal
- **Next.js API Routes** - Endpoints del backend

### IA & Machine Learning
- **Google Genkit** - Framework de IA generativa
- **Google AI** - Servicios de inteligencia artificial

### Herramientas de Desarrollo
- **ESLint** - Linter de código
- **PostCSS** - Procesador de CSS
- **bcryptjs** - Encriptación de contraseñas
- **Zod** - Validación de esquemas

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- PostgreSQL
- npm/yarn/pnpm

### Pasos de instalación

1. **Clonar el repositorio**
```bash
git clone [url-del-repositorio]
cd Talentox2.0
```

2. **Instalar dependencias**
```bash
npm install
# o
yarn install
# o
pnpm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env.local
# Configurar las variables según tu entorno
```

4. **Configurar base de datos**
```bash
# Ejecutar los scripts SQL proporcionados
psql -U usuario -d talentox < create_datos_personales_table_fixed.sql
```

5. **Ejecutar en modo desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en [http://localhost:9002](http://localhost:9002)

## 📝 Scripts Disponibles

```bash
# Desarrollo con Turbopack
npm run dev

# Desarrollo del servicio de IA
npm run genkit:dev
npm run genkit:watch

# Construcción para producción
npm run build

# Iniciar en producción
npm start

# Linting
npm run lint

# Verificación de tipos
npm run typecheck
```

## 🏃‍♂️ Guía de Desarrollo

### Crear un nuevo feature
1. Crear carpeta en `/src/features/[nombre-feature]`
2. Estructura recomendada:
   ```
   /features/mi-feature/
   ├── components/     # Componentes específicos del feature
   ├── api/           # Servicios y lógica del backend
   ├── hooks/         # Hooks específicos (opcional)
   └── types/         # Tipos específicos (opcional)
   ```

### Agregar nuevos componentes UI
- Usar `shadcn/ui` para componentes base: `npx shadcn@latest add [component]`
- Personalizar en `/src/shared/components/ui/`

### Gestión de estado
- Usar React hooks nativos para estado local
- Context API para estado compartido entre componentes
- Server actions para interacciones con servidor

## 📋 Convenciones de Código

### Nomenclatura
- **Archivos**: kebab-case (`user-profile.tsx`)
- **Componentes**: PascalCase (`UserProfile`)
- **Funciones**: camelCase (`getUserData`)
- **Constantes**: UPPER_SNAKE_CASE (`API_BASE_URL`)

### Estructura de archivos
- Un componente por archivo
- Exportación por defecto para componentes principales
- Exportaciones nombradas para utilidades

### Imports
- Usar alias de importación configurados
- Agrupar imports: externos → internos → relativos

## 🔧 Configuración de Herramientas

### TypeScript
- Configuración estricta habilitada
- Path mapping para alias de importación
- Verificación de tipos automática

### Tailwind CSS
- Configuración personalizada en `tailwind.config.ts`
- Tema dark/light configurado
- Componentes CSS personalizados en `globals.css`

## 📚 Documentación Adicional

- [Blueprint del Proyecto](./docs/blueprint.md) - Visión general y arquitectura
- [Guía de Componentes UI](./docs/ui-components.md) - Documentación de componentes
- [API Reference](./docs/api-reference.md) - Documentación de endpoints
- [Guía de Despliegue](./docs/deployment.md) - Instrucciones de producción

## 🤝 Contribución

1. Hacer fork del proyecto
2. Crear rama para feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit de cambios (`git commit -m 'feat: agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📞 Soporte

Para dudas o problemas:
- Crear issue en el repositorio
- Contactar al equipo de desarrollo
- Revisar documentación en `/docs`

## 📄 Licencia

Este proyecto está bajo licencia [tipo de licencia] - ver archivo `LICENSE` para detalles.

---

**Desarrollado con ❤️ por el equipo de TalentoX**
