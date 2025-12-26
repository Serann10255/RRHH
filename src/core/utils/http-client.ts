/**
 * Utilidades para realizar llamadas HTTP seguras y manejar respuestas JSON
 */

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    status?: number;
  };
  timestamp?: string;
}

export class ApiError extends Error {
  public status: number;
  public code?: string;

  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Wrapper seguro para fetch que maneja errores JSON automáticamente
 */
export async function safeFetch<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    // Configurar headers por defecto
    const defaultHeaders = {
      'Content-Type': 'application/json',
    };

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    // Realizar la petición
    const response = await fetch(url, config);

    // Obtener el texto de la respuesta
    let responseText = '';
    try {
      responseText = await response.text();
    } catch (error) {
      throw new ApiError('Error al leer la respuesta del servidor', 500, 'RESPONSE_READ_ERROR');
    }

    // Intentar parsear como JSON
    let responseData: any;
    if (responseText.trim()) {
      try {
        responseData = JSON.parse(responseText);
      } catch (jsonError) {
        console.error('JSON Parse Error:', {
          url,
          status: response.status,
          responseText: responseText.substring(0, 200) + (responseText.length > 200 ? '...' : ''),
          error: jsonError
        });
        
        // Si no es JSON válido, crear una respuesta de error
        throw new ApiError(
          `Respuesta inválida del servidor: ${responseText.substring(0, 100)}`,
          response.status,
          'INVALID_JSON_RESPONSE'
        );
      }
    } else {
      // Respuesta vacía
      responseData = {};
    }

    // Verificar si la respuesta HTTP indica error
    if (!response.ok) {
      const errorMessage = responseData?.error?.message || responseData?.message || `Error HTTP ${response.status}`;
      const errorCode = responseData?.error?.code || responseData?.code || 'HTTP_ERROR';
      
      throw new ApiError(errorMessage, response.status, errorCode);
    }

    // Si la respuesta tiene formato de ApiResponse, devolverla tal como está
    if (typeof responseData === 'object' && 'success' in responseData) {
      return responseData as ApiResponse<T>;
    }

    // Si es una respuesta legacy, convertirla al formato estándar
    if (responseData && typeof responseData === 'object' && 'ok' in responseData) {
      return {
        success: responseData.ok,
        data: responseData.ok ? responseData : undefined,
        error: !responseData.ok ? {
          message: responseData.error || 'Error desconocido',
          status: response.status
        } : undefined,
        timestamp: new Date().toISOString()
      };
    }

    // Respuesta exitosa normal
    return {
      success: true,
      data: responseData as T,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    // Manejar errores de red o otros errores
    if (error instanceof ApiError) {
      return {
        success: false,
        error: {
          message: error.message,
          status: error.status,
          code: error.code
        },
        timestamp: new Date().toISOString()
      };
    }

    // Error de red u otro error no manejado
    const networkError = error as Error;
    return {
      success: false,
      error: {
        message: networkError.message || 'Error de conexión',
        status: 0,
        code: 'NETWORK_ERROR'
      },
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Helper para realizar POST requests
 */
export async function apiPost<T = any>(
  url: string,
  data?: any,
  options: Omit<RequestInit, 'method' | 'body'> = {}
): Promise<ApiResponse<T>> {
  return safeFetch<T>(url, {
    ...options,
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * Helper para realizar GET requests
 */
export async function apiGet<T = any>(
  url: string,
  options: Omit<RequestInit, 'method'> = {}
): Promise<ApiResponse<T>> {
  return safeFetch<T>(url, {
    ...options,
    method: 'GET',
  });
}

/**
 * Helper para realizar PUT requests
 */
export async function apiPut<T = any>(
  url: string,
  data?: any,
  options: Omit<RequestInit, 'method' | 'body'> = {}
): Promise<ApiResponse<T>> {
  return safeFetch<T>(url, {
    ...options,
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * Helper para realizar DELETE requests
 */
export async function apiDelete<T = any>(
  url: string,
  options: Omit<RequestInit, 'method'> = {}
): Promise<ApiResponse<T>> {
  return safeFetch<T>(url, {
    ...options,
    method: 'DELETE',
  });
}