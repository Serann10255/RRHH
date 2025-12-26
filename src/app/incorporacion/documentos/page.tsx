"use client"

import React, { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/card"
import { Input } from '@/ui/input'
import { Button } from '@/ui/button'
import DocumentFilesModal from '@/shared/components/DocumentFilesModal'

type UserItem = { 
  id: string; 
  name: string; 
  numero_documento?: string; 
  cedula?: string;
}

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
}

// Lista completa de documentos requeridos para incorporación
const DOCUMENTOS_REQUERIDOS = [
  { key: 'cc', label: 'Cédula de Ciudadanía', required: true },
  { key: 'hoja_vida', label: 'Hoja de Vida', required: true },
  { key: 'certificados_laborales', label: 'Certificados Laborales', required: true },
  { key: 'certificados_academicos', label: 'Certificados Académicos', required: true },
  { key: 'certificado_eps', label: 'Certificado EPS', required: true },
  { key: 'certificado_pension', label: 'Certificado Pensión', required: true },
  { key: 'certificado_arl', label: 'Certificado ARL', required: false },
  { key: 'certificado_bancario', label: 'Certificado Bancario', required: true },
  { key: 'antecedentes_disciplinarios', label: 'Certificado Antecedentes Disciplinarios', required: false },
  { key: 'antecedentes_fiscales', label: 'Certificado Antecedentes Fiscales', required: false },
  { key: 'antecedentes_penales', label: 'Certificado Antecedentes Penales', required: false },
  { key: 'libreta_militar', label: 'Libreta Militar (Hombres)', required: false },
  { key: 'certificado_medico', label: 'Certificado Médico Ocupacional', required: false },
  { key: 'referencias_personales', label: 'Referencias Personales', required: false }
]

export default function DocumentosPage() {
  const [users, setUsers] = useState<UserItem[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<UserItem | null>(null)
  const [open, setOpen] = useState(false)
  const [documents, setDocuments] = useState<DocumentItem[]>([])

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/users')
        if (res.ok) {
          const data = await res.json()
          // mapear a UserItem: puede venir como numero_documento o cedula en users
          const mapped: UserItem[] = data.map((u: any) => ({
            id: String(u.id),
            name: u.name || u.user_name || u.email,
            numero_documento: u.numero_documento || u.numeroDocumento || u.documento || undefined,
            cedula: u.cedula || undefined
          }))

          setUsers(mapped)

          // Obtener todos los datos personales de una sola vez (la ruta GET devuelve todas las filas)
          try {
            const r = await fetch('/api/datos-personales')
            if (r.ok) {
              const allDp = await r.json()
              if (Array.isArray(allDp)) {
                // construir mapa user_id -> numero_documento
                const map = new Map<string,string>()
                allDp.forEach((row: any) => {
                  const uid = row.user_id ?? row.user_id
                  const numero = row.numero_documento || row.numeroDocumento || row.cedula || row.documento
                  if (uid && numero) map.set(String(uid), numero)
                })
                if (map.size > 0) {
                  setUsers(prev => prev.map(u => ({ ...u, numero_documento: u.numero_documento || u.cedula || map.get(u.id) })))
                }
              } else if (allDp && typeof allDp === 'object') {
                const uid = allDp.user_id || allDp.id
                const numero = allDp.numero_documento || allDp.numeroDocumento || allDp.cedula || allDp.documento
                if (uid && numero) {
                  setUsers(prev => prev.map(u => u.id === String(uid) ? { ...u, numero_documento: u.numero_documento || numero } : u))
                }
              }
            }
          } catch (e) {
            console.debug('No se pudieron obtener datos personales en lote', e)
          }
        } else {
          setUsers([])
        }
      } catch (e) {
        console.error(e)
        setUsers([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = users.filter(u => (
    u.name?.toLowerCase().includes(filter.toLowerCase()) || (u.numero_documento || u.cedula || '').includes(filter)
  ))

  const openFiles = async (user: UserItem) => {
    // establecer usuario seleccionado
    setSelected(user)
    setOpen(true)
    
    try {
      // Obtener datos del usuario con documentos Y estados
      const [userRes, statusRes] = await Promise.all([
        fetch(`/api/usuario/${user.id}`),
        fetch(`/api/usuario/${user.id}/document-status`)
      ])
      
      const userData = userRes.ok ? await userRes.json() : null
      const statusData = statusRes.ok ? await statusRes.json() : null
      
      // Actualizar selected con la cédula encontrada
      if (userData) {
        const numero = userData?.numero_documento || userData?.cedula || user.numero_documento
        if (numero) {
          setSelected(prev => prev ? { ...prev, numero_documento: numero } : prev)
        }
      }

      // Construir lista de documentos con archivos reales de Google Drive
      const userDocuments = userData?.documents || {}
      const documentStatuses = statusData?.documentStatus || {}
      
      console.log('📄 Documentos del usuario:', userDocuments)
      console.log('📋 Estados de documentos:', documentStatuses)
      
      const documentList: DocumentItem[] = DOCUMENTOS_REQUERIDOS.map(docTemplate => {
        const userFile = userDocuments[docTemplate.key]
        const currentStatus = documentStatuses[docTemplate.key]
        
        return {
          key: docTemplate.key,
          label: docTemplate.label,
          required: docTemplate.required,
          file: userFile && typeof userFile === 'object' ? {
            filename: userFile.filename || userFile.name || 'Documento',
            url: userFile.url,
            downloadLink: userFile.downloadLink,
            uploadedAt: userFile.uploadedAt
          } : undefined,
          status: currentStatus || (userFile ? 'pendiente' : undefined)
        }
      })
      
      setDocuments(documentList)
    } catch (e) {
      console.error('Error cargando documentos:', e)
      // En caso de error, mostrar lista vacía
      const emptyDocuments: DocumentItem[] = DOCUMENTOS_REQUERIDOS.map(doc => ({
        key: doc.key,
        label: doc.label,
        required: doc.required
      }))
      setDocuments(emptyDocuments)
    }
  }

  const handleChangeStatus = async (docKey: string, status: 'aprobado' | 'rechazado' | 'pendiente') => {
    if (!selected) return
    
    try {
      // Actualizar estado en servidor
      const res = await fetch(`/api/usuario/${selected.id}/document-status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentKey: docKey, status })
      })
      
      if (res.ok) {
        const result = await res.json()
        console.log(`✅ Estado guardado: ${docKey} = ${status}`)
        
        // Actualizar estado local solo si el servidor confirmó
        setDocuments(prev => prev.map(doc => 
          doc.key === docKey ? { ...doc, status } : doc
        ))
      } else {
        const error = await res.json()
        alert(`Error al guardar estado: ${error.error || 'Error desconocido'}`)
        console.error('Error guardando estado:', error)
      }
    } catch (e) {
      console.error('Error cambiando estado:', e)
      alert('Error de conexión al guardar el estado')
    }
  }

  return (
    <main className="space-y-6">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Documentos de incorporación</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Busca usuarios por nombre o cédula, abre sus archivos y marca cada documento como aprobado o rechazado.</p>

          <div className="mt-4">
            <Input placeholder="Buscar por nombre o cédula" value={filter} onChange={(e) => setFilter((e.target as HTMLInputElement).value)} />
          </div>

          <div className="mt-4 space-y-2">
            {loading ? (
              <p className="text-sm text-muted-foreground">Cargando usuarios...</p>
            ) : (
              <ul>
                {filtered.map(u => (
                  <li key={u.id} className="flex items-center justify-between border p-3 rounded mb-2">
                    <div>
                      <div className="font-medium">{u.name}</div>
                      <div className="text-sm text-muted-foreground">{u.numero_documento || u.cedula || '---'}</div>
                    </div>
                    <div>
                      <Button size="sm" onClick={() => openFiles(u)}>Archivos</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>

      <DocumentFilesModal
        open={open}
        onOpenChange={(v) => { setOpen(v); if (!v) { setSelected(null); setDocuments([]); } }}
        userName={selected?.name || ''}
        documents={documents}
        onChangeStatus={handleChangeStatus}
      />
    </main>
  )
}

