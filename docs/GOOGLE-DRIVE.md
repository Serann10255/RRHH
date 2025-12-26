# 📁 Google Drive Integration - Talentox 2.0

## 📋 Descripción

Integración completa con Google Drive para el almacenamiento de documentos de usuarios. Los archivos se guardan en el Google Drive del administrador con estructura organizada por usuario.

## ✅ Estado: FUNCIONANDO

La integración está completamente implementada y operativa.

---

## 🏗️ Arquitectura

### Estructura de Carpetas en Google Drive

```
Mi Drive/
└── Talentox_Documentos/
    ├── Juan_Perez_1/
    │   ├── cc.pdf
    │   ├── titulo_bachillerato.pdf
    │   ├── certificado_salud.pdf
    │   └── avatar.jpg
    ├── Maria_Lopez_2/
    │   └── ...
    └── ...
```

### Base de Datos

- **Tabla**: `datos_personales`
- **Campo**: `documents` (JSONB)
- **Contenido**: Referencias a archivos en Google Drive

```json
{
  "cc": {
    "url": "https://drive.google.com/file/d/XXX/view",
    "downloadLink": "https://drive.google.com/uc?export=download&id=XXX",
    "filename": "cedula.pdf"
  },
  "titulo_bachillerato": { ... },
  ...
}
```

---

## 📁 Archivos Principales

### Backend

- **`src/services/google-drive/drive-service.ts`**
  - Servicio singleton para interactuar con Google Drive API
  - Maneja autenticación OAuth2
  - Operaciones: upload, createFolder, getTalentoxMainFolder, getUserFolder

- **`src/app/api/upload/route.ts`**
  - Endpoint POST para subir archivos
  - Crea carpetas por usuario automáticamente
  - Guarda referencias en base de datos

- **`src/app/api/google-drive-auth/route.ts`**
  - Genera URL de autorización OAuth2

- **`src/app/api/google-drive-callback/route.ts`**
  - Procesa callback de Google OAuth
  - Guarda token de acceso en `token.json`

### Frontend

- **`src/app/dashboard/perfil/[id]/page.tsx`**
  - Página de perfil con carga de documentos
  - Upload diferido (al hacer clic en "Guardar")
  - Botones de ver/descargar documentos

- **`src/app/auth-drive/page.tsx`**
  - Página de autenticación para administrador
  - Solo se usa una vez para conectar Google Drive

- **`src/shared/components/OAuthHandler.tsx`**
  - Intercepta código OAuth en página principal
  - Redirige al callback correcto

---

## 🔐 Configuración Inicial (Una sola vez)

### 1. Google Cloud Console

URL: https://console.cloud.google.com/apis/credentials?project=talentox

**Configuración OAuth 2.0:**

- **Orígenes de JavaScript autorizados:**
  ```
  http://localhost:9002
  ```

- **URIs de redirección autorizadas:**
  ```
  http://localhost:9002/api/google-drive-callback
  ```

### 2. Credenciales

Archivo: `credentials.json` (raíz del proyecto)

```json
{
  "web": {
    "client_id": "TU_CLIENT_ID",
    "client_secret": "TU_CLIENT_SECRET",
    "redirect_uris": [
      "http://localhost:9002/api/google-drive-callback"
    ],
    "javascript_origins": [
      "http://localhost:9002"
    ]
  }
}
```

### 3. Autenticación

1. Ir a: `http://localhost:9002/auth-drive`
2. Click en "Conectar Google Drive"
3. Autorizar la aplicación
4. Listo! Se crea `token.json` automáticamente

---

## 🚀 Uso

### Para el Administrador

1. Autenticarse una sola vez en `/auth-drive`
2. Los archivos se guardan automáticamente en su Drive

### Para los Usuarios

1. Ir a su perfil: `/dashboard/perfil/[id]`
2. Seleccionar archivos (se muestran previews)
3. Click en "Guardar" → archivos se suben a Drive
4. Ver/descargar archivos con los botones 👁️ y ⬇️

---

## 🔄 Flujo de Subida de Archivos

```mermaid
graph LR
    A[Usuario selecciona archivo] --> B[Preview local]
    B --> C[Usuario click Guardar]
    C --> D[Upload a Drive]
    D --> E[Crear carpeta usuario]
    E --> F[Subir archivo]
    F --> G[Obtener links]
    G --> H[Guardar en BD]
    H --> I[Actualizar UI]
```

---

## 🛠️ API Endpoints

### POST `/api/upload`

Sube un archivo a Google Drive.

**Headers:**
```typescript
{
  'x-filename': string;      // Nombre del archivo
  'x-user-id': string;        // ID del usuario
  'x-user-name': string;      // Nombre completo del usuario
  'x-key': string;            // Tipo de documento (cc, titulo, etc)
  'x-upload-type': 'document' | 'avatar';
}
```

**Body:** Binary file data

**Response:**
```typescript
{
  url: string;          // URL para ver el archivo
  downloadLink: string; // URL para descargar
  filename: string;     // Nombre del archivo
  folderId: string;     // ID de la carpeta en Drive
}
```

### GET `/api/google-drive-auth`

Obtiene URL de autorización o estado de autenticación.

**Response:**
```typescript
{
  authenticated?: boolean;
  authUrl?: string;
}
```

### GET `/api/google-drive-callback`

Procesa callback de OAuth2 (no llamar directamente).

---

## 📦 Dependencias

```json
{
  "googleapis": "^latest"
}
```

---

## 🔒 Seguridad

- ✅ OAuth2 con tokens seguros
- ✅ `token.json` y `credentials.json` en `.gitignore`
- ✅ Archivos públicos para lectura (solo con link)
- ✅ Carpetas organizadas por usuario
- ✅ Solo administrador puede autenticar

---

## 📝 Notas Importantes

1. **Autenticación única**: Solo el administrador debe autenticarse en `/auth-drive`
2. **Token persistente**: `token.json` mantiene la sesión activa
3. **Renovación automática**: El token se renueva automáticamente
4. **Sin almacenamiento local**: Todos los archivos van directamente a Drive
5. **Upload diferido**: Archivos se suben al hacer clic en "Guardar", no al seleccionar

---

## 🐛 Troubleshooting

### Error 401 Unauthorized
- Verificar que existe `token.json`
- Re-autenticar en `/auth-drive`

### Error 400 redirect_uri_mismatch
- Verificar configuración en Google Cloud Console
- URI debe ser exacta: `http://localhost:9002/api/google-drive-callback`

### Archivos no se suben
- Verificar logs del servidor
- Confirmar autenticación activa
- Revisar permisos de Google Drive API

---

## ✅ Checklist de Verificación

- [x] Google Drive API habilitada en Google Cloud
- [x] Credenciales OAuth 2.0 configuradas
- [x] `credentials.json` en la raíz del proyecto
- [x] Autenticado en `/auth-drive` (existe `token.json`)
- [x] Campo `documents` en tabla `datos_personales`
- [x] Endpoint `/api/upload` funcionando
- [x] Upload diferido implementado
- [x] Botones ver/descargar operativos

---

## 📞 Soporte

Si hay problemas:
1. Revisar logs del servidor
2. Verificar autenticación en `/auth-drive`
3. Confirmar estructura de base de datos
4. Validar configuración en Google Cloud Console
