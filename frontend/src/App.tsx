import { useState } from 'react';
import SurveyForm from './components/SurveyForm';
import SurveyReview from './components/SurveyReview';

export default function App() {
  const [submissionId, setSubmissionId] = useState<number | null>(null);

  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="text-center space-y-1">
          <h1 className="text-3xl font-bold">Waterlily Survey</h1>
          <p className="text-gray-600">Demographic, Health & Financial intake</p>
        </header>

        <main className="card">
          {submissionId === null ? (
            <SurveyForm onSubmitted={setSubmissionId} />
          ) : (
            <SurveyReview id={submissionId} onReset={() => setSubmissionId(null)} />
          )}
        </main>
      </div>
    </div>
  );
}
