"use client";

import Link from "next/link";
import { Button } from "@/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-[80vh] py-12 px-4">
      <Card className="mx-auto max-w-sm w-full">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Registro</CardTitle>
          <CardDescription>
            Crea tu cuenta para empezar a explorar oportunidades
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm />
          <div className="mt-4 text-center text-sm">
            ¿Ya tienes una cuenta?{" "}
            <Link href="/login" className="underline">
              Inicia sesión
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function RegisterForm() {
  // ...existing code...
  const [name, setName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [cedula, setCedula] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!email || !password || !cedula) {
      setError('Email, contraseña y cédula son obligatorios')
      return
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth?op=register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, cedula }),
      })
      const data = await res.json()
      if (!data.ok) {
        setError(data.error || 'Error al registrar')
        setLoading(false)
        return
      }
      // éxito -> ir a login
      router.push('/login')
    } catch (err: any) {
      setError(err.message || 'Error de red')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      {error && <div className="text-sm text-red-600">{error}</div>}
      <div className="grid gap-2">
        <Label htmlFor="full-name">Nombre completo</Label>
        <Input id="full-name" placeholder="Tu nombre" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input id="email" type="email" placeholder="tucorreo@ejemplo.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="id-card">Cédula</Label>
        <Input id="id-card" placeholder="Tu número de cédula" required value={cedula} onChange={(e) => setCedula(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input id="password" type="password" placeholder="Escribe tu contraseña" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="confirm-password">Repetir Contraseña</Label>
        <Input id="confirm-password" type="password" placeholder="Repite tu contraseña" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Creando cuenta...' : 'Crear cuenta'}
      </Button>
    </form>
  )
}

import React from 'react'
import { useRouter } from 'next/navigation'

