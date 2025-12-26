import React from "react"
import IncorporacionHero from "@/shared/components/features/incorporacion-hero"

export default function IncorporacionPage() {
  return (
    <main>
      <div className="space-y-6">
        <IncorporacionHero />
        <section className="prose mx-auto max-w-3xl text-muted-foreground">
          <h2>Flujo de incorporación</h2>
          <p>
            Aquí podrás seguir el progreso de la incorporación, revisar tareas
            pendientes y acceder a las secciones de Documentos y Asignar Recursos.
          </p>
        </section>
      </div>
    </main>
  )
}

