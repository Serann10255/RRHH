# Guía de Desarrollo - TalentoX 2.0

## 🚀 Inicio Rápido para Desarrolladores

### Configuración del Entorno Local

1. **Clonar y configurar**
   ```bash
   git clone [repo-url] talentox-2.0
   cd talentox-2.0
   npm install
   ```

2. **Variables de entorno**
   ```bash
   cp .env.example .env.local
   # Configurar según tu entorno de desarrollo
   ```

3. **Base de datos local**
   ```bash
   # Ejecutar scripts SQL incluidos
   psql -d talentox -f create_datos_personales_table_fixed.sql
   ```

## 📝 Flujo de Trabajo Recomendado

### Creando un Nuevo Feature

1. **Crear estructura base**
   ```bash
   mkdir -p src/features/mi-feature/{components,api,types}
   ```

2. **Definir tipos**
   ```typescript
   // src/features/mi-feature/types/index.ts
   export interface MiFeatureData {
     id: string;
     name: string;
     // ... otros campos
   }
   ```

3. **Crear componentes**
   ```typescript
   // src/features/mi-feature/components/mi-feature-form.tsx
   import { Button } from '@/ui/button';
   import { Input } from '@/ui/input';
   
   export function MiFeatureForm() {
     // Implementación del componente
   }
   ```

4. **Implementar API**
   ```typescript
   // src/features/mi-feature/api/service.ts
   import { MiFeatureData } from '../types';
   
   export async function getMiFeatureData(): Promise<MiFeatureData[]> {
     // Lógica del servicio
   }
   ```

### Agregando Rutas (App Router)

1. **Página pública**
   ```typescript
   // src/app/mi-feature/page.tsx
   import { MiFeatureForm } from '@/features/mi-feature/components/mi-feature-form';
   
   export default function MiFeaturePage() {
     return <MiFeatureForm />;
   }
   ```

2. **Ruta de API**
   ```typescript
   // src/app/api/mi-feature/route.ts
   import { NextRequest, NextResponse } from 'next/server';
   import { getMiFeatureData } from '@/features/mi-feature/api/service';
   
   export async function GET(request: NextRequest) {
     const data = await getMiFeatureData();
     return NextResponse.json(data);
   }
   ```

## 🎨 Componentes UI

### Usando shadcn/ui

```bash
# Agregar nuevo componente
npx shadcn@latest add [component-name]

# Componentes ya disponibles
npx shadcn@latest add button
npx shadcn@latest add input  
npx shadcn@latest add card
# etc...
```

### Customización de Componentes

```typescript
// src/shared/components/ui/custom-button.tsx
import { Button } from './button';
import { cn } from '@/utils';

interface CustomButtonProps {
  variant?: 'primary' | 'secondary';
  children: React.ReactNode;
}

export function CustomButton({ variant = 'primary', children }: CustomButtonProps) {
  return (
    <Button 
      className={cn(
        'font-semibold',
        variant === 'primary' && 'bg-blue-600 hover:bg-blue-700',
        variant === 'secondary' && 'bg-gray-600 hover:bg-gray-700'
      )}
    >
      {children}
    </Button>
  );
}
```

## 🗃️ Gestión de Estado

### Estado Local (useState)
```typescript
function MiComponente() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DataType[]>([]);
  
  // Lógica del componente
}
```

### Estado Global (Context)
```typescript
// src/shared/contexts/app-context.tsx
const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  
  return (
    <AppContext.Provider value={{ user, setUser }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp debe usarse dentro de AppProvider');
  return context;
}
```

### Server Actions
```typescript
// src/app/actions/user-actions.ts
'use server';

import { revalidatePath } from 'next/cache';

export async function createUser(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  
  // Validar datos
  // Guardar en DB
  // Revalidar cache
  revalidatePath('/users');
}
```

## 🔒 Validación de Datos

### Esquemas Zod
```typescript
// src/core/schemas/user-schema.ts
import { z } from 'zod';

export const CreateUserSchema = z.object({
  name: z.string().min(2, 'Nombre debe tener al menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Password debe tener al menos 8 caracteres'),
});

export type CreateUserData = z.infer<typeof CreateUserSchema>;
```

### Validación en Forms
```typescript
// src/features/users/components/create-user-form.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateUserSchema, CreateUserData } from '@/core/schemas/user-schema';

export function CreateUserForm() {
  const form = useForm<CreateUserData>({
    resolver: zodResolver(CreateUserSchema),
  });
  
  function onSubmit(data: CreateUserData) {
    // Procesar datos validados
  }
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* Campos del formulario */}
      </form>
    </Form>
  );
}
```

## 🎯 Patrones de Código

### Componente con Loading States
```typescript
interface DataComponentProps {
  userId: string;
}

export function DataComponent({ userId }: DataComponentProps) {
  const [data, setData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const userData = await getUserData(userId);
        setData(userData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, [userId]);
  
  if (loading) return <div>Cargando...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!data) return <div>No se encontraron datos</div>;
  
  return <div>{/* Renderizar datos */}</div>;
}
```

### Custom Hook para API
```typescript
// src/shared/hooks/use-api.ts
export function useApi<T>(endpoint: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await fetch(`/api${endpoint}`);
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error en la API');
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, [endpoint]);
  
  return { data, loading, error, refetch: () => fetchData() };
}
```

## 📱 Responsive Design

### Breakpoints Tailwind
```typescript
// Usar clases responsive de Tailwind
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Contenido */}
</div>

// Hook para detectar tamaño de pantalla
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkIsMobile = () => setIsMobile(window.innerWidth < 768);
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);
  
  return isMobile;
}
```

## 🧪 Testing Guidelines

### Estructura de Tests
```typescript
// src/features/users/__tests__/user-form.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { UserForm } from '../components/user-form';

describe('UserForm', () => {
  it('should render all form fields', () => {
    render(<UserForm />);
    
    expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });
  
  it('should validate required fields', async () => {
    render(<UserForm />);
    
    fireEvent.click(screen.getByRole('button', { name: /guardar/i }));
    
    await screen.findByText(/nombre es requerido/i);
  });
});
```

## 🚀 Performance Tips

### Optimizaciones React
```typescript
// Usar memo para componentes pesados
export const ExpensiveComponent = memo(function ExpensiveComponent({ data }) {
  // Renderizado costoso
});

// Usar useMemo para cálculos pesados
function MyComponent({ items }) {
  const expensiveValue = useMemo(() => {
    return items.filter(item => item.isActive).length;
  }, [items]);
  
  return <div>Elementos activos: {expensiveValue}</div>;
}

// Usar useCallback para funciones
function MyComponent({ onSave }) {
  const handleSave = useCallback((data) => {
    // Validar datos
    onSave(data);
  }, [onSave]);
  
  return <Form onSubmit={handleSave} />;
}
```

### Optimizaciones Next.js
```typescript
// Lazy loading de componentes
const HeavyComponent = dynamic(() => import('./heavy-component'), {
  loading: () => <p>Cargando...</p>,
});

// Optimización de imágenes
import Image from 'next/image';

<Image
  src="/mi-imagen.jpg"
  alt="Descripción"
  width={500}
  height={300}
  priority // Solo para imágenes above the fold
/>
```

## 📦 Deployment

### Build y Verificación
```bash
# Verificar tipos
npm run typecheck

# Linting
npm run lint

# Build para producción  
npm run build

# Test del build
npm start
```

### Variables de Entorno
```bash
# .env.local (desarrollo)
DATABASE_URL=postgresql://localhost:5432/talentox
JWT_SECRET=tu-jwt-secret-local
NEXT_PUBLIC_API_URL=http://localhost:9002

# .env.production (producción)
DATABASE_URL=postgresql://prod-server:5432/talentox
JWT_SECRET=tu-jwt-secret-produccion
NEXT_PUBLIC_API_URL=https://tu-dominio.com
```

---

## 🤝 Contribuciones

### Pull Request Process
1. Crear branch desde `main`: `git checkout -b feature/nueva-funcionalidad`
2. Hacer cambios siguiendo estas convenciones
3. Ejecutar tests y linting
4. Crear PR con descripción clara
5. Esperar review y approval

### Commit Messages
```bash
feat: agregar formulario de usuario
fix: corregir validación de email  
docs: actualizar README
refactor: mejorar estructura de componentes
test: agregar tests para user service
```

¡Happy Coding! 🚀