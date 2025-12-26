"use client";

import React from 'react';
import { useActionState } from 'react';
import { Textarea } from "@/ui/textarea";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/ui/alert";
import { Bot, Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";

const initialState = {
  message: "",
  suggestions: null,
  error: false,
};

function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <Button type="submit" disabled={pending} className="w-[180px]">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {pending ? "Generando..." : "Obtener Sugerencias"}
    </Button>
  );
}

function VacancySuggesterForm({
    action,
  }: {
    action: (prevState: any, formData: FormData) => Promise<any>;
  }) {
  const [state, formAction] = useActionState(action, initialState as any);
  const pending = !!(state as any)?.pending; // Extract pending state
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if(!state.error && state.suggestions) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <Card>
      <form action={formAction} ref={formRef}>
        <CardHeader>
          <CardTitle>Sugerencias de Vacantes Inteligentes</CardTitle>
          <CardDescription>
            Describe tus habilidades, experiencia y lo que buscas en un trabajo. Nuestra IA te recomendará las mejores opciones.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            name="userProfile"
            placeholder="Ej: Soy un desarrollador con 5 años de experiencia en JavaScript y React. Busco un rol de liderazgo en un equipo de producto innovador. Me interesa el trabajo remoto y la cultura de aprendizaje continuo..."
            rows={6}
            required
            minLength={50}
          />
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
           <p className={`text-sm ${state?.error ? 'text-destructive' : 'text-muted-foreground'}`}>{state?.message}</p>
          <SubmitButton pending={pending} />
        </CardFooter>
      </form>

      {state.suggestions && !state.error && (
        <div className="p-6 pt-0">
          <Alert>
            <Bot className="h-4 w-4" />
            <AlertTitle>Recomendaciones para ti</AlertTitle>
            <AlertDescription>
              <pre className="whitespace-pre-wrap font-body text-sm mt-2">{state.suggestions}</pre>
            </AlertDescription>
          </Alert>
        </div>
      )}
    </Card>
  )
}

export function VacancySuggester({
    getVacancySuggestions,
}: {
    getVacancySuggestions: (prevState: any, formData: FormData) => Promise<any>;
}) {
    return <VacancySuggesterForm action={getVacancySuggestions} />;
}

