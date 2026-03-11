export interface Medicine {
  id: string;
  brandName: string;
  genericName: string;
  drugClass: string;
  manufacturer: string;
  description: string;
  simpleDescription: string;
  composition: { ingredient: string; strength: string; description: string }[];
  uses: string[];
  sideEffects: { effect: string; severity: 'common' | 'uncommon' | 'rare' }[];
  warnings: string[];
  interactions: { drug: string; severity: 'mild' | 'moderate' | 'severe'; description: string }[];
  pros: string[];
  cons: string[];
  bodyEffects: { area: string; effect: string }[];
  prices: { pharmacy: string; price: number; url: string; inStock: boolean; lastUpdated: string }[];
  alternatives: { id: string; name: string; genericName: string; similarity: number; avgPrice: number }[];
  popularity: number;
  imageUrl?: string;
}

export interface SimilarMedicineResult {
  medicine: Medicine;
  similarity: number;
  sharedIngredients: string[];
  sharedDrugClass: boolean;
}

// Local database is now empty as requested. 
// All data will be fetched from the backend AI.
export const medicines: Medicine[] = [];

export function searchMedicines(query: string): Medicine[] {
  // Always return empty to force backend search
  return [];
}

export function getMedicineById(id: string): Medicine | undefined {
  return undefined;
}

export function getSimilarMedicines(id: string, limit = 5): SimilarMedicineResult[] {
  return [];
}

export function getPopularMedicines(): Medicine[] {
  return [];
}

export function getAutocompleteSuggestions(query: string): string[] {
  // Suggestions can be added here or fetched from backend if implemented
  return [];
}
