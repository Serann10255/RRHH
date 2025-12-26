import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Este middleware se ejecuta en cada request y fuerza la carga del módulo de conexión
// que a su vez ejecuta la inicialización de la base de datos
export function middleware(request: NextRequest) {
  // Forzar la importación del módulo de conexión para que se ejecute la inicialización
  // Solo lo hacemos en el servidor, no en el cliente
  if (typeof window === "undefined") {
    // Usar import dinámico para no bloquear el middleware
    import("@/services/database/connection").catch(console.error);
  }

  return NextResponse.next();
}

// Configurar para que se ejecute en todas las rutas
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes - ya tienen su propia importación)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
