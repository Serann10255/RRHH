import { NextResponse } from 'next/server';
import { GoogleDriveService } from '@/services/google-drive/drive-service';

export async function GET() {
  try {
    const driveService = GoogleDriveService.getInstance();
    
    // Si ya está autenticado, redirigir al dashboard
    if (driveService.isAuthenticated()) {
      return NextResponse.json({ 
        authenticated: true, 
        message: 'Ya estás autenticado con Google Drive' 
      });
    }

    // Generar URL de autorización
    const authUrl = driveService.getAuthUrl();
    
    return NextResponse.json({ authUrl });
  } catch (error) {
    console.error('Error in google-drive-auth:', error);
    return NextResponse.json(
      { error: 'Error al generar URL de autenticación' },
      { status: 500 }
    );
  }
}
