/**
 * Hook personalizado para gestionar la autenticación de Google Drive
 */
import { useState, useEffect } from 'react';

export interface GoogleDriveAuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export function useGoogleDriveAuth() {
  const [state, setState] = useState<GoogleDriveAuthState>({
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  const checkAuth = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await fetch('/api/google-drive-auth');
      const data = await response.json();
      
      setState({
        isAuthenticated: data.authenticated || false,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      setState({
        isAuthenticated: false,
        isLoading: false,
        error: 'Error al verificar autenticación',
      });
    }
  };

  const authenticate = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await fetch('/api/google-drive-auth');
      const data = await response.json();
      
      if (data.authenticated) {
        setState({
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        return { success: true, message: 'Ya estás autenticado' };
      } else if (data.authUrl) {
        // Redirigir a Google OAuth
        window.location.href = data.authUrl;
        return { success: true, message: 'Redirigiendo...' };
      } else {
        throw new Error('No se pudo obtener URL de autenticación');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al autenticar';
      setState({
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage,
      });
      return { success: false, message: errorMessage };
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return {
    ...state,
    authenticate,
    refetch: checkAuth,
  };
}
