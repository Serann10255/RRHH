import { NextRequest, NextResponse } from 'next/server';
import { GoogleDriveService } from '@/services/google-drive/drive-service';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    console.log('📥 Callback received:', { 
      hasCode: !!code, 
      error,
      url: request.url 
    });

    if (error) {
      console.error('❌ OAuth error:', error);
      return NextResponse.redirect(
        new URL(`/auth-drive?error=${encodeURIComponent(error)}`, request.url)
      );
    }

    if (!code) {
      console.error('❌ No code provided');
      return NextResponse.redirect(
        new URL('/auth-drive?error=no_code', request.url)
      );
    }

    console.log('🔄 Exchanging code for token...');
    const driveService = GoogleDriveService.getInstance();
    const tokens = await driveService.getTokenFromCode(code);
    
    console.log('✅ Token obtained successfully:', {
      hasAccessToken: !!tokens.access_token,
      hasRefreshToken: !!tokens.refresh_token
    });

    // Verificar que ahora está autenticado
    const isAuth = driveService.isAuthenticated();
    console.log('🔍 Post-auth verification:', { isAuthenticated: isAuth });

    // Redirigir al dashboard después de la autenticación exitosa
    return NextResponse.redirect(new URL('/auth-drive?success=true', request.url));
  } catch (error) {
    console.error('❌ Error in google-drive-callback:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.redirect(
      new URL(`/auth-drive?error=${encodeURIComponent(errorMessage)}`, request.url)
    );
  }
}
