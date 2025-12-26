import { GoogleDriveService } from '@/services/google-drive/drive-service';
import { query } from '@/services/database/connection';

export async function POST(request: Request) {
  try {
    const filename = request.headers.get('x-filename') || `file-${Date.now()}`;
    const userId = request.headers.get('x-user-id') || 'anonymous';
    const userName = request.headers.get('x-user-name') || '';
    const key = request.headers.get('x-key') || '';
    const uploadType = request.headers.get('x-upload-type') || 'document';

    console.log(`📤 Upload iniciado - Headers recibidos:`, {
      filename,
      userId,
      userName,
      key,
      uploadType
    });

    const arrayBuffer = await request.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Determinar el tipo MIME
    const ext = filename.split('.').pop()?.toLowerCase();
    let mimeType = 'application/octet-stream';
    if (ext === 'pdf') mimeType = 'application/pdf';
    else if (['jpg', 'jpeg'].includes(ext || '')) mimeType = 'image/jpeg';
    else if (ext === 'png') mimeType = 'image/png';
    else if (ext === 'gif') mimeType = 'image/gif';

    // Verificar que Google Drive esté autenticado
    const driveService = GoogleDriveService.getInstance();
    
    if (!driveService.isAuthenticated()) {
      return new Response(
        JSON.stringify({ 
          error: 'Google Drive no está autenticado. Por favor, conecta tu cuenta de Google Drive primero.',
          requiresAuth: true 
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    try {
      // Obtener o crear carpeta del usuario en TU Google Drive
      const userFolderId = await driveService.getUserFolder(userId, userName);

      // Normalizar nombre del archivo con información del documento
      const documentLabel = key ? `${key}_` : '';
      const safeName = `${documentLabel}${filename}`.replace(/[^a-zA-Z0-9._-]/g, '_');

      // Subir archivo a Google Drive (tu cuenta)
      const fileData = await driveService.uploadFile(
        buffer,
        safeName,
        mimeType,
        userFolderId
      );

      // Si es un documento (no avatar), actualizar la BD
      if (uploadType === 'document' && key) {
        console.log(`📋 Iniciando actualización BD - uploadType: ${uploadType}, key: ${key}, userId: ${userId}`);
        
        try {
          await updateDocumentsField(userId, key, {
            name: filename,
            driveId: fileData.id,
            webViewLink: fileData.webViewLink,
            webContentLink: fileData.webContentLink,
            downloadLink: fileData.downloadLink,
            uploadedAt: new Date().toISOString(),
            mimeType: mimeType,
            size: buffer.length,
          });
          console.log(`✅ Actualización BD completada para ${key}`);
        } catch (dbError) {
          console.error(`❌ Error en actualización BD:`, dbError);
        }
      } else {
        console.log(`⏭️ Saltando actualización BD - uploadType: ${uploadType}, key: ${key}`);
      }

      return new Response(
        JSON.stringify({
          success: true,
          url: fileData.webViewLink,
          downloadLink: fileData.downloadLink,
          driveId: fileData.id,
          filename: safeName,
          key,
          uploadType,
          storage: 'google-drive',
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    } catch (driveError) {
      console.error('Google Drive upload error:', driveError);
      return new Response(
        JSON.stringify({ 
          error: 'Error al subir el archivo a Google Drive. Verifica tu conexión e intenta nuevamente.',
          details: driveError instanceof Error ? driveError.message : 'Error desconocido'
        }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  } catch (err) {
    console.error('Upload error', err);
    return new Response(
      JSON.stringify({ 
        error: 'Error al procesar la subida del archivo',
        details: err instanceof Error ? err.message : 'Error desconocido'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

/**
 * Actualiza el campo documents en datos_personales
 */
async function updateDocumentsField(
  userId: string,
  key: string,
  fileData: any
) {
  try {
    console.log(`🔍 Buscando datos_personales para userId: ${userId}`);
    
    // Obtener el registro actual
    const result = await query(
      'SELECT id, documents FROM datos_personales WHERE user_id = $1',
      [userId]
    );

    console.log(`📊 Resultado consulta: ${result.rows.length} filas encontradas`);
    
    if (result.rows.length > 0) {
      const currentDocuments = result.rows[0].documents || {};
      console.log(`📄 Documentos actuales:`, currentDocuments);
      
      // Guardar con la estructura correcta que espera el frontend
      currentDocuments[key] = {
        filename: fileData.name,
        url: fileData.webViewLink,
        downloadLink: fileData.downloadLink,
        driveId: fileData.driveId,
        mimeType: fileData.mimeType,
        size: fileData.size,
        uploadedAt: fileData.uploadedAt
      };

      console.log(`📝 Nuevos documentos a guardar:`, currentDocuments);

      // Actualizar el campo documents
      const updateResult = await query(
        'UPDATE datos_personales SET documents = $1 WHERE user_id = $2 RETURNING documents',
        [JSON.stringify(currentDocuments), userId]
      );
      
      console.log(`💾 Filas actualizadas: ${updateResult.rowCount}`);
      console.log(`🔍 Verificación POST-UPDATE - documents en BD:`, updateResult.rows[0]?.documents);
      console.log(`✅ Documento ${key} guardado en BD para usuario ${userId}`);
      
      // Verificación adicional - leer inmediatamente desde BD para confirmar
      const verifyResult = await query('SELECT documents FROM datos_personales WHERE user_id = $1', [userId]);
      console.log(`🔍 VERIFICACIÓN FINAL - documents en BD después de actualizar:`, verifyResult.rows[0]?.documents);
    } else {
      console.log(`⚠️ No se encontró datos_personales para usuario ${userId}`);
      console.log(`🔧 Creando registro datos_personales para usuario ${userId}`);
      
      // Crear un registro básico si no existe
      const newDocuments = {
        [key]: {
          filename: fileData.name,
          url: fileData.webViewLink,
          downloadLink: fileData.downloadLink,
          driveId: fileData.driveId,
          mimeType: fileData.mimeType,
          size: fileData.size,
          uploadedAt: fileData.uploadedAt
        }
      };

      const createResult = await query(
        'INSERT INTO datos_personales (user_id, documents) VALUES ($1, $2) RETURNING id',
        [userId, JSON.stringify(newDocuments)]
      );
      
      console.log(`✨ Registro creado con ID: ${createResult.rows[0]?.id}`);
    }
  } catch (error) {
    console.error('❌ Error updating documents field:', error);
    // No lanzar error para no interrumpir la carga del archivo
  }
}
