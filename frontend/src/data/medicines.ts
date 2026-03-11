export type Medicine = {
  id: string;
  brandName: string;
  genericName: string;
  drugClass: string;
  manufacturer: string;
  description: string;
  simpleDescription: string;
  composition: string[];
  uses: string[];
  sideEffects: { effect: string; severity: 'common' | 'uncommon' | 'rare' | 'mild' | 'moderate' | 'severe' }[];
  warnings: string[];
  interactions: { drug: string; severity: 'mild' | 'moderate' | 'severe'; description: string }[];
  pros: string[];
  cons: string[];
  bodyEffects: { area: string; effect: string }[];
  prices: { pharmacy: string; price: number; url: string; inStock: boolean }[];
  alternatives: { id: string; name: string; genericName: string; similarity: number; avgPrice: number }[];
  popularity: number;
  imageUrl?: string;
};

// All data is now fetched from the backend AI.
export const medicines: Medicine[] = [];

export function searchMedicines(query: string): Medicine[] {
  return [];
}

export function getMedicineById(id: string): Medicine | undefined {
  return undefined;
}

export function getSimilarMedicines(id: string, limit = 5): any[] {
  return [];
}

export function getPopularMedicines(): Medicine[] {
  return [];
}

export function getAutocompleteSuggestions(query: string): string[] {
  return [];
}
