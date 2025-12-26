"use client";

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
const Loader = dynamic(() => import('@/shared/components/Loader'), { ssr: false });
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/card';
import { Badge } from '@/ui/badge';
import { Separator } from '@/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/ui/avatar';
import { 
  User, 
  ArrowLeft, 
  Edit, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  FileText, 
  Heart, 
  AlertTriangle,
  Briefcase,
  GraduationCap,
  Home,
  IdCard
} from 'lucide-react';

type PerfilUsuario = {
  // Usuario básico
  user_id: string;
  user_name: string;
  user_email: string;
  user_created_at: Date;
  
  // Datos personales
  id?: string;
  primer_nombre?: string;
  segundo_nombre?: string;
  primer_apellido?: string;
  segundo_apellido?: string;
  tipo_documento?: string;
  numero_documento?: string;
  celular?: string;
  correo_electronico?: string;
  genero?: string;
  fecha_nacimiento?: string;
  estado_civil?: string;
  contacto_emergencia?: string;
  telefono_emergencia?: string;
  nivel_escolaridad?: string;
  profesion?: string;
  tipo_vivienda?: string;
  ciudad_municipio_residencia?: string;
  direccion_actual?: string;
  estado?: string;
  created_at?: Date;
};

export default function PerfilPage() {
  const params = useParams();
  const router = useRouter();
  const [usuario, setUsuario] = useState<PerfilUsuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<string>('basica');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<any>({});

  const userId = params.id as string;

  useEffect(() => {
    const fetchUsuario = async () => {
      try {
        const response = await fetch(`/api/usuario/${userId}`);
        if (response.ok) {
          const data = await response.json();
          // mapear user_estado a estado para mantener compatibilidad con UI
          if (data.user_estado && !data.estado) data.estado = data.user_estado;
          setUsuario(data);
          setEditData(data); // preparar datos para edición
        } else if (response.status === 404) {
          setUsuario(null);
        } else {
          console.error('Error fetching usuario');
          setUsuario(null);
        }
      } catch (error) {
        console.error('Error:', error);
        setUsuario(null);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUsuario();
    }
  }, [userId]);

  const handleVolver = () => {
    router.push('/dashboard/registro');
  };

  const handleEditar = () => {
    // Entrar en modo edición
    setIsEditing(true);
    setActiveSection('basica');
  };

  const handleCancelarEdicion = () => {
    setIsEditing(false);
    setEditData(usuario || {});
  };

  const handleChange = (field: string, value: any) => {
    setEditData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleGuardar = async () => {
    try {
      // Necesitamos el id de datos_personales (usuario.id) para el PATCH
      const dpId = usuario?.id;
      const payload = { ...editData };
      // Eliminar campos no permitidos
      delete payload.user_id;
      delete payload.user_name;
      delete payload.user_email;
      delete payload.user_created_at;
      if (dpId) {
        const res = await fetch(`/api/datos-personales/${dpId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const result = await res.json();
          setUsuario((prev) => ({ ...(prev as any), ...result.datos_personales }));
          setIsEditing(false);
          return;
        } else {
          const err = await res.json().catch(() => ({}));
          alert(err.error || 'Error al guardar cambios');
          return;
        }
      }

      // Si no existe datos_personales, crear uno nuevo asociado al user
      const createRes = await fetch('/api/datos-personales/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: usuario?.user_id,
          primer_nombre: payload.primer_nombre,
          primer_apellido: payload.primer_apellido,
          numero_documento: payload.numero_documento,
          correo_electronico: payload.correo_electronico,
          estado: payload.estado || 'En proceso'
        })
      });

      if (createRes.ok) {
        const r = await createRes.json();
        setUsuario((prev) => ({ ...(prev as any), ...r.datos_personales }));
        setIsEditing(false);
      } else {
        const err = await createRes.json().catch(() => ({}));
        alert(err.error || 'Error al crear datos personales');
      }
    } catch (error) {
      console.error('Error guardando edición:', error);
      alert('Ocurrió un error al guardar. Revisa la consola.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader />
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertTriangle className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Usuario no encontrado</h2>
        <Button onClick={handleVolver} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver al Registro
        </Button>
      </div>
    );
  }

  const nombreCompleto = (usuario && usuario.primer_nombre && usuario.primer_apellido) 
    ? `${usuario.primer_nombre} ${usuario.segundo_nombre || ''} ${usuario.primer_apellido} ${usuario.segundo_apellido || ''}`.trim()
    : usuario?.user_name;

  const estadoColors: Record<string, string> = {
    'En proceso': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Aprobado': 'bg-green-100 text-green-800 border-green-200',
    'Rechazado': 'bg-red-100 text-red-800 border-red-200',
    'Contratado': 'bg-blue-100 text-blue-800 border-blue-200',
    'Despedido': 'bg-gray-100 text-gray-800 border-gray-200',
  };

  return (
    <div className="w-full p-6 space-y-6">
      {/* Header del Perfil */}
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src="" alt={nombreCompleto} />
            <AvatarFallback className="text-2xl">
              <User className="h-8 w-8" />
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold">{nombreCompleto}</h1>
            <p className="text-muted-foreground">{usuario.correo_electronico || usuario.user_email}</p>
            {usuario.estado && (
              <Badge 
                variant="secondary" 
                className={`mt-2 ${estadoColors[usuario.estado] || 'bg-gray-100 text-gray-800'}`}
              >
                {usuario.estado}
              </Badge>
            )}
          </div>
        </div>
        
        <div className="flex space-x-2">
          <Button variant="outline" onClick={handleVolver}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          {!isEditing ? (
            <Button onClick={handleEditar}>
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleCancelarEdicion}>Cancelar</Button>
              <Button onClick={handleGuardar}>Guardar</Button>
            </div>
          )}
        </div>
      </div>

      <Separator />

      {/* Secciones del Perfil */}
      <Tabs value={activeSection} onValueChange={setActiveSection} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basica" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Información Básica
          </TabsTrigger>
          <TabsTrigger value="emergencia" className="flex items-center gap-2">
            <Heart className="h-4 w-4" />
            Emergencia y Familia
          </TabsTrigger>
          <TabsTrigger value="documentos" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Documentos
          </TabsTrigger>
        </TabsList>

        {/* Información Básica */}
        <TabsContent value="basica" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Información Personal */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Información Personal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Primer Nombre</p>
                    {!isEditing ? (
                      <p className="font-medium">{usuario.primer_nombre || 'No especificado'}</p>
                    ) : (
                      <Input value={editData.primer_nombre || ''} onChange={(e) => handleChange('primer_nombre', (e.target as HTMLInputElement).value)} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Segundo Nombre</p>
                    {!isEditing ? (
                      <p className="font-medium">{usuario.segundo_nombre || 'No especificado'}</p>
                    ) : (
                      <Input value={editData.segundo_nombre || ''} onChange={(e) => handleChange('segundo_nombre', (e.target as HTMLInputElement).value)} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Primer Apellido</p>
                    {!isEditing ? (
                      <p className="font-medium">{usuario.primer_apellido || 'No especificado'}</p>
                    ) : (
                      <Input value={editData.primer_apellido || ''} onChange={(e) => handleChange('primer_apellido', (e.target as HTMLInputElement).value)} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Segundo Apellido</p>
                    {!isEditing ? (
                      <p className="font-medium">{usuario.segundo_apellido || 'No especificado'}</p>
                    ) : (
                      <Input value={editData.segundo_apellido || ''} onChange={(e) => handleChange('segundo_apellido', (e.target as HTMLInputElement).value)} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Género</p>
                    {!isEditing ? (
                      <p className="font-medium">{usuario.genero || 'No especificado'}</p>
                    ) : (
                      <select className="w-full border p-2 rounded text-black dark:text-white bg-input dark:bg-muted" value={editData.genero || ''} onChange={(e) => handleChange('genero', e.target.value)}>
                        <option>Masculino</option>
                        <option>Femenino</option>
                        <option>Otro</option>
                        <option>Prefiero no decir</option>
                      </select>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Estado Civil</p>
                    {!isEditing ? (
                      <p className="font-medium">{usuario.estado_civil || 'No especificado'}</p>
                    ) : (
                      <select className="w-full border p-2 rounded text-black dark:text-white bg-input dark:bg-muted" value={editData.estado_civil || ''} onChange={(e) => handleChange('estado_civil', e.target.value)}>
                        <option>Soltero</option>
                        <option>Casado</option>
                        <option>Union Libre</option>
                        <option>Divorciado</option>
                        <option>Viudo</option>
                      </select>
                    )}
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Fecha de Nacimiento
                  </p>
                  {!isEditing ? (
                    <p className="font-medium">
                      {usuario.fecha_nacimiento 
                        ? new Date(usuario.fecha_nacimiento).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })
                        : 'No especificado'
                      }
                    </p>
                    ) : (
                    <Input type="date" value={editData.fecha_nacimiento ? editData.fecha_nacimiento.split('T')[0] : ''} onChange={(e) => handleChange('fecha_nacimiento', (e.target as HTMLInputElement).value)} />
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Información de Contacto */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-primary" />
                  Información de Contacto
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Celular
                    </p>
                    {!isEditing ? (
                      <p className="font-medium">{usuario.celular || 'No especificado'}</p>
                    ) : (
                      <Input value={editData.celular || ''} onChange={(e) => handleChange('celular', (e.target as HTMLInputElement).value)} />
                    )}
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Correo Electrónico
                    </p>
                    {!isEditing ? (
                      <p className="font-medium">{usuario.correo_electronico || usuario.user_email}</p>
                    ) : (
                      <Input type="email" value={editData.correo_electronico || ''} onChange={(e) => handleChange('correo_electronico', (e.target as HTMLInputElement).value)} />
                    )}
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Ubicación
                    </p>
                    {!isEditing ? (
                      <>
                        <p className="font-medium">{usuario.ciudad_municipio_residencia || 'No especificado'}</p>
                        <p className="text-sm text-muted-foreground">{usuario.direccion_actual || 'Dirección no especificada'}</p>
                      </>
                    ) : (
                      <>
                        <Input className="mb-2" value={editData.ciudad_municipio_residencia || ''} onChange={(e) => handleChange('ciudad_municipio_residencia', (e.target as HTMLInputElement).value)} />
                        <Input value={editData.direccion_actual || ''} onChange={(e) => handleChange('direccion_actual', (e.target as HTMLInputElement).value)} />
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Información Académica y Profesional */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-primary" />
                  Información Académica y Profesional
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    Nivel de Escolaridad
                  </p>
                  <p className="font-medium">{usuario.nivel_escolaridad || 'No especificado'}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    Profesión
                  </p>
                  <p className="font-medium">{usuario.profesion || 'No especificado'}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Home className="h-4 w-4" />
                    Tipo de Vivienda
                  </p>
                  <p className="font-medium">{usuario.tipo_vivienda || 'No especificado'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Información del Sistema */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IdCard className="h-5 w-5 text-primary" />
                  Información del Sistema
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">ID del Usuario</p>
                  <p className="font-medium font-mono">{usuario.user_id}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Fecha de Registro</p>
                  <p className="font-medium">
                    {new Date(usuario.user_created_at).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                
                {usuario.created_at && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Datos Personales Completados</p>
                    <p className="font-medium">
                      {new Date(usuario.created_at).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Emergencia y Familia */}
        <TabsContent value="emergencia" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  Contacto de Emergencia
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Nombre del Contacto</p>
                  <p className="font-medium">{usuario.contacto_emergencia || 'No especificado'}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Teléfono de Emergencia
                  </p>
                  <p className="font-medium">{usuario.telefono_emergencia || 'No especificado'}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-pink-500" />
                  Información Familiar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Estado Civil</p>
                  <p className="font-medium">{usuario.estado_civil || 'No especificado'}</p>
                </div>
                
                <div className="bg-muted/50 p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Esta sección puede expandirse para incluir información adicional 
                    sobre familiares, dependientes, etc.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Documentos */}
        <TabsContent value="documentos" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IdCard className="h-5 w-5 text-primary" />
                  Documento de Identidad
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Tipo de Documento</p>
                  {!isEditing ? (
                    <p className="font-medium">{usuario.tipo_documento || 'No especificado'}</p>
                  ) : (
                    <select className="w-full border p-2 rounded text-black dark:text-white bg-input dark:bg-muted" value={editData.tipo_documento || ''} onChange={(e) => handleChange('tipo_documento', e.target.value)}>
                      <option value="Cedula de Ciudadania">Cédula de Ciudadanía</option>
                      <option value="Cedula de Extranjeria">Cédula de Extranjería</option>
                      <option value="Pasaporte">Pasaporte</option>
                      <option value="Tarjeta de Identidad">Tarjeta de Identidad</option>
                    </select>
                  )}
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Número de Documento</p>
                  {!isEditing ? (
                    <p className="font-medium font-mono">{usuario.numero_documento || 'No especificado'}</p>
                  ) : (
                    <Input className="font-mono" value={editData.numero_documento || ''} onChange={(e) => handleChange('numero_documento', (e.target as HTMLInputElement).value)} />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Otros Documentos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 p-4 rounded-lg text-center">
                  <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No hay documentos adicionales cargados
                  </p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Cargar Documentos
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}