import { useMemo, useState } from "react";
import api from "../lib/api";
import type { SurveySection, SurveyResponses, SurveyQuestion } from "../types";

interface Props {
  onSubmitted: (id: number) => void;
}

const sections: SurveySection[] = [
  {
    id: "demographic",
    title: "Demographic Information",
    description: "Tell us about yourself.",
    questions: [
      {
        id: "fullName",
        title: "Full Name",
        description: "Your legal full name.",
        type: "text",
        required: true,
        placeholder: "Jane Doe",
      },
      {
        id: "age",
        title: "Age",
        description: "Enter your age in years.",
        type: "number",
        required: true,
        placeholder: "30",
      },
      {
        id: "gender",
        title: "Gender",
        description: "Select the option that best describes you.",
        type: "select",
        options: [
          { label: "Female", value: "female" },
          { label: "Male", value: "male" },
          { label: "Non-binary", value: "nonbinary" },
          { label: "Prefer not to say", value: "na" },
        ],
        required: true,
      },
    ],
  },
  {
    id: "health",
    title: "Health Information",
    description: "General health information to assess needs.",
    questions: [
      {
        id: "conditions",
        title: "Existing Conditions",
        description:
          "List any chronic health conditions (comma-separated).",
        type: "text",
        placeholder: "Hypertension, Diabetes",
      },
      {
        id: "mobility",
        title: "Mobility",
        description: "Do you require assistance with mobility?",
        type: "radio",
        options: [
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
        ],
        required: true,
      },
      {
        id: "notes",
        title: "Health Notes",
        description: "Anything else you'd like to share.",
        type: "textarea",
        placeholder: "Optional details…",
      },
    ],
  },
  {
    id: "financial",
    title: "Financial Information",
    description: "High-level details to estimate costs.",
    questions: [
      {
        id: "annualIncome",
        title: "Annual Household Income (USD)",
        description: "Numbers only.",
        type: "number",
        required: true,
        placeholder: "85000",
      },
      {
        id: "insurance",
        title: "Long-term Care Insurance",
        description: "Do you currently have long-term care insurance?",
        type: "radio",
        options: [
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
          { label: "Not sure", value: "unsure" },
        ],
        required: true,
      },
      {
        id: "budgetNotes",
        title: "Budget Notes",
        description: "Anything about your budget we should know.",
        type: "textarea",
        placeholder: "Optional…",
      },
    ],
  },
];

function renderInput(
  q: SurveyQuestion,
  value: string | number | undefined,
  onChange: (v: string | number) => void
) {
  const base = "input";

  switch (q.type) {
    case "text":
      return (
        <input
          className={base}
          placeholder={q.placeholder}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "number":
      return (
        <input
          type="number"
          className={base}
          placeholder={q.placeholder}
          value={(value as number | string) ?? ""}
          onChange={(e) =>
            onChange(e.target.value === "" ? "" : Number(e.target.value))
          }
          min={0}
        />
      );
    case "textarea":
      return (
        <textarea
          className={`${base} h-28`}
          placeholder={q.placeholder}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "select":
      return (
        <select
          className={base}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          name={`select-${q.id}`}
        >
          <option value="" disabled>
            Select…
          </option>
          {q.options?.map((o) => (
            <option key={String(o.value)} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "radio":
      return (
        <div className="flex gap-4">
          {q.options?.map((o) => (
            <label key={String(o.value)} className="inline-flex items-center gap-2">
              <input
                type="radio"
                name={`radio-${q.id}`}
                value={o.value as string}
                checked={value === o.value}
                onChange={() => onChange(o.value)}
              />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export default function SurveyForm({ onSubmitted }: Props) {
  const initialState: SurveyResponses = useMemo(
    () => ({
      demographic: {},
      health: {},
      financial: {},
    }),
    []
  );

  const [form, setForm] = useState<SurveyResponses>(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setValue = (
    sectionId: keyof SurveyResponses,
    questionId: string,
    value: string | number
  ) => {
    setForm((prev) => ({
      ...prev,
      [sectionId]: { ...prev[sectionId], [questionId]: value },
    }));
  };

  const validate = (): string | null => {
    for (const section of sections) {
      for (const q of section.questions) {
        if (!q.required) continue;
        const v = (form as any)[section.id]?.[q.id];
        if (v === undefined || v === "" || v === null) {
          return `Please complete: ${section.title} → ${q.title}`;
        }
      }
    }
    const age = (form.demographic["age"] as number) ?? 0;
    const income = (form.financial["annualIncome"] as number) ?? 0;
    if (age <= 0) return "Age must be a positive number.";
    if (income <= 0) return "Annual income must be a positive number.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const msg = validate();
    if (msg) return setError(msg);

    console.log("Submitting full form state:", form);

    setLoading(true);
    try {
      const res = await api.post("/api/survey", { responses: form });
      onSubmitted(res.data.id);
    } catch {
      setError(
        "Failed to submit. Is the backend running at " +
          (import.meta.env.VITE_API_URL || "http://localhost:4000") +
          "?"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-8" onSubmit={handleSubmit}>
      {sections.map((section) => (
        <section key={section.id} className="space-y-4">
          <header>
            <h2 className="text-xl font-semibold">{section.title}</h2>
            {section.description && (
              <p className="text-gray-600">{section.description}</p>
            )}
          </header>

          <div className="space-y-5">
            {section.questions.map((q) => {
              const v = (form as any)[section.id]?.[q.id];
              return (
                <div key={q.id} className="space-y-1">
                  <div className="flex items-baseline justify-between">
                    <label className="label">{q.title}</label>
                    {q.required && (
                      <span className="text-xs text-red-600">Required</span>
                    )}
                  </div>
                  {q.description && (
                    <p className="text-xs text-gray-500 mb-1">
                      {q.description}
                    </p>
                  )}
                  {renderInput(q, v, (val) =>
                    setValue(section.id as keyof SurveyResponses, q.id, val)
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="pt-2">
        <button type="submit" className="button" disabled={loading}>
          {loading ? "Submitting…" : "Submit"}
        </button>
      </div>
    </form>
  );
}
