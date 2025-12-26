'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
// Cargar el Loader dinámicamente para evitar problemas SSR con styled-components
const Loader = dynamic(() => import('@/components/Loader'), { ssr: false });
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
  IdCard,
  Download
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
  dp_created_at?: Date;
};

export default function PerfilPage() {
  const params = useParams();
  const router = useRouter();
  const [usuario, setUsuario] = useState<PerfilUsuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<string>('basica');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<any>({});
  // Estado para archivos subidos en cliente: map key -> { file, url, name, downloadLink? }
  const [filesByKey, setFilesByKey] = useState<Record<string, { file: File; url: string; name: string; downloadLink?: string }>>({});
  // Estado para avatar temporal (imagen seleccionada en edición)
  const [avatarFile, setAvatarFile] = useState<{ file: File; url: string; name: string } | null>(null);
  // referenciar URLs creadas para revocarlas al desmontar y evitar fugas
  const createdUrlsRef = useRef<string[]>([]);
  // refs para inputs de archivos (documentos y avatar)
  const fileInputsRef = useRef<Record<string, HTMLInputElement | null>>({});
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const userId = params.id as string;

  useEffect(() => {
    const fetchUsuario = async () => {
      try {
        const response = await fetch(`/api/usuario/${userId}`);
        if (response.ok) {
          const data = await response.json();
          console.log('Debug - usuario completo:', data);
          
          // mapear user_estado a estado para mantener compatibilidad con UI
          if (data.user_estado && !data.estado) data.estado = data.user_estado;
          setUsuario(data);
          setEditData(data);
          console.log('Debug - editData completo:', data);
          
          // Cargar documentos existentes desde Google Drive
          if (data.documents && typeof data.documents === 'object') {
            console.log('📁 Documentos en BD:', data.documents);
            const docs: Record<string, { file: File; url: string; name: string; downloadLink?: string }> = {};
            
            Object.entries(data.documents).forEach(([key, doc]: [string, any]) => {
              // Verificar si es un documento nuevo (objeto) o antiguo (string con ruta local)
              if (typeof doc === 'string') {
                console.warn(`⚠️ Documento ${key} tiene formato antiguo (ruta local): ${doc}`);
                console.log(`   → Será ignorado. Re-sube el archivo para guardarlo en Google Drive.`);
                return; // Ignorar documentos con rutas locales antiguas
              }
              
              if (doc && typeof doc === 'object' && doc.url) {
                // Documento válido con estructura correcta
                const fileName = doc.filename || doc.name || `${key}.pdf`;
                const mimeType = doc.mimeType || 'application/pdf';
                const dummyFile = new File([], fileName, { type: mimeType });
                
                docs[key] = {
                  file: dummyFile,
                  url: doc.url,
                  name: fileName,
                  downloadLink: doc.downloadLink
                };
                
                console.log(`✅ Documento ${key} cargado:`, {
                  name: fileName,
                  url: doc.url?.substring(0, 50) + '...',
                  hasDownloadLink: !!doc.downloadLink
                });
              } else {
                console.warn(`⚠️ Documento ${key} tiene estructura inválida:`, doc);
              }
            });
            
            if (Object.keys(docs).length > 0) {
              setFilesByKey(docs);
              console.log('📋 Total documentos válidos cargados:', Object.keys(docs).length);
            } else {
              console.log('ℹ️ No se encontraron documentos válidos con estructura de Google Drive');
              console.log('💡 Tip: Re-sube los archivos para guardarlos correctamente en Google Drive');
            }
          } else {
            console.log('ℹ️ No hay documentos en data.documents');
          }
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
    // Entrar en modo edición y copiar datos actuales del usuario a editData
    setEditData(usuario || {});
    setIsEditing(true);
    setActiveSection('basica');
  };

  const handleCancelarEdicion = () => {
    setIsEditing(false);
    setEditData({});
  };

  const handleChange = (field: string, value: any) => {
    setEditData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== 'application/pdf') {
      alert('Solo se permiten archivos PDF');
      return;
    }
    // crear URL temporal para previsualizar
    const tempUrl = URL.createObjectURL(f);
    createdUrlsRef.current.push(tempUrl);
    setFilesByKey(prev => ({ ...prev, [key]: { file: f, url: tempUrl, name: f.name } }));
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      alert('Solo se permiten imágenes para la foto de perfil');
      return;
    }
    const tempUrl = URL.createObjectURL(f);
    createdUrlsRef.current.push(tempUrl);
    setAvatarFile({ file: f, url: tempUrl, name: f.name });
  }

  const handleRemoveAvatar = () => {
    if (avatarFile) {
      try { URL.revokeObjectURL(avatarFile.url) } catch (e) {}
      createdUrlsRef.current = createdUrlsRef.current.filter(u => u !== avatarFile.url);
      setAvatarFile(null);
    }
  }

  const openFileDialog = (key: string) => {
    const input = fileInputsRef.current[key];
    if (input) input.click();
  }

  const openAvatarDialog = () => {
    if (avatarInputRef.current) avatarInputRef.current.click();
  }

  const handleViewFile = (key: string) => {
    const entry = filesByKey[key];
    if (!entry) return;
    const win = window.open(entry.url, '_blank');
    if (!win) alert('No se pudo abrir la vista previa');
  }

  const handleDownloadFile = (key: string) => {
    const entry = filesByKey[key];
    if (!entry || !entry.downloadLink) return;
    
    // Abrir el link de descarga en una nueva ventana
    const link = document.createElement('a');
    link.href = entry.downloadLink;
    link.download = entry.name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const handleRemoveFile = (key: string) => {
    setFilesByKey(prev => {
      const copy = { ...prev };
      if (copy[key]) {
        try { URL.revokeObjectURL(copy[key].url) } catch (e) {}
        // quitar de la lista de urls creadas
        createdUrlsRef.current = createdUrlsRef.current.filter(u => u !== copy[key].url);
        delete copy[key];
      }
      return copy;
    })
  }

  // cleanup: revocar todas las URLs creadas al desmontar
  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach(u => {
        try { URL.revokeObjectURL(u) } catch (e) {}
      })
      createdUrlsRef.current = [];
    }
  }, [])

  const handleGuardar = async () => {
    try {
      console.log('�🔥🔥 NUEVA VERSIÓN - SOLO UPLOAD, NO PATCH 🔥🔥🔥');
      console.log('�🚀 Iniciando handleGuardar...');
      
      // PASO 1: Subir archivos SOLAMENTE (sin guardar datos del formulario)
      const uploadPromises = Object.entries(filesByKey).map(async ([key, fileData]) => {
        // Si la URL es temporal (blob:), necesitamos subirlo
        if (fileData.url.startsWith('blob:')) {
          try {
            const nombreCompleto = usuario?.primer_nombre && usuario?.primer_apellido
              ? `${usuario.primer_nombre} ${usuario.primer_apellido}`.trim()
              : usuario?.user_name || '';

            console.log(`📤 Subiendo archivo ${key}...`);
            
            const res = await fetch('/api/upload', {
              method: 'POST',
              headers: {
                'x-filename': fileData.name,
                'x-user-id': userId,
                'x-user-name': nombreCompleto,
                'x-key': key,
                'x-upload-type': 'document'
              },
              body: fileData.file
            });
            
            if (!res.ok) {
              const error = await res.json();
              throw new Error(error.error || 'Error al subir archivo');
            }

            const result = await res.json();
            console.log(`✅ Archivo ${key} subido correctamente`);
            return { key, success: true, data: result };
          } catch (err) {
            console.error(`Error subiendo ${key}:`, err);
            return { key, success: false, error: err };
          }
        }
        return { key, success: true, alreadyUploaded: true };
      });

      // Subir avatar si está pendiente
      if (avatarFile && avatarFile.url.startsWith('blob:')) {
        const nombreCompleto = usuario?.primer_nombre && usuario?.primer_apellido
          ? `${usuario.primer_nombre} ${usuario.primer_apellido}`.trim()
          : usuario?.user_name || '';

        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: {
              'x-filename': avatarFile.name,
              'x-user-id': userId,
              'x-user-name': nombreCompleto,
              'x-key': 'avatar',
              'x-upload-type': 'avatar'
            },
            body: avatarFile.file
          });
          
          if (res.ok) {
            const result = await res.json();
            // Actualizar avatar con la URL de Drive
            setAvatarFile({ file: avatarFile.file, url: result.url, name: avatarFile.name });
          }
        } catch (err) {
          console.error('Error subiendo avatar:', err);
        }
      }

      // Esperar a que terminen las subidas
      const uploadResults = await Promise.all(uploadPromises);
      
      // Verificar si hubo errores
      const failedUploads = uploadResults.filter(r => !r.success);
      if (failedUploads.length > 0) {
        alert(`Error al subir ${failedUploads.length} archivo(s). Por favor, verifica e intenta nuevamente.`);
        return;
      }

      // Actualizar filesByKey con las URLs de Drive
      const updatedFiles = { ...filesByKey };
      uploadResults.forEach(result => {
        if (result.data && !result.alreadyUploaded) {
          updatedFiles[result.key] = {
            file: updatedFiles[result.key].file,
            url: result.data.url,
            name: result.data.filename || updatedFiles[result.key].name,
            downloadLink: result.data.downloadLink
          };
        }
      });
      setFilesByKey(updatedFiles);

      console.log('✅ Archivos subidos correctamente.');
      
      // Ahora verificar si hay cambios en datos personales
      const dpId = usuario?.id || editData?.id;
      const payload = { ...editData };
      
      // Eliminar campos no permitidos para la actualización
      delete payload.user_id;
      delete payload.user_name;
      delete payload.user_email;
      delete payload.user_created_at;
      delete payload.id;
      delete payload.created_at;
      delete payload.documents; // NO enviar documents, se actualiza por separado via /api/upload
      delete payload.dp_created_at;
      delete payload.dp_updated_at;
      
      // Verificar si hay cambios reales comparando con usuario actual
      const hayCambiosReales = Object.keys(payload).some(key => {
        const valorNuevo = payload[key];
        const valorActual = (usuario as any)?.[key];
        return valorNuevo !== valorActual && valorNuevo !== '' && valorNuevo != null;
      });
      
      console.log('� ¿Hay cambios en datos personales?', hayCambiosReales);
      console.log('🔍 Payload a verificar:', payload);
      
      if (!hayCambiosReales) {
        console.log('⏭️ Sin cambios en formulario. Solo archivos subidos.');
        setIsEditing(false);
        alert('Archivos subidos correctamente');
        setTimeout(() => { window.location.reload(); }, 1000);
        return;
      }

      console.log('💾 Guardando cambios en datos personales (con documents preservado)...');
      
      // Verificar si ya tiene datos personales
      const tieneDataPersonales = dpId || usuario?.numero_documento || editData?.numero_documento;
      
      if (tieneDataPersonales && dpId) {
        // ACTUALIZAR datos personales existentes (con documents preservado en backend)
        console.log(`🚀 Enviando PATCH a /api/datos-personales/${dpId}`);
        
        const res = await fetch(`/api/datos-personales/${dpId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const result = await res.json();
          setUsuario((prev) => ({ ...(prev as any), ...result.datos_personales }));
          setIsEditing(false);
          alert('Datos y archivos actualizados correctamente');
          setTimeout(() => { window.location.reload(); }, 1000);
          return;
        } else {
          const err = await res.json().catch(() => ({}));
          alert(err.error || 'Error al actualizar los datos');
          return;
        }
      } else {
        // CREAR nuevo registro de datos personales
        console.log('📝 Creando nuevo registro de datos personales...');
        const createPayload = {
          user_id: usuario?.user_id,
          primer_nombre: payload.primer_nombre,
          primer_apellido: payload.primer_apellido,
          numero_documento: payload.numero_documento,
          correo_electronico: payload.correo_electronico,
          estado: payload.estado || 'En proceso',
          segundo_nombre: payload.segundo_nombre,
          segundo_apellido: payload.segundo_apellido,
          tipo_documento: payload.tipo_documento,
          celular: payload.celular,
          genero: payload.genero,
          fecha_nacimiento: payload.fecha_nacimiento,
          estado_civil: payload.estado_civil,
          contacto_emergencia: payload.contacto_emergencia,
          telefono_emergencia: payload.telefono_emergencia,
          nivel_escolaridad: payload.nivel_escolaridad,
          profesion: payload.profesion,
          tipo_vivienda: payload.tipo_vivienda,
          ciudad_municipio_residencia: payload.ciudad_municipio_residencia,
          direccion_actual: payload.direccion_actual
        };

        const createRes = await fetch('/api/datos-personales/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(createPayload)
        });

        if (createRes.ok) {
          const createResult = await createRes.json();
          setUsuario((prev) => ({ ...(prev as any), ...createResult.datos_personales }));
          setIsEditing(false);
          alert('Datos y archivos creados correctamente');
          setTimeout(() => { window.location.reload(); }, 1000);
        } else {
          const createErr = await createRes.json().catch(() => ({}));
          alert(createErr.error || 'Error al crear los datos');
        }
      }
    } catch (error) {
      console.error('Error guardando edición:', error);
      alert('Ocurrió un error al guardar. Revisa la consola.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        {/* Nuevo Loader centralizado */}
        <div className="h-20 w-20">
          {/* Usamos el componente Loader creado en src/components/Loader.tsx */}
          {/* Import dinámico para evitar problemas en SSR si styled-components no está presente */}
          <React.Suspense fallback={<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />}> 
            {/* @ts-ignore */}
            <Loader />
          </React.Suspense>
        </div>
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
          <div className="relative">
            <Avatar className="h-20 w-20">
              {/* Mostrar avatar temporal si existe en edición, si no usar usuario existente (si tuviera) */}
              <AvatarImage src={avatarFile ? avatarFile.url : ''} alt={nombreCompleto} />
              <AvatarFallback className="text-2xl">
                <User className="h-8 w-8" />
              </AvatarFallback>
            </Avatar>
            {isEditing && (
              <div className="absolute bottom-0 right-0">
                <input ref={(el) => { avatarInputRef.current = el }} id="avatar-input" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                <Button size="sm" onClick={openAvatarDialog}>Cambiar</Button>
                {avatarFile && (
                  <Button size="sm" variant="destructive" className="ml-2" onClick={handleRemoveAvatar}>Eliminar</Button>
                )}
              </div>
            )}
          </div>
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
                        <div>
                          <Input className="mb-2" placeholder="Ciudad de residencia (ej. Bogotá, Medellín)" value={editData.ciudad_municipio_residencia || ''} onChange={(e) => handleChange('ciudad_municipio_residencia', (e.target as HTMLInputElement).value)} />
                          {isEditing && !(editData.ciudad_municipio_residencia || '').trim() && (
                            <p className="text-sm text-muted-foreground">Ciudad de residencia</p>
                          )}
                        </div>
                        <div>
                          <Input placeholder="Dirección (calle, número, barrio)" value={editData.direccion_actual || ''} onChange={(e) => handleChange('direccion_actual', (e.target as HTMLInputElement).value)} />
                          {isEditing && !(editData.direccion_actual || '').trim() && (
                            <p className="text-sm text-muted-foreground">Dirección</p>
                          )}
                        </div>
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
                  {!isEditing ? (
                    <p className="font-medium">{usuario.nivel_escolaridad || 'No especificado'}</p>
                  ) : (
                    <select className="w-full border p-2 rounded text-black dark:text-white bg-input dark:bg-muted" value={editData.nivel_escolaridad || ''} onChange={(e) => handleChange('nivel_escolaridad', e.target.value)}>
                      <option value="">Seleccionar nivel</option>
                      <option value="Primaria">Primaria</option>
                      <option value="Secundaria">Secundaria</option>
                      <option value="Técnica">Técnica</option>
                      <option value="Tecnológica">Tecnológica</option>
                      <option value="Universitaria">Universitaria</option>
                      <option value="Posgrado">Posgrado</option>
                      <option value="No especificado">No especificado</option>
                    </select>
                  )}
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    Profesión
                  </p>
                  {!isEditing ? (
                    <p className="font-medium">{usuario.profesion || 'No especificado'}</p>
                  ) : (
                    <Input value={editData.profesion || ''} onChange={(e) => handleChange('profesion', (e.target as HTMLInputElement).value)} />
                  )}
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Home className="h-4 w-4" />
                    Tipo de Vivienda
                  </p>
                  {!isEditing ? (
                    <p className="font-medium">{usuario.tipo_vivienda || 'No especificado'}</p>
                  ) : (
                    <select className="w-full border p-2 rounded text-black dark:text-white bg-input dark:bg-muted" value={editData.tipo_vivienda || ''} onChange={(e) => handleChange('tipo_vivienda', e.target.value)}>
                      <option value="">Seleccionar tipo</option>
                      <option value="Propia">Propia</option>
                      <option value="Familiar">Familiar</option>
                      <option value="Arriendo">Arriendo</option>
                      <option value="Compartida">Compartida</option>
                      <option value="Otro">Otro</option>
                    </select>
                  )}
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
                
                {usuario.dp_created_at && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Datos Personales Completados</p>
                    <p className="font-medium">
                      {new Date(usuario.dp_created_at).toLocaleDateString('es-ES', {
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
                  {!isEditing ? (
                    <p className="font-medium">{usuario.contacto_emergencia || 'No especificado'}</p>
                  ) : (
                    <Input value={editData.contacto_emergencia || ''} onChange={(e) => handleChange('contacto_emergencia', (e.target as HTMLInputElement).value)} />
                  )}
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Teléfono de Emergencia
                  </p>
                  {!isEditing ? (
                    <p className="font-medium">{usuario.telefono_emergencia || 'No especificado'}</p>
                  ) : (
                    <Input value={editData.telefono_emergencia || ''} onChange={(e) => handleChange('telefono_emergencia', (e.target as HTMLInputElement).value)} />
                  )}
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
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">Lista de documentos requeridos. (Vista previa PDF simulada)</p>
                  <ul className="space-y-2">
                    {[
                        { key: 'cc', label: 'Cédula de Ciudadanía *' },
                        { key: 'hv', label: 'Hoja de Vida *' },
                        { key: 'cert_laboral', label: 'Certificados Laborales *' },
                        { key: 'cert_acad', label: 'Certificados Académicos *' },
                        { key: 'eps', label: 'Certificado EPS *' },
                        { key: 'pension', label: 'Certificado Pensión *' },
                        { key: 'arl', label: 'Certificado ARL' },
                        { key: 'bancario', label: 'Certificado Bancario *' },
                        { key: 'ant_disc', label: 'Certificado Antecedentes Disciplinarios' },
                        { key: 'ant_fisc', label: 'Certificado Antecedentes Fiscales' },
                        { key: 'ant_pen', label: 'Certificado Antecedentes Penales' },
                        { key: 'libreta', label: 'Libreta Militar (Hombres)' },
                        { key: 'cert_med', label: 'Certificado Médico Ocupacional' },
                        { key: 'ref', label: 'Referencias Personales' }
                      ].map(d => (
                        <li key={d.key} className="flex items-center justify-between border p-3 rounded">
                          <div>
                            <div className="font-medium">{d.label}</div>
                            <div className="text-sm text-muted-foreground">{(filesByKey[d.key]?.name) ? filesByKey[d.key].name : 'Sin archivo'}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            {isEditing ? (
                              <>
                                <input ref={(el) => { fileInputsRef.current[d.key] = el }} id={`file-${d.key}`} type="file" accept="application/pdf" className="hidden" onChange={(e) => handleFileChange(e, d.key)} />
                                <Button size="sm" onClick={() => openFileDialog(d.key)}>Subir</Button>
                                {filesByKey[d.key] && (
                                  <>
                                    <Button size="sm" variant="ghost" onClick={() => handleViewFile(d.key)}>Ver</Button>
                                    <Button size="sm" variant="outline" onClick={() => handleDownloadFile(d.key)}>
                                      <Download className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={() => handleRemoveFile(d.key)}>Eliminar</Button>
                                  </>
                                )}
                              </>
                            ) : (
                              // Modo lectura: mostrar 'Ver' y 'Descargar' si hay archivo
                              filesByKey[d.key] ? (
                                <>
                                  <Button size="sm" variant="ghost" onClick={() => handleViewFile(d.key)}>Ver</Button>
                                  <Button size="sm" variant="outline" onClick={() => handleDownloadFile(d.key)} title="Descargar archivo">
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </>
                              ) : null
                            )}
                          </div>
                        </li>
                      ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}