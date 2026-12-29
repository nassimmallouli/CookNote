
export interface JournalEntry {
  id: string;
  recipeId: string;
  recipeTitle: string;
  photoUri?: string;
  date: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
}
