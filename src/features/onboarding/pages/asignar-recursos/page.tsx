import React from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/card"
import { Button } from "@/ui/button"

export default function AsignarRecursosPage() {
  const recursos = ["Laptop", "Correo institucional", "Acceso a Slack", "Credencial"]

  return (
    <main className="space-y-6">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>Asignar Recursos</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Aquí puedes asignar y revisar los recursos necesarios para la
            persona que se incorpora.
          </p>

          <ul className="mt-4 space-y-3">
            {recursos.map((r) => (
              <li key={r} className="flex items-center justify-between">
                <span className="text-sm">{r}</span>
                <Button size="sm" variant="outline">Asignar</Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </main>
  )
}

