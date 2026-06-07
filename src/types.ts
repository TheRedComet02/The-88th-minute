export interface Substitution {
  playerIn: string;
  playerOut: string;
  role: string;
}

export interface TacticalMasterplan {
  subExplanation: string;
  formationExplanation: string;
  tacticalJustification: string;
}

export interface TacticalPlanResult {
  substitutions: Substitution[];
  formationBefore: string;
  formationAfter: string;
  strategySummary: string;
  tacticalMasterplan: TacticalMasterplan;
  touchlineBattleCry: string;
  chalkboardNotes: string[];
}

export interface PresetScenario {
  id: string;
  title: string;
  situation: string;
  bench: string;
  category: "late-game" | "midfield-crisis" | "clutch-defense";
  defaultFormation: string;
}

export interface ManagerPersonality {
  id: string;
  name: string;
  style: string;
  intensity: number; // 0 to 100
  accentColor: string;
  avatarEmoji: string;
}
