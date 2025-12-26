"use client";

import { VacancySuggester } from "@/shared/components/features/vacancy-suggester";
import { getVacancySuggestions } from "@/app/actions";

export default function DashboardPage() {
  return (
    // Use full width container so the dashboard fills available space beside the sidebar
    <div className="w-full py-10 px-4 md:px-6">
  <div className="space-y-4 mb-8 w-full">
        <h1 className="text-3xl md:text-4xl font-bold font-headline">Tu Dashboard</h1>
        <p className="text-muted-foreground text-lg">
          ¡Bienvenido a TalentoX! Utiliza nuestra herramienta de IA para descubrir las vacantes que mejor se ajustan a tu perfil profesional.
        </p>
      </div>
      <div className="w-full">
        <VacancySuggester getVacancySuggestions={getVacancySuggestions} />
      </div>
    </div>
  );
}

