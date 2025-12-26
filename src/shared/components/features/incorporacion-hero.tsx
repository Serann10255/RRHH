import React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/ui/card"
import { Button } from "@/ui/button"
import Link from "next/link"

export const IncorporacionHero: React.FC = () => {
  return (
    <Card className="mx-auto w-full max-w-4xl overflow-hidden">
      <CardHeader>
        <CardTitle>Bienvenido al módulo de incorporación</CardTitle>
        <CardDescription>
          Aquí puedes gestionar todos los pasos iniciales para integrar a una nueva persona en el equipo. Elige una de las secciones para comenzar.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Documentos, asignación de recursos y más. Las acciones abajo te llevarán a la sección correspondiente.
        </p>
        <div className="flex gap-3">
          <Button asChild variant="default">
            <Link href="/incorporacion/documentos">Documentos</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/incorporacion/asignar-recursos">Asignar Recursos</Link>
          </Button>
        </div>
      </CardContent>
      <CardFooter />
    </Card>
  )
}

export default IncorporacionHero

