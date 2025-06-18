'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting subcategories based on a given main category.
 *
 * The flow uses a language model to generate subcategory suggestions.  It takes a main category as input
 * and returns a list of suggested subcategories.
 *
 * @param {SuggestSubcategoriesInput} input - The input to the flow, containing the main category.
 * @returns {Promise<SuggestSubcategoriesOutput>} - A promise that resolves to the suggested subcategories.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSubcategoriesInputSchema = z.object({
  mainCategory: z
    .string()
    .describe('The main category for which to suggest subcategories.'),
});
export type SuggestSubcategoriesInput = z.infer<typeof SuggestSubcategoriesInputSchema>;

const SuggestSubcategoriesOutputSchema = z.object({
  subcategories: z
    .array(z.string())
    .describe('An array of suggested subcategories for the main category.'),
});
export type SuggestSubcategoriesOutput = z.infer<typeof SuggestSubcategoriesOutputSchema>;

export async function suggestSubcategories(input: SuggestSubcategoriesInput): Promise<SuggestSubcategoriesOutput> {
  return suggestSubcategoriesFlow(input);
}

const suggestSubcategoriesPrompt = ai.definePrompt({
  name: 'suggestSubcategoriesPrompt',
  input: {schema: SuggestSubcategoriesInputSchema},
  output: {schema: SuggestSubcategoriesOutputSchema},
  prompt: `You are an expert category suggestion AI.

You will be given a main category, and you will suggest a list of subcategories that would fall under that main category.

The subcategories should be specific and relevant to the main category.

Main Category: {{{mainCategory}}}

Subcategories:`,
});

const suggestSubcategoriesFlow = ai.defineFlow(
  {
    name: 'suggestSubcategoriesFlow',
    inputSchema: SuggestSubcategoriesInputSchema,
    outputSchema: SuggestSubcategoriesOutputSchema,
  },
  async input => {
    const {output} = await suggestSubcategoriesPrompt(input);
    return output!;
  }
);
