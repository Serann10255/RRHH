'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card';
import { Button } from '@/ui/button';
import { Badge } from '@/ui/badge';
import { Alert, AlertDescription } from '@/ui/alert';
import { Cloud, CheckCircle, AlertCircle, ExternalLink, XCircle } from 'lucide-react';

export default function AuthGoogleDrivePage() {
  const searchParams = useSearchParams();
  const [authUrl, setAuthUrl] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);

  useEffect(() => {
    // Verificar parámetros de URL
    const errorParam = searchParams.get('error');
    const successParam = searchParams.get('success');
    
    if (errorParam) {
      setError(decodeURIComponent(errorParam));
    }
    
    if (successParam === 'true') {
      setSuccess(true);
    }
    
    checkAuth();
  }, [searchParams]);

  const checkAuth = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/google-drive-auth');
      const data = await response.json();
      
      if (data.authenticated) {
        setIsAuthenticated(true);
        setSuccess(true);
      } else if (data.authUrl) {
        setAuthUrl(data.authUrl);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Error checking auth:', error);
      setError('Error al verificar la autenticación');
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = () => {
    if (authUrl) {
      window.location.href = authUrl;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl mx-auto py-10 px-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-6 w-6" />
            Autenticación de Google Drive
          </CardTitle>
          <CardDescription>
            Configuración necesaria para el almacenamiento de documentos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                {error === 'no_code' 
                  ? 'No se recibió el código de autorización. Por favor, intenta nuevamente.'
                  : `Error: ${error}`
                }
              </AlertDescription>
            </Alert>
          )}

          {success && !isAuthenticated && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Autenticación completada. Verificando...
              </AlertDescription>
            </Alert>
          )}

          {isAuthenticated ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center p-8 bg-green-50 dark:bg-green-950 rounded-lg">
                <div className="text-center">
                  <CheckCircle className="h-16 w-16 text-green-600 dark:text-green-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-green-900 dark:text-green-100 mb-2">
                    ¡Conexión Exitosa!
                  </h3>
                  <p className="text-green-700 dark:text-green-300">
                    Google Drive está correctamente configurado
                  </p>
                  <Badge className="mt-4 bg-green-600">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Autenticado
                  </Badge>
                </div>
              </div>

              <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
                <p className="font-medium">✅ Sistema configurado correctamente</p>
                <p className="text-muted-foreground">
                  Los documentos se almacenarán automáticamente en tu Google Drive
                </p>
                <p className="text-muted-foreground">
                  Estructura: <code className="bg-background px-2 py-1 rounded">Talentox_Documentos/Usuario_XXX/</code>
                </p>
              </div>

              <Button 
                variant="outline" 
                onClick={checkAuth}
                className="w-full"
              >
                Verificar conexión nuevamente
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center p-8 bg-orange-50 dark:bg-orange-950 rounded-lg">
                <div className="text-center">
                  <AlertCircle className="h-16 w-16 text-orange-600 dark:text-orange-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-orange-900 dark:text-orange-100 mb-2">
                    Autenticación Requerida
                  </h3>
                  <p className="text-orange-700 dark:text-orange-300">
                    Es necesario conectar Google Drive para almacenar documentos
                  </p>
                  <Badge variant="outline" className="mt-4 border-orange-600 text-orange-600">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    No Autenticado
                  </Badge>
                </div>
              </div>

              <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
                <p className="font-medium">📋 Pasos a seguir:</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground ml-2">
                  <li>Haz clic en el botón "Conectar Google Drive"</li>
                  <li>Inicia sesión con tu cuenta de Google</li>
                  <li>Acepta los permisos solicitados</li>
                  <li>Serás redirigido de vuelta automáticamente</li>
                </ol>
              </div>

              <Button 
                onClick={handleAuth}
                className="w-full"
                size="lg"
              >
                <Cloud className="h-5 w-5 mr-2" />
                Conectar Google Drive
                <ExternalLink className="h-4 w-4 ml-2" />
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Solo necesitas hacer esto una vez. La conexión permanecerá activa.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
