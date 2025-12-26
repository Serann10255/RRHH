# Arquitectura y Estructura del Proyecto TalentoX 2.0

## Organización del Código

### 🏗️ Principios de Arquitectura

El proyecto sigue una **arquitectura modular por features** (Feature-Based Architecture) que facilita:

- ✅ **Escalabilidad**: Cada módulo puede crecer independientemente
- ✅ **Mantenibilidad**: Código organizado por funcionalidad de negocio
- ✅ **Reutilización**: Componentes y utilidades compartidas
- ✅ **Separación de responsabilidades**: Lógica separada por capas

### 📁 Estructura Detallada

```bash
src/
├── core/                    # 🧩 NÚCLEO - Lógica transversal
│   ├── types/               # Definiciones de tipos globales
│   │   ├── index.ts         # Tipos principales (User, Vacancy, etc.)
│   │   └── bcryptjs.d.ts    # Tipos de librerías externas
│   ├── constants/           # Valores constantes
│   │   └── placeholder-images.* # Imágenes de ejemplo
│   ├── config/              # Configuraciones de la app
│   └── utils/               # Utilidades generales
│       └── index.ts         # Helpers como cn(), validators, etc.
│
├── features/                # 🎯 CARACTERÍSTICAS - Por módulo de negocio
│   ├── auth/                # 🔐 Autenticación
│   │   ├── components/      # UI específica de auth
│   │   └── api/            # Servicios de autenticación
│   ├── users/               # 👥 Gestión de usuarios
│   │   ├── components/      # Formularios, perfiles, listas
│   │   └── api/            # CRUD usuarios, datos personales
│   ├── vacancies/           # 💼 Gestión de vacantes
│   │   └── components/      # Lista vacantes, formularios
│   ├── onboarding/          # 🎯 Incorporación empleados
│   │   ├── components/      # Flujo de incorporación
│   │   └── pages/          # Páginas específicas
│   └── dashboard/           # 📊 Panel administrativo
│       ├── components/      # Widgets, métricas
│       └── pages/          # Páginas del dashboard
│
├── shared/                  # 🔗 COMPARTIDO - Recursos reutilizables
│   ├── components/          # Componentes transversales
│   │   ├── ui/             # 🎨 Componentes base (shadcn/ui)
│   │   ├── layout/         # 📐 Header, Footer, Navigation
│   │   └── features/       # 🧩 Componentes de funcionalidades
│   ├── hooks/              # 🪝 React hooks personalizados
│   └── layouts/            # 📄 Plantillas de página
│
├── services/               # 🔧 SERVICIOS - Conexiones externas  
│   ├── database/           # 🗄️ Base de datos
│   │   ├── connection.ts   # Configuración de conexión
│   │   ├── data.ts        # Datos mock/semilla
│   │   └── migrations.ts  # Scripts de migración
│   └── ai/                # 🤖 Servicios de IA
│       ├── genkit.ts      # Configuración Genkit
│       └── flows/         # Flujos de IA (recomendaciones)
│
└── app/                   # 🚀 NEXT.JS APP ROUTER
    ├── layout.tsx         # Layout raíz
    ├── page.tsx          # Página principal
    ├── globals.css       # Estilos globales
    ├── (auth)/           # Grupo de rutas de autenticación
    ├── dashboard/        # Rutas administrativas
    └── api/             # Endpoints de API
```

## 🎯 Convenciones de Naming

### Archivos y Carpetas
```bash
# Archivos de componentes
user-profile.tsx         # kebab-case para archivos
UserProfile.tsx          # PascalCase solo si exporta componente

# Páginas (App Router)
page.tsx                 # Archivo especial de Next.js
layout.tsx              # Archivo especial de Next.js
loading.tsx             # Archivo especial de Next.js

# API Routes
route.ts                # Archivo especial de Next.js
```

### Componentes y Funciones
```typescript
// Componentes React - PascalCase
export function UserProfile() {}
export const LoginForm = () => {}

// Funciones utilitarias - camelCase  
export function validateEmail() {}
export const formatCurrency = () => {}

// Constantes - UPPER_SNAKE_CASE
export const API_BASE_URL = 'https://...'
export const MAX_FILE_SIZE = 5000000
```

## 🔄 Flujo de Datos

### 1. Flujo de Autenticación
```
Login Page → Auth API → Database → JWT Token → Protected Routes
```

### 2. Flujo de Gestión de Usuarios
```
User Form → Validation → Users API → Database → UI Update
```

### 3. Flujo de Recomendaciones IA
```
User Profile → AI Service → Genkit → Google AI → Suggested Vacancies
```

## 📦 Gestión de Dependencias

### Core Dependencies
```json
{
  "next": "15.3.3",           // Framework principal
  "react": "^18.3.1",         // UI Library  
  "typescript": "^5",         // Tipado estático
  "tailwindcss": "^3.4.1"     // CSS Framework
}
```

### UI & Design System
```json
{
  "@radix-ui/react-*": "^1.*", // Componentes primitivos
  "lucide-react": "^0.475.0",  // Iconografía
  "class-variance-authority": "^0.7.1", // Variants CSS
  "tailwind-merge": "^3.0.1"   // Merge de clases CSS
}
```

### Backend & Database
```json
{
  "pg": "^8.11.0",            // PostgreSQL client
  "bcryptjs": "^2.4.3",       // Hashing de passwords
  "jsonwebtoken": "^9.0.0",   // JWT tokens
  "zod": "^3.24.2"            // Validación de esquemas
}
```

### AI & Machine Learning  
```json
{
  "@genkit-ai/googleai": "^1.14.1",  // Genkit con Google AI
  "@genkit-ai/next": "^1.14.1",      // Integración con Next.js
  "genkit": "^1.14.1"                // Core Genkit
}
```

## 🔒 Patrones de Seguridad

### Autenticación
- JWT tokens para sesiones
- Bcrypt para hashing de passwords
- Server-side validation con Zod

### Autorización  
- Route protection en middleware
- Role-based access control (RBAC)
- Protected API endpoints

### Validación de Datos
```typescript
// Ejemplo de esquema Zod
const UserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2)
})
```

## 🚀 Performance & Optimización

### Next.js Features Utilizadas
- **App Router**: Routing moderno con React 18
- **Server Components**: Rendering del lado del servidor
- **Server Actions**: Mutaciones sin API routes
- **Image Optimization**: Componente Image optimizado
- **Font Optimization**: Carga optimizada de fuentes

### Bundling & Build
- **Turbopack**: Bundler ultra-rápido para desarrollo
- **Tree Shaking**: Eliminación de código no usado
- **Code Splitting**: División automática de bundles
- **Static Generation**: Pre-rendering de páginas estáticas

## 🧪 Testing Strategy (Recomendado)

### Estructura de Tests
```bash
src/
├── __tests__/          # Tests globales
├── features/
│   └── auth/
│       ├── __tests__/  # Tests específicos del feature
│       └── components/
└── shared/
    └── components/
        └── __tests__/  # Tests de componentes compartidos
```

### Tipos de Tests
1. **Unit Tests**: Componentes individuales
2. **Integration Tests**: Flujos completos  
3. **E2E Tests**: Funcionalidad end-to-end
4. **API Tests**: Endpoints del backend

## 📈 Escalabilidad

### Horizontal Scaling
- Componentes modulares y reutilizables
- Features independientes entre sí
- API stateless con JWT

### Vertical Scaling  
- Lazy loading de componentes
- Infinite scroll en listas grandes
- Optimistic updates en UI

### Database Scaling
- Indexación optimizada
- Connection pooling
- Prepared statements

## 🔄 CI/CD Pipeline (Recomendado)

```yaml
# .github/workflows/main.yml
name: Deploy
on: [push]
jobs:
  build:
    - Checkout code
    - Setup Node.js  
    - Install dependencies
    - Run linting
    - Run tests
    - Build application
    - Deploy to production
```

---

Esta documentación debe actualizarse conforme el proyecto evolucione. Mantener la consistencia arquitectónica es clave para la escalabilidad a largo plazo.