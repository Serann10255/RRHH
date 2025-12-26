import React from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/card"

export default function DocumentosPage() {
  return (
    <main className="space-y-6">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>Documentos</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Sube, revisa y gestiona los documentos necesarios para la
            incorporación: contrato, identificación, comprobante de domicilio,
            etc.
          </p>

          <ul className="mt-4 list-disc pl-5 text-sm">
            <li>Contrato</li>
            <li>Identificación oficial</li>
            <li>Comprobante de domicilio</li>
            <li>Formato de datos personales</li>
          </ul>
        </CardContent>
      </Card>
    </main>
  )
}

