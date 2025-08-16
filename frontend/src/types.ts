export type InputType = "text" | "number" | "select" | "radio" | "textarea";

export interface SurveyQuestion {
  id: string;
  title: string;
  description?: string;
  type: InputType;
  required?: boolean;
  options?: { label: string; value: string | number }[]; // for select/radio
  placeholder?: string;
}

export interface SurveySection {
  id: "demographic" | "health" | "financial";
  title: string;
  description?: string;
  questions: SurveyQuestion[];
}

export interface SurveyResponses {
  demographic: Record<string, string | number>;
  health: Record<string, string | number>;
  financial: Record<string, string | number>;
}

export interface SurveySubmission {
  id: number;
  created_at?: string;
  responses: SurveyResponses;
}
