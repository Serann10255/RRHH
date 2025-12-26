import { toast } from '@/shared/hooks/use-toast';

export interface ApiErrorHandler {
  handleError: (error: any, context?: string) => void;
}

/**
 * Maneja errores de API de manera consistente y amigable para el usuario
 */
export function createApiErrorHandler(): ApiErrorHandler {
  const handleError = (error: any, context = 'Operación') => {
    let message = 'Error inesperado. Por favor, intenta nuevamente.';
    let title = 'Error';
    
    // Si es una respuesta de nuestro API helper
    if (error && typeof error === 'object' && 'error' in error) {
      message = error.error.message || error.error || message;
      
      // Personalizar mensajes según el tipo de error
      if (error.error.code === 'DUPLICATE_ENTRY' || error.error.status === 409) {
        title = 'Registro Duplicado';
        if (message.toLowerCase().includes('documento')) {
          message = 'Este número de documento ya está registrado en el sistema. Por favor, verifica el número o contacta al administrador.';
        } else if (message.toLowerCase().includes('email') || message.toLowerCase().includes('correo')) {
          message = 'Este correo electrónico ya está registrado en el sistema. Por favor, usa otro correo.';
        }
      } else if (error.error.code === 'NETWORK_ERROR') {
        title = 'Error de Conexión';
        message = 'No se pudo conectar al servidor. Verifica tu conexión a internet.';
      } else if (error.error.code === 'DATABASE_UNAVAILABLE') {
        title = 'Servicio No Disponible';
        message = 'El servicio no está disponible temporalmente. Intenta más tarde.';
      }
    } 
    // Si es un error directo con mensaje
    else if (typeof error === 'string') {
      message = error;
    }
    // Si es un error de JavaScript
    else if (error instanceof Error) {
      message = error.message;
    }

    toast({
      title,
      description: message,
      variant: 'destructive',
      duration: 5000,
    });

    console.error(`[${context}] Error:`, error);
  };

  return { handleError };
}

/**
 * Hook para manejar errores de API
 */
export function useApiErrorHandler() {
  return createApiErrorHandler();
}