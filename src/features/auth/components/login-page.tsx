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

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <Card className="mx-auto max-w-sm w-full">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Iniciar Sesión</CardTitle>
          <CardDescription>
            Ingresa tu correo electrónico para acceder a tu cuenta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
          <div className="mt-4 text-center text-sm">
            ¿No tienes una cuenta?{" "}
            <Link href="/register" className="underline">
              Regístrate
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import React from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/shared/hooks/use-toast'

function LoginForm() {
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [showPassword, setShowPassword] = React.useState(false)
  const [remember, setRemember] = React.useState(true)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const router = useRouter()
  const { toast } = useToast()

  function validateEmail(value: string) {
    // validación simple, suficiente para UX
    return /^\S+@\S+\.\S+$/.test(value)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!email || !password) {
      setError('Email y contraseña son obligatorios')
      return
    }
    if (!validateEmail(email)) {
      setError('Ingresa un correo electrónico válido')
      return
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth?op=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      // soportar respuesta vieja { ok: boolean, error: string } y la nueva estructura ApiResponse
      if ((data && data.ok === false) || (data && data.success === false)) {
        const msg = (data.error && (typeof data.error === 'string' ? data.error : data.error?.message)) || data.message || 'Credenciales inválidas'
        setError(msg)
        toast({ title: 'Error', description: msg, variant: 'destructive' })
        setLoading(false)
        return
      }

      // guardar token y user según 'remember'
      if (typeof window !== 'undefined') {
        const storage = remember ? localStorage : sessionStorage
        try {
          storage.setItem('token', data.token)
          storage.setItem('user', JSON.stringify(data.user))
        } catch (err) {
          // fallback a sessionStorage si hay problemas (p. ej. modo privado)
          sessionStorage.setItem('token', data.token)
          sessionStorage.setItem('user', JSON.stringify(data.user))
        }
      }

      toast({ title: 'Bienvenido', description: `Hola ${data.user?.name || data.user?.email}`, duration: 3000 })
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Error de red')
      toast({ title: 'Error de red', description: err.message || 'No se pudo conectar con el servidor', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" aria-live="polite">
      {error && <div role="alert" className="text-sm text-red-600">{error}</div>}

      <div className="grid gap-2">
        <Label htmlFor="email">Correo Electrónico</Label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="nombre@ejemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? 'email-error' : undefined}
          required
        />
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Contraseña</Label>
          <button type="button" className="text-sm text-muted-foreground underline" onClick={() => setShowPassword((s) => !s)}>
            {showPassword ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
        <Input
          id="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          required
          placeholder="Escribe tu contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <div className="flex items-center justify-between">
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Recordarme</span>
        </label>
        <Link href="/auth/forgot" className="text-sm underline">¿Olvidaste tu contraseña?</Link>
      </div>

      <Button type="submit" className="w-full" disabled={loading} aria-busy={loading}>
        {loading ? 'Ingresando...' : 'Iniciar Sesión'}
      </Button>
    </form>
  )
}

