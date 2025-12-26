'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

/**
 * Componente que maneja la redirección de OAuth desde la página principal
 * hacia el endpoint de callback correcto
 */
export function OAuthHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get('code');
    const scope = searchParams.get('scope');
    
    // Si detectamos un código de OAuth de Google Drive
    if (code && scope?.includes('drive.file')) {
      console.log('🔄 OAuth code detected in home page, redirecting to callback...');
      
      // Redirigir al endpoint de callback con el código
      window.location.href = `/api/google-drive-callback?code=${encodeURIComponent(code)}`;
    }
  }, [searchParams, router]);

  return null;
}
