export type Vacancy = {
  id: string;
  title: string;
  department: string;
  location: string;
  type: 'Tiempo Completo' | 'Medio Tiempo' | 'Remoto';
  description: string;
};

export type UserEstado = 'En proceso' | 'Aprobado' | 'Rechazado' | 'Contratado' | 'Despedido';

export type User = {
  id: string;
  email: string;
  password?: string; // No mostrar en frontend
  name: string;
  created_at: Date;
  estado?: UserEstado; // Campo adicional que se agregará
};

export type TipoDocumento = 'Cedula de Ciudadania' | 'Cedula de Extranjeria' | 'Pasaporte' | 'Tarjeta de Identidad';
export type Genero = 'Masculino' | 'Femenino' | 'Otro' | 'Prefiero no decir';
export type EstadoCivil = 'Soltero' | 'Casado' | 'Union Libre' | 'Divorciado' | 'Viudo';

export type DatosPersonales = {
  id?: string;
  user_id: string;
  
  // Nombres
  primer_nombre: string;
  segundo_nombre?: string;
  primer_apellido: string;
  segundo_apellido?: string;
  
  // Documento
  tipo_documento: TipoDocumento;
  numero_documento: string;
  
  // Contacto
  celular: string;
  correo_electronico: string;
  
  // Información personal
  genero: Genero;
  fecha_nacimiento: string; // ISO date string
  estado_civil: EstadoCivil;
  contacto_emergencia: string;
  telefono_emergencia: string;
  
  // Educación y profesión
  nivel_escolaridad: string;
  profesion?: string;
  tipo_vivienda?: string;
  
  // Ubicación
  ciudad_municipio_residencia: string;
  direccion_actual: string;
  
  // Estado
  estado?: UserEstado;
  
  // Timestamps
  created_at?: Date;
  updated_at?: Date;
};

export type RegistroCompleto = {
  user: User;
  datos_personales: DatosPersonales;
};
