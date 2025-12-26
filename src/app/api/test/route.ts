import { NextResponse } from 'next/server';
import { createSuccessResponse, createErrorResponse } from '@/core/utils/api-helpers';

export async function GET() {
  try {
    const testData = {
      message: 'API Test Endpoint funcionando correctamente',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    };

    return createSuccessResponse(testData);
  } catch (error) {
    return createErrorResponse('Error en endpoint de prueba', 500);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    
    return createSuccessResponse({
      message: 'Datos recibidos correctamente',
      receivedData: body,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return createErrorResponse('Error procesando datos POST', 400);
  }
}