"use server";

import { suggestVacancies } from "@/services/ai/flows/vacancy-suggestion";
import { vacancies } from "@/services/database/data";

export async function getVacancySuggestions(
  prevState: any,
  formData: FormData
) {
  const userProfile = formData.get("userProfile") as string;

  if (!userProfile || userProfile.length < 50) {
    return {
      message: "Por favor, proporciona un perfil más detallado (mínimo 50 caracteres).",
      suggestions: null,
      error: true,
    };
  }
  
  try {
    const availableVacancies = JSON.stringify(vacancies.map(v => ({ title: v.title, description: v.description })));

    const result = await suggestVacancies({
      userProfile,
      availableVacancies,
    });

    return {
      message: "Sugerencias generadas exitosamente.",
      suggestions: result.suggestedVacancies,
      error: false,
    };
  } catch (error) {
    console.error(error);
    return {
      message: "Ocurrió un error al generar las sugerencias. Por favor, inténtalo de nuevo.",
      suggestions: null,
      error: true,
    };
  }
}
