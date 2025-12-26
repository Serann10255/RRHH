import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/services/database/connection';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const _params: any = await (params as any).then?.((v: any) => v).catch?.(() => params) ?? params;
    const userId = _params?.id ?? (params as any).id;
    const { documentKey, status } = await request.json();

    console.log(`📋 Actualizando estado documento: Usuario ${userId}, Doc: ${documentKey}, Estado: ${status}`);

    // Validar estado
    const validStatuses = ['aprobado', 'rechazado', 'pendiente'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Estado no válido' }, { status: 400 });
    }

    // Obtener estados actuales
    const currentRes = await query(
      'SELECT document_status FROM datos_personales WHERE user_id = $1',
      [userId]
    );

    if (currentRes.rows.length === 0) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    // Actualizar estado del documento específico
    const currentStatuses = currentRes.rows[0].document_status || {};
    const newStatuses = {
      ...currentStatuses,
      [documentKey]: status
    };

    // Guardar en base de datos
    await query(
      'UPDATE datos_personales SET document_status = $1 WHERE user_id = $2',
      [JSON.stringify(newStatuses), userId]
    );

    console.log(`✅ Estado actualizado: ${documentKey} = ${status}`);

    return NextResponse.json({ 
      success: true, 
      documentKey, 
      status, 
      allStatuses: newStatuses 
    });

  } catch (error) {
    console.error('Error updating document status:', error);
    return NextResponse.json({ 
      error: 'Error al actualizar estado del documento' 
    }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const _params: any = await (params as any).then?.((v: any) => v).catch?.(() => params) ?? params;
    const userId = _params?.id ?? (params as any).id;

    // Obtener estados de documentos
    const res = await query(
      'SELECT document_status FROM datos_personales WHERE user_id = $1',
      [userId]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ 
      userId, 
      documentStatus: res.rows[0].document_status || {} 
    });

  } catch (error) {
    console.error('Error getting document status:', error);
    return NextResponse.json({ 
      error: 'Error al obtener estados de documentos' 
    }, { status: 500 });
  }
}