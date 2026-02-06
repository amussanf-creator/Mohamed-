
export type FuelType = 'Essence' | 'Diesel';
export type UserLevel = 'GRATUIT' | 'PRO';

export interface DiagnosisParams {
  marque: string;
  modele: string;
  carburant: FuelType;
  symptome: string;
  userLevel: UserLevel;
}

export interface DiagnosisResult {
  content: string;
  groundingLinks?: { title: string; uri: string }[];
}

export enum AppView {
  FORM = 'FORM',
  VOICE = 'VOICE',
  HISTORY = 'HISTORY',
  SETTINGS = 'SETTINGS'
}
