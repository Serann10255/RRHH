"use client"

import React, { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/card"
import { Button } from "@/ui/button"
import { Input } from '@/ui/input'

type UserItem = { id: string; name: string; numero_documento?: string }

export default function AsignarRecursosPage() {
  const recursos = ["Laptop", "Correo institucional", "Acceso a Slack", "Credencial"]
  const [users, setUsers] = useState<UserItem[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null)
  const [assigned, setAssigned] = useState<Record<string, string[]>>({})

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/users')
        if (res.ok) {
          const data = await res.json()
          setUsers(data.map((u: any) => ({ id: String(u.id), name: u.name || u.user_name || u.email, numero_documento: u.numero_documento })) )
        } else setUsers([])
      } catch (e) {
        console.error(e)
        setUsers([])
      } finally { setLoading(false) }
    }
    load()
  }, [])

  const filtered = users.filter(u => (
    u.name?.toLowerCase().includes(filter.toLowerCase()) || (u.numero_documento || '').includes(filter)
  ))

  const toggleResource = (resName: string) => {
    if (!selectedUser) return
    setAssigned(prev => {
      const userResources = new Set(prev[selectedUser.id] || [])
      if (userResources.has(resName)) userResources.delete(resName)
      else userResources.add(resName)
      return { ...prev, [selectedUser.id]: Array.from(userResources) }
    })
  }

  return (
    <main className="space-y-6">
      <Card className="max-w-6xl mx-auto">
        <CardHeader>
          <CardTitle>Asignar Recursos</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Selecciona un usuario a la izquierda y asigna recursos a la derecha.</p>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left: usuarios */}
            <div className="md:col-span-1">
              <div className="mb-3">
                <Input placeholder="Buscar usuario" value={filter} onChange={(e) => setFilter((e.target as HTMLInputElement).value)} />
              </div>
              <div className="space-y-2 max-h-[60vh] overflow-auto">
                {loading ? (
                  <div className="text-sm text-muted-foreground">Cargando usuarios...</div>
                ) : (
                  filtered.map(u => (
                    <div key={u.id} className={`p-3 rounded border cursor-pointer ${selectedUser?.id === u.id ? 'bg-primary/10 border-primary' : ''}`} onClick={() => setSelectedUser(u)}>
                      <div className="font-medium">{u.name}</div>
                      <div className="text-sm text-muted-foreground">{u.numero_documento || '---'}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right: recursos */}
            <div className="md:col-span-2">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">Recursos</h3>
                <p className="text-sm text-muted-foreground">Asignar recursos al usuario seleccionado: <span className="font-medium">{selectedUser?.name || 'Ninguno'}</span></p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recursos.map(r => {
                  const selectedList = selectedUser ? (assigned[selectedUser.id] || []) : []
                  const isAssigned = selectedList.includes(r)
                  return (
                    <div key={r} className="flex items-center justify-between border p-3 rounded">
                      <div>
                        <div className="font-medium">{r}</div>
                      </div>
                      <div>
                        <Button size="sm" variant={isAssigned ? 'secondary' : 'outline'} onClick={() => toggleResource(r)}>
                          {isAssigned ? 'Asignado' : 'Asignar'}
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}

