import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

const CREDENTIALS_PATH = path.join(process.cwd(), 'credentials.json');
const SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.file'
];

export class GoogleDriveService {
  private static instance: GoogleDriveService;
  private auth: any;

  private constructor() {
    try {
      const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf-8'));
      
      // Usar autenticación de cuenta de servicio
      this.auth = new google.auth.GoogleAuth({
        credentials: credentials,
        scopes: SCOPES,
      });

      console.log('✓ Google Drive service initialized with service account');
    } catch (error) {
      console.error('Error initializing Google Drive service:', error);
      throw error;
    }
  }

  public static getInstance(): GoogleDriveService {
    if (!GoogleDriveService.instance) {
      GoogleDriveService.instance = new GoogleDriveService();
    }
    return GoogleDriveService.instance;
  }

  /**
   * Verifica si la autenticación está disponible (siempre true para cuenta de servicio)
   */
  public isAuthenticated(): boolean {
    return true;
  }



  /**
   * Sube un archivo a Google Drive usando supportsAllDrives
   */
  public async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    folderId?: string
  ): Promise<{ id: string; webViewLink: string; webContentLink: string; downloadLink: string }> {
    if (!this.isAuthenticated()) {
      throw new Error('No authenticated. Please authenticate first.');
    }

    const drive = google.drive({ version: 'v3', auth: this.auth });

    const fileMetadata: any = {
      name: fileName,
    };

    if (folderId) {
      fileMetadata.parents = [folderId];
    }

    const media = {
      mimeType: mimeType,
      body: require('stream').Readable.from(fileBuffer),
    };

    try {
      console.log('📤 Subiendo archivo:', fileName, 'a carpeta:', folderId);
      
      const file = await drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id,webViewLink,webContentLink,parents',
        supportsAllDrives: true,
      });

      console.log('✓ Archivo subido exitosamente:', file.data.id);

      // Intentar hacer el archivo público para lectura (opcional)
      try {
        await drive.permissions.create({
          fileId: file.data.id!,
          requestBody: {
            role: 'reader',
            type: 'anyone',
          },
          supportsAllDrives: true,
        });
        console.log('✓ Permisos públicos agregados');
      } catch (permError) {
        console.warn('⚠️ Permisos públicos no agregados (puede ser normal en unidades compartidas)');
      }

      // Link directo de descarga
      const downloadLink = `https://drive.google.com/uc?export=download&id=${file.data.id!}`;

      return {
        id: file.data.id!,
        webViewLink: file.data.webViewLink!,
        webContentLink: file.data.webContentLink!,
        downloadLink: downloadLink,
      };
    } catch (error) {
      console.error('Error uploading file to Google Drive:', error);
      
      // Si el error es de cuota, sugerir soluciones
      if (error instanceof Error && error.message.includes('storage quota')) {
        throw new Error('La cuenta de servicio necesita acceso a una unidad compartida (Shared Drive) para subir archivos. Contacta al administrador para configurar una unidad compartida.');
      }
      
      throw error;
    }
  }

  /**
   * Crea una carpeta en Google Drive
   */
  public async createFolder(
    folderName: string,
    parentFolderId?: string
  ): Promise<string> {
    if (!this.isAuthenticated()) {
      throw new Error('No authenticated. Please authenticate first.');
    }

    const drive = google.drive({ version: 'v3', auth: this.auth });

    const fileMetadata: any = {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
    };

    if (parentFolderId) {
      fileMetadata.parents = [parentFolderId];
    }

    try {
      console.log('📁 Creando carpeta:', folderName, parentFolderId ? `en parent: ${parentFolderId}` : 'en raíz');
      
      const folder = await drive.files.create({
        requestBody: fileMetadata,
        fields: 'id, name, parents',
        supportsAllDrives: true,
      });

      console.log('✓ Carpeta creada:', folder.data.name, 'ID:', folder.data.id);
      
      // Hacer la carpeta pública para lectura si es la carpeta principal
      if (!parentFolderId) {
        try {
          await drive.permissions.create({
            fileId: folder.data.id!,
            requestBody: {
              role: 'reader',
              type: 'anyone',
            },
            supportsAllDrives: true,
          });
          console.log('✓ Permisos públicos agregados a la carpeta');
        } catch (permError) {
          console.warn('⚠️ No se pudieron agregar permisos públicos:', permError);
        }
      }

      return folder.data.id!;
    } catch (error) {
      console.error('Error creating folder in Google Drive:', error);
      throw error;
    }
  }

  /**
   * Elimina un archivo de Google Drive
   */
  public async deleteFile(fileId: string): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('No authenticated. Please authenticate first.');
    }

    const drive = google.drive({ version: 'v3', auth: this.auth });

    try {
      await drive.files.delete({
        fileId: fileId,
      });
    } catch (error) {
      console.error('Error deleting file from Google Drive:', error);
      throw error;
    }
  }

  /**
   * Lista las carpetas disponibles para debug
   */
  public async listAvailableFolders(): Promise<any[]> {
    const drive = google.drive({ version: 'v3', auth: this.auth });
    
    try {
      const response = await drive.files.list({
        q: "mimeType='application/vnd.google-apps.folder' and trashed=false",
        fields: 'files(id, name, owners, capabilities, driveId)',
        pageSize: 100,
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
      });

      console.log('📁 Carpetas disponibles:', response.data.files?.map(f => ({ 
        id: f.id, 
        name: f.name, 
        driveId: f.driveId 
      })));
      return response.data.files || [];
    } catch (error) {
      console.error('Error listing folders:', error);
      return [];
    }
  }

  /**
   * Obtiene la unidad compartida de Talentox
   */
  public async getTalentoxMainFolder(): Promise<string> {
    if (!this.isAuthenticated()) {
      throw new Error('No authenticated. Please authenticate first.');
    }

    // ID de la unidad compartida Talentox_Documentos
    const SHARED_DRIVE_ID = '1MtMC5XSs30tP618FM0OED0v9uj7amDnR';
    
    console.log('✓ Usando unidad compartida con ID:', SHARED_DRIVE_ID);
    return SHARED_DRIVE_ID;
  }

  /**
   * Obtiene la carpeta del usuario o la crea si no existe
   * La carpeta del usuario está dentro de la unidad compartida de Talentox
   */
  public async getUserFolder(userId: string, userName?: string): Promise<string> {
    if (!this.isAuthenticated()) {
      throw new Error('No authenticated. Please authenticate first.');
    }

    const drive = google.drive({ version: 'v3', auth: this.auth });
    
    // Usar directamente el ID de la unidad compartida
    const sharedDriveId = await this.getTalentoxMainFolder();
    
    // Nombre de la carpeta del usuario
    const userFolderName = userName 
      ? `${userName}_${userId.substring(0, 8)}` 
      : `Usuario_${userId.substring(0, 8)}`;

    try {
      console.log('🔍 Buscando carpeta de usuario en unidad compartida:', sharedDriveId);
      
      // Buscar si la carpeta del usuario ya existe dentro de la unidad compartida
      const response = await drive.files.list({
        q: `name='${userFolderName}' and '${sharedDriveId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        fields: 'files(id, name)',
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
      });

      if (response.data.files && response.data.files.length > 0) {
        console.log('✓ Carpeta de usuario encontrada:', response.data.files[0].id);
        return response.data.files[0].id!;
      } else {
        // Crear la carpeta del usuario dentro de la unidad compartida
        console.log('📁 Creando carpeta de usuario en unidad compartida:', userFolderName);
        return await this.createFolder(userFolderName, sharedDriveId);
      }
    } catch (error) {
      console.error('Error getting/creating user folder in shared drive:', error);
      throw error;
    }
  }
}

export default GoogleDriveService;
