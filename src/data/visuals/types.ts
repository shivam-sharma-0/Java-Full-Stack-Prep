export interface StepperStep {
  title: string;
  text: string;
  rows: [string, string][];
  svg: string;
}

export interface StepperData {
  title: string;
  steps: StepperStep[];
}

export interface PredictData {
  question: string;
  options: string[];
  correct: number;
  explain: string;
}

export interface PageExtras {
  intro?: string;
  stepper?: StepperData;
  predict?: PredictData;
}
