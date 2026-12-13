// Ghana's 16 regions, for the "Where are you coming from?" question. Map shapes live in ghana-regions.ts.
export const regionNames = [
  "Ahafo", "Ashanti", "Bono", "Bono East", "Central", "Eastern", "Greater Accra", "North East",
  "Northern", "Oti", "Savannah", "Upper East", "Upper West", "Volta", "Western", "Western North",
] as const;
export const OUTSIDE_GHANA = "Outside Ghana";
export const regionChoices: string[] = [...regionNames, OUTSIDE_GHANA];
