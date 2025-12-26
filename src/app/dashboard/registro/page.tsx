'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
const Loader = dynamic(() => import('@/shared/components/Loader'), { ssr: false });
import { DatosPersonales, TipoDocumento, Genero, EstadoCivil, UserEstado } from '@/core/types';
import { Button } from '@/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/ui/dialog';
import { Input } from '@/ui/input';
import { Label } from '@/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/select';
import { Badge } from '@/ui/badge';
import { Separator } from '@/ui/separator';
import { Alert, AlertDescription } from '@/ui/alert';
import { Eye, Plus, Loader2, User, FileText, Phone, MapPin, Briefcase, AlertCircle, CheckCircle } from 'lucide-react';
import Link from 'next/link';

type RegistroConDatos = {
  user_id: string;
  user_name: string;
  user_email: string;
  user_created_at: Date;
  user_cedula?: string;
  
  // Datos personales (pueden ser null si no existen)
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
  // estado ahora proviene de users
  estado?: UserEstado;
  user_estado?: UserEstado;
  created_at?: Date;
  updated_at?: Date;
};

export default function RegistroPage() {
  const [registros, setRegistros] = useState<RegistroConDatos[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    // User info
    user_name: '',
    user_email: '',
    user_password: '',
    
    // Datos personales
    primer_nombre: '',
    segundo_nombre: '',
    primer_apellido: '',
    segundo_apellido: '',
    tipo_documento: 'Cedula de Ciudadania' as TipoDocumento,
    numero_documento: '',
    celular: '',
    correo_electronico: '',
    genero: 'Masculino' as Genero,
    fecha_nacimiento: '',
    estado_civil: 'Soltero' as EstadoCivil,
    contacto_emergencia: '',
    telefono_emergencia: '',
    nivel_escolaridad: '',
    profesion: '',
    tipo_vivienda: '',
    ciudad_municipio_residencia: '',
    direccion_actual: '',
    estado: 'En proceso' as UserEstado,
  });

  const estadoColors: Record<UserEstado, string> = {
    'En proceso': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Aprobado': 'bg-green-100 text-green-800 border-green-200',
    'Rechazado': 'bg-red-100 text-red-800 border-red-200',
    'Contratado': 'bg-blue-100 text-blue-800 border-blue-200',
    'Despedido': 'bg-gray-100 text-gray-800 border-gray-200',
  };

  // Validación en tiempo real
  const validateField = (field: string, value: string) => {
    const newErrors = { ...errors };
    
    switch (field) {
      case 'user_email':
      case 'correo_electronico':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors[field] = 'Email no válido';
        } else {
          delete newErrors[field];
        }
        break;
      case 'numero_documento':
        if (value && !/^\d+$/.test(value)) {
          newErrors[field] = 'Solo se permiten números';
        } else {
          delete newErrors[field];
        }
        break;
      case 'celular':
      case 'telefono_emergencia':
        if (value && !/^[\d\s\-\+\(\)]+$/.test(value)) {
          newErrors[field] = 'Formato de teléfono no válido';
        } else {
          delete newErrors[field];
        }
        break;
      case 'user_password':
        if (value && value.length < 6) {
          newErrors[field] = 'La contraseña debe tener al menos 6 caracteres';
        } else {
          delete newErrors[field];
        }
        break;
      default:
        if (value.trim()) {
          delete newErrors[field];
        }
        break;
    }
    
    setErrors(newErrors);
  };

  const fetchRegistros = async () => {
    try {
      const { apiGet } = await import('@/core/utils/http-client');
      const response = await apiGet('/api/datos-personales');
      
      if (response.success) {
        setRegistros(response.data || []);
      } else {
        console.error('Error fetching registros:', response.error?.message);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistros();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccess(false);
    setErrors({}); // Limpiar errores previos

    // Validación final
    const requiredFields = [
      'user_name', 'user_email', 'user_password',
      'primer_nombre', 'primer_apellido', 'numero_documento',
      'celular', 'correo_electronico', 'fecha_nacimiento',
      'contacto_emergencia', 'telefono_emergencia', 'nivel_escolaridad',
      'ciudad_municipio_residencia', 'direccion_actual'
    ];

    const newErrors: Record<string, string> = {};
    requiredFields.forEach(field => {
      if (!formData[field as keyof typeof formData]) {
        newErrors[field] = 'Este campo es requerido';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const { apiPost } = await import('@/core/utils/http-client');
      const response = await apiPost('/api/datos-personales', formData);

      if (response.success) {
        // Éxito: mostrar mensaje, refrescar lista, limpiar form y cerrar modal
        setSuccess(true);
        await fetchRegistros();
        resetForm();
        
        // Cerrar el modal después de mostrar el éxito por 1.5 segundos
        setTimeout(() => {
          setIsDialogOpen(false);
          setSuccess(false);
        }, 1500);
      } else {
        // Error del servidor: mostrar mensaje pero mantener modal abierto
        const errorMessage = response.error?.message || 'Error al crear registro';
        setErrors({ submit: errorMessage });
      }
    } catch (error) {
      // Error de conexión: mostrar mensaje pero mantener modal abierto
      console.error('Error:', error);
      setErrors({ submit: 'Error de conexión. Verifica tu conexión a internet e intenta nuevamente.' });
    } finally {
      // SIEMPRE desbloquear el botón
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      user_name: '',
      user_email: '',
      user_password: '',
      primer_nombre: '',
      segundo_nombre: '',
      primer_apellido: '',
      segundo_apellido: '',
      tipo_documento: 'Cedula de Ciudadania',
      numero_documento: '',
      celular: '',
      correo_electronico: '',
      genero: 'Masculino',
      fecha_nacimiento: '',
      estado_civil: 'Soltero',
      contacto_emergencia: '',
      telefono_emergencia: '',
      nivel_escolaridad: '',
      profesion: '',
      tipo_vivienda: '',
      ciudad_municipio_residencia: '',
      direccion_actual: '',
      estado: 'En proceso',
    });
    setErrors({});
    setSuccess(false);
  };

  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      // Si se cierra el modal, limpiar el formulario
      resetForm();
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    validateField(field, value);
  };

  // Cambiar estado de registro desde la lista (guarda solo el estado)
  const handleEstadoChange = async (registro: RegistroConDatos, nuevoEstado: UserEstado) => {
    // Optimista: actualizar UI inmediatamente (usamos user_estado)
    setRegistros(prev => prev.map(r => r.user_id === registro.user_id ? { ...r, user_estado: nuevoEstado } : r));

    try {
      // Actualizar directamente en la tabla users
      const res = await fetch(`/api/usuario/${registro.user_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });
      if (!res.ok) throw new Error('Error actualizando estado de usuario');
    } catch (err) {
      console.error(err);
      // Revertir optimista si falla
      await fetchRegistros();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader />
      </div>
    );
  }

  return (
    <div className="w-full p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Registro de Usuarios</h1>
          <p className="text-muted-foreground">
            Gestiona el registro y estado de los usuarios
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" />
              Agregar Usuario
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[900px] max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center">
                Formulario de Registro
              </DialogTitle>
            </DialogHeader>

            {success && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  ¡Usuario registrado exitosamente!
                </AlertDescription>
              </Alert>
            )}

            {errors.submit && (
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  <div className="space-y-1">
                    <p className="font-medium">Error al guardar el registro:</p>
                    <p>{errors.submit}</p>
                    <p className="text-sm">Por favor, revisa los datos e intenta nuevamente.</p>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Información de Usuario */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    Información de Usuario
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="user_name" className="text-sm font-medium">
                        Nombre de Usuario *
                      </Label>
                      <Input
                        id="user_name"
                        value={formData.user_name}
                        onChange={(e) => handleInputChange('user_name', e.target.value)}
                        className={errors.user_name ? 'border-red-300' : ''}
                        placeholder="Ingresa el nombre de usuario"
                        required
                      />
                      {errors.user_name && (
                        <p className="text-sm text-red-600">{errors.user_name}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="user_email" className="text-sm font-medium">
                        Email Usuario *
                      </Label>
                      <Input
                        id="user_email"
                        type="email"
                        value={formData.user_email}
                        onChange={(e) => handleInputChange('user_email', e.target.value)}
                        className={errors.user_email ? 'border-red-300' : ''}
                        placeholder="usuario@ejemplo.com"
                        required
                      />
                      {errors.user_email && (
                        <p className="text-sm text-red-600">{errors.user_email}</p>
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-1">
                      <Label htmlFor="user_password" className="text-sm font-medium">
                        Contraseña *
                      </Label>
                      <Input
                        id="user_password"
                        type="password"
                        value={formData.user_password}
                        onChange={(e) => handleInputChange('user_password', e.target.value)}
                        className={errors.user_password ? 'border-red-300' : ''}
                        placeholder="Mínimo 6 caracteres"
                        required
                      />
                      {errors.user_password && (
                        <p className="text-sm text-red-600">{errors.user_password}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Información Personal */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Información Personal
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Nombres */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="primer_nombre" className="text-sm font-medium">
                        Primer Nombre *
                      </Label>
                      <Input
                        id="primer_nombre"
                        value={formData.primer_nombre}
                        onChange={(e) => handleInputChange('primer_nombre', e.target.value)}
                        className={errors.primer_nombre ? 'border-red-300' : ''}
                        placeholder="Primer nombre"
                        required
                      />
                      {errors.primer_nombre && (
                        <p className="text-sm text-red-600">{errors.primer_nombre}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="segundo_nombre" className="text-sm font-medium">
                        Segundo Nombre
                      </Label>
                      <Input
                        id="segundo_nombre"
                        value={formData.segundo_nombre}
                        onChange={(e) => handleInputChange('segundo_nombre', e.target.value)}
                        placeholder="Segundo nombre (opcional)"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="primer_apellido" className="text-sm font-medium">
                        Primer Apellido *
                      </Label>
                      <Input
                        id="primer_apellido"
                        value={formData.primer_apellido}
                        onChange={(e) => handleInputChange('primer_apellido', e.target.value)}
                        className={errors.primer_apellido ? 'border-red-300' : ''}
                        placeholder="Primer apellido"
                        required
                      />
                      {errors.primer_apellido && (
                        <p className="text-sm text-red-600">{errors.primer_apellido}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="segundo_apellido" className="text-sm font-medium">
                        Segundo Apellido
                      </Label>
                      <Input
                        id="segundo_apellido"
                        value={formData.segundo_apellido}
                        onChange={(e) => handleInputChange('segundo_apellido', e.target.value)}
                        placeholder="Segundo apellido (opcional)"
                      />
                    </div>
                  </div>

                  {/* Documento */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="tipo_documento" className="text-sm font-medium">
                        Tipo de Documento *
                      </Label>
                      <Select 
                        value={formData.tipo_documento} 
                        onValueChange={(value) => handleInputChange('tipo_documento', value)}
                      >
                        <SelectTrigger className={errors.tipo_documento ? 'border-red-300' : ''}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Cedula de Ciudadania">Cédula de Ciudadanía</SelectItem>
                          <SelectItem value="Cedula de Extranjeria">Cédula de Extranjería</SelectItem>
                          <SelectItem value="Pasaporte">Pasaporte</SelectItem>
                          <SelectItem value="Tarjeta de Identidad">Tarjeta de Identidad</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="numero_documento" className="text-sm font-medium">
                        Número de Documento *
                      </Label>
                      <Input
                        id="numero_documento"
                        value={formData.numero_documento}
                        onChange={(e) => handleInputChange('numero_documento', e.target.value)}
                        className={errors.numero_documento ? 'border-red-300' : ''}
                        placeholder="Ej: 1234567890"
                        required
                      />
                      {errors.numero_documento && (
                        <p className="text-sm text-red-600">{errors.numero_documento}</p>
                      )}
                    </div>
                  </div>

                  {/* Información Personal Adicional */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="genero" className="text-sm font-medium">
                        Género *
                      </Label>
                      <Select 
                        value={formData.genero} 
                        onValueChange={(value) => handleInputChange('genero', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Masculino">Masculino</SelectItem>
                          <SelectItem value="Femenino">Femenino</SelectItem>
                          <SelectItem value="Otro">Otro</SelectItem>
                          <SelectItem value="Prefiero no decir">Prefiero no decir</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fecha_nacimiento" className="text-sm font-medium">
                        Fecha de Nacimiento *
                      </Label>
                      <Input
                        id="fecha_nacimiento"
                        type="date"
                        value={formData.fecha_nacimiento}
                        onChange={(e) => handleInputChange('fecha_nacimiento', e.target.value)}
                        className={errors.fecha_nacimiento ? 'border-red-300' : ''}
                        required
                      />
                      {errors.fecha_nacimiento && (
                        <p className="text-sm text-red-600">{errors.fecha_nacimiento}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="estado_civil" className="text-sm font-medium">
                        Estado Civil *
                      </Label>
                      <Select 
                        value={formData.estado_civil} 
                        onValueChange={(value) => handleInputChange('estado_civil', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Soltero">Soltero/a</SelectItem>
                          <SelectItem value="Casado">Casado/a</SelectItem>
                          <SelectItem value="Union Libre">Unión Libre</SelectItem>
                          <SelectItem value="Divorciado">Divorciado/a</SelectItem>
                          <SelectItem value="Viudo">Viudo/a</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Información de Contacto */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Phone className="h-5 w-5 text-primary" />
                    Información de Contacto
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="celular" className="text-sm font-medium">
                        Celular *
                      </Label>
                      <Input
                        id="celular"
                        value={formData.celular}
                        onChange={(e) => handleInputChange('celular', e.target.value)}
                        className={errors.celular ? 'border-red-300' : ''}
                        placeholder="Ej: +57 300 123 4567"
                        required
                      />
                      {errors.celular && (
                        <p className="text-sm text-red-600">{errors.celular}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="correo_electronico" className="text-sm font-medium">
                        Correo Electrónico *
                      </Label>
                      <Input
                        id="correo_electronico"
                        type="email"
                        value={formData.correo_electronico}
                        onChange={(e) => handleInputChange('correo_electronico', e.target.value)}
                        className={errors.correo_electronico ? 'border-red-300' : ''}
                        placeholder="correo@ejemplo.com"
                        required
                      />
                      {errors.correo_electronico && (
                        <p className="text-sm text-red-600">{errors.correo_electronico}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contacto_emergencia" className="text-sm font-medium">
                        Contacto de Emergencia *
                      </Label>
                      <Input
                        id="contacto_emergencia"
                        value={formData.contacto_emergencia}
                        onChange={(e) => handleInputChange('contacto_emergencia', e.target.value)}
                        className={errors.contacto_emergencia ? 'border-red-300' : ''}
                        placeholder="Nombre del contacto"
                        required
                      />
                      {errors.contacto_emergencia && (
                        <p className="text-sm text-red-600">{errors.contacto_emergencia}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="telefono_emergencia" className="text-sm font-medium">
                        Teléfono de Emergencia *
                      </Label>
                      <Input
                        id="telefono_emergencia"
                        value={formData.telefono_emergencia}
                        onChange={(e) => handleInputChange('telefono_emergencia', e.target.value)}
                        className={errors.telefono_emergencia ? 'border-red-300' : ''}
                        placeholder="Teléfono del contacto"
                        required
                      />
                      {errors.telefono_emergencia && (
                        <p className="text-sm text-red-600">{errors.telefono_emergencia}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Información Académica y Profesional */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-primary" />
                    Información Académica y Profesional
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="nivel_escolaridad" className="text-sm font-medium">
                        Nivel de Escolaridad *
                      </Label>
                      <Input
                        id="nivel_escolaridad"
                        value={formData.nivel_escolaridad}
                        onChange={(e) => handleInputChange('nivel_escolaridad', e.target.value)}
                        className={errors.nivel_escolaridad ? 'border-red-300' : ''}
                        placeholder="Ej: Universitario"
                        required
                      />
                      {errors.nivel_escolaridad && (
                        <p className="text-sm text-red-600">{errors.nivel_escolaridad}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profesion" className="text-sm font-medium">
                        Profesión
                      </Label>
                      <Input
                        id="profesion"
                        value={formData.profesion}
                        onChange={(e) => handleInputChange('profesion', e.target.value)}
                        placeholder="Ej: Ingeniero de Sistemas"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tipo_vivienda" className="text-sm font-medium">
                        Tipo de Vivienda
                      </Label>
                      <Input
                        id="tipo_vivienda"
                        value={formData.tipo_vivienda}
                        onChange={(e) => handleInputChange('tipo_vivienda', e.target.value)}
                        placeholder="Ej: Casa propia"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Información de Ubicación */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Información de Ubicación
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ciudad_municipio_residencia" className="text-sm font-medium">
                        Ciudad/Municipio de Residencia *
                      </Label>
                      <Input
                        id="ciudad_municipio_residencia"
                        value={formData.ciudad_municipio_residencia}
                        onChange={(e) => handleInputChange('ciudad_municipio_residencia', e.target.value)}
                        className={errors.ciudad_municipio_residencia ? 'border-red-300' : ''}
                        placeholder="Ej: Bogotá"
                        required
                      />
                      {errors.ciudad_municipio_residencia && (
                        <p className="text-sm text-red-600">{errors.ciudad_municipio_residencia}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="direccion_actual" className="text-sm font-medium">
                        Dirección Actual *
                      </Label>
                      <Input
                        id="direccion_actual"
                        value={formData.direccion_actual}
                        onChange={(e) => handleInputChange('direccion_actual', e.target.value)}
                        className={errors.direccion_actual ? 'border-red-300' : ''}
                        placeholder="Ej: Calle 123 # 45-67"
                        required
                      />
                      {errors.direccion_actual && (
                        <p className="text-sm text-red-600">{errors.direccion_actual}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Estado */}
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-2">
                    <Label htmlFor="estado" className="text-sm font-medium">
                      Estado del Registro
                    </Label>
                    <Select 
                      value={formData.estado} 
                      onValueChange={(value) => handleInputChange('estado', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="En proceso">En proceso</SelectItem>
                        <SelectItem value="Aprobado">Aprobado</SelectItem>
                        <SelectItem value="Rechazado">Rechazado</SelectItem>
                        <SelectItem value="Contratado">Contratado</SelectItem>
                        <SelectItem value="Despedido">Despedido</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
              
              <Separator />
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDialogChange(false)}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button 
                  type="button"
                  variant="ghost"
                  onClick={resetForm}
                  disabled={isSubmitting}
                >
                  Limpiar Formulario
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className={isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}
                >
                  {isSubmitting && <span className="mr-2"><Loader /></span>}
                  {isSubmitting ? 'Guardando...' : 'Guardar Registro'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
        </CardHeader>
        <CardContent>
          {registros.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No hay registros</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Documento/ID</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Perfil</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registros.map((registro) => (
                  <TableRow key={registro.user_id}>
                    <TableCell className="font-medium">
                      {registro.user_cedula || registro.numero_documento || registro.user_id}
                    </TableCell>
                    <TableCell>
                      {registro.primer_nombre && registro.primer_apellido 
                        ? `${registro.primer_nombre} ${registro.primer_apellido}`
                        : registro.user_name
                      }
                    </TableCell>
                    <TableCell>
                      {registro.correo_electronico || registro.user_email}
                    </TableCell>
                    <TableCell>
                      {registro.celular || 'No disponible'}
                    </TableCell>
                    <TableCell>
                      <Select value={registro.user_estado || registro.estado || 'En proceso'} onValueChange={(v) => handleEstadoChange(registro, v as UserEstado)}>
                        <SelectTrigger className={estadoColors[registro.user_estado || registro.estado || 'En proceso'] + ' w-48'}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="En proceso">En proceso</SelectItem>
                          <SelectItem value="Aprobado">Aprobado</SelectItem>
                          <SelectItem value="Rechazado">Rechazado</SelectItem>
                          <SelectItem value="Contratado">Contratado</SelectItem>
                          <SelectItem value="Despedido">Despedido</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                      >
                        <Link href={`/dashboard/perfil/${registro.user_id}`}>
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">Ver perfil</span>
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

