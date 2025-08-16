import { useEffect, useState } from "react";
import api from "../lib/api";
import type { SurveySubmission } from "../types";

interface Props {
  id: number;
  onReset: () => void;
}

export default function SurveyReview({ id, onReset }: Props) {
  const [data, setData] = useState<SurveySubmission | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    api
      .get("/api/survey/" + id)
      .then((res) => {
        if (mounted) setData(res.data);
      })
      .catch(() => setError("Failed to load submission"));
    return () => {
      mounted = false;
    };
  }, [id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p>Loading…</p>;

  const responses = data.responses ?? {};
  const demographic = responses.demographic ?? {};
  const health = responses.health ?? {};
  const financial = responses.financial ?? {};

  const Section = ({
    title,
    rows,
  }: {
    title: string;
    rows: { label: string; value?: string | number | null }[];
  }) => (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {rows.map((r) => (
          <div key={r.label} className="p-4 rounded-xl bg-gray-100">
            <div className="text-xs text-gray-500">{r.label}</div>
            <div className="font-medium whitespace-pre-wrap">
              {r.value !== undefined && r.value !== "" ? r.value : "Not provided"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h2 className="text-2xl font-semibold">Submission #{data.id}</h2>
        {data.created_at && (
          <p className="text-sm text-gray-500">Created at: {data.created_at}</p>
        )}
      </header>

      <Section
        title="Demographic"
        rows={[
          { label: "Full Name", value: demographic["fullName"] },
          { label: "Age", value: demographic["age"] },
          { label: "Gender", value: demographic["gender"] },
        ]}
      />
      <Section
        title="Health"
        rows={[
          { label: "Existing Conditions", value: health["conditions"] },
          { label: "Mobility Assistance", value: health["mobility"] },
          { label: "Health Notes", value: health["notes"] },
        ]}
      />
      <Section
        title="Financial"
        rows={[
          { label: "Annual Income (USD)", value: financial["annualIncome"] },
          { label: "LTC Insurance", value: financial["insurance"] },
          { label: "Budget Notes", value: financial["budgetNotes"] },
        ]}
      />

      <div className="pt-2">
        <button className="button" onClick={onReset}>
          Submit another response
        </button>
      </div>
    </div>
  );
}
