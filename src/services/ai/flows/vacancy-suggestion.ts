// use server'

/**
 * @fileOverview Job vacancy suggestion AI agent.
 *
 * - suggestVacancies - A function that suggests job vacancies based on user profile data.
 * - SuggestVacanciesInput - The input type for the suggestVacancies function.
 * - SuggestVacanciesOutput - The return type for the suggestVacancies function.
 */

import {ai} from '@/services/ai/genkit';
import {z} from 'genkit';

const SuggestVacanciesInputSchema = z.object({
  userProfile: z
    .string()
    .describe('The profile data of the user including skills, experience, and preferences.'),
  availableVacancies: z
    .string()
    .describe('A list of available job vacancies with descriptions.'),
});
export type SuggestVacanciesInput = z.infer<typeof SuggestVacanciesInputSchema>;

const SuggestVacanciesOutputSchema = z.object({
  suggestedVacancies: z
    .string()
    .describe('A list of job vacancy recommendations based on the user profile.'),
});
export type SuggestVacanciesOutput = z.infer<typeof SuggestVacanciesOutputSchema>;

export async function suggestVacancies(input: SuggestVacanciesInput): Promise<SuggestVacanciesOutput> {
  return suggestVacanciesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestVacanciesPrompt',
  input: {schema: SuggestVacanciesInputSchema},
  output: {schema: SuggestVacanciesOutputSchema},
  prompt: `You are an AI assistant that suggests job vacancies based on a user's profile data and available vacancies.

  User Profile: {{{userProfile}}}
  Available Vacancies: {{{availableVacancies}}}

  Based on the user's profile and the available vacancies, suggest the most relevant job opportunities.
  Return a list of suggested vacancies with a brief explanation of why each vacancy is a good match for the user.
  Format the response as a string.
  `,
});

const suggestVacanciesFlow = ai.defineFlow(
  {
    name: 'suggestVacanciesFlow',
    inputSchema: SuggestVacanciesInputSchema,
    outputSchema: SuggestVacanciesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

