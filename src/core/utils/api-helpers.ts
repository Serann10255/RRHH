import { NextResponse } from 'next/server';

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}

export function createSuccessResponse<T>(data: T, status = 200): NextResponse {
  const response: ApiResponse<T> = {
    success: true,
    data,
    timestamp: new Date().toISOString()
  };
  
  return NextResponse.json(response, { status });
}

export function createErrorResponse(
  message: string, 
  status = 500, 
  code?: string
): NextResponse {
  const response: ApiResponse = {
    success: false,
    error: {
      message,
      code,
      status
    },
    timestamp: new Date().toISOString()
  };
  
  return NextResponse.json(response, { status });
}

export function handleApiError(error: any, context = 'API Error'): NextResponse {
  console.error(`[${context}]`, error);
  
  // Si es un error de base de datos de PostgreSQL
  if (error.code) {
    switch (error.code) {
      case '23505': // unique_violation
        return createErrorResponse('Este registro ya existe', 409, 'DUPLICATE_ENTRY');
      case '23503': // foreign_key_violation
        return createErrorResponse('Referencia inválida', 400, 'FOREIGN_KEY_ERROR');
      case '23502': // not_null_violation
        return createErrorResponse('Campo requerido faltante', 400, 'REQUIRED_FIELD_MISSING');
      case 'ECONNREFUSED':
        return createErrorResponse('No se puede conectar a la base de datos', 503, 'DATABASE_UNAVAILABLE');
      default:
        return createErrorResponse('Error de base de datos', 500, error.code);
    }
  }
  
  // Error genérico
  const message = error.message || 'Error interno del servidor';
  return createErrorResponse(message, 500, 'INTERNAL_ERROR');
}

export async function parseRequestBody(request: Request): Promise<any> {
  try {
    const contentType = request.headers.get('content-type');
    
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Content-Type must be application/json');
    }
    
    const text = await request.text();
    
    if (!text.trim()) {
      return {};
    }
    
    return JSON.parse(text);
  } catch (error) {
    throw new Error('Invalid JSON format in request body');
  }
}