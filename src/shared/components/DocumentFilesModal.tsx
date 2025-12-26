import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/ui/dialog';
import { Button } from '@/ui/button';
import { Badge } from '@/ui/badge';
import { Eye, Check, X } from 'lucide-react';

type DocumentItem = {
  key: string;
  label: string;
  required: boolean;
  file?: {
    filename: string;
    url: string;
    downloadLink?: string;
    uploadedAt?: string;
  };
  status?: 'aprobado' | 'rechazado' | 'pendiente';
};

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  userName: string;
  documents: DocumentItem[];
  onChangeStatus?: (docKey: string, status: 'aprobado' | 'rechazado' | 'pendiente') => void;
};

export default function DocumentFilesModal({ open, onOpenChange, userName, documents, onChangeStatus }: Props) {
  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'aprobado': return 'bg-green-100 text-green-800';
      case 'rechazado': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'aprobado': return 'Aprobado';
      case 'rechazado': return 'Rechazado';
      default: return 'Pendiente';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Documentos de {userName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">No se encontraron documentos.</p>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => (
                <div key={doc.key} className="flex items-center justify-between border p-4 rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{doc.label}</h4>
                      {doc.required && <span className="text-red-500 text-sm">*</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      {doc.file ? (
                        <>
                          <span className="text-sm text-gray-600">{doc.file.filename}</span>
                        </>
                      ) : (
                        <span className="text-sm text-gray-400">Sin archivo</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {doc.file ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(doc.file!.url, '_blank')}
                          className="flex items-center gap-1"
                        >
                          <Eye className="h-4 w-4" />
                          Ver
                        </Button>
                      </>
                    ) : (
                      <span className="text-sm text-gray-400">No disponible</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
