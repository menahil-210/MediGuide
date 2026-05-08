import { Lightbulb, RefreshCw, ShieldAlert } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import SmartSymptomChecker from '../components/ai/SmartSymptomChecker';
import { runAiRecommendations } from '../features/ai/aiSlice';

function RecommendationList({ title, items, empty, tone = 'primary' }) {
  const bulletColor = tone === 'warning' ? 'bg-amber-500' : 'bg-primary-600';

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
      <h3 className="font-bold">{title}</h3>
      {items?.length ? (
        <ul className="mt-3 space-y-2">
          {items.map((item) => (
            <li className="flex gap-3 text-sm leading-6 text-slate-700 dark:text-slate-200" key={item}>
              <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${bulletColor}`} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{empty}</p>
      )}
    </div>
  );
}

export default function AiAssistantPage() {
  const dispatch = useDispatch();
  const { cabinet } = useSelector((state) => state.medicines);
  const { recommendations, recommendationSource, recommendationStatus, disclaimer, error } =
    useSelector((state) => state.ai);
  const userRecommendations = useSelector((state) => state.auth.user?.aiRecommendations);
  const hasUsefulRecommendations =
    recommendations?.summary ||
    recommendations?.suggestions?.length ||
    recommendations?.riskyCombinations?.length;
  const hasSavedRecommendations =
    userRecommendations?.summary ||
    userRecommendations?.suggestions?.length ||
    userRecommendations?.riskyCombinations?.length;
  const visibleRecommendations = hasUsefulRecommendations
    ? recommendations
    : hasSavedRecommendations
      ? userRecommendations
      : null;

  function generateRecommendations() {
    dispatch(runAiRecommendations(cabinet.map((medicine) => medicine.name)));
  }

  return (
    <div className="space-y-5">
      <SmartSymptomChecker />

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
              Profile + medicine cabinet AI
            </p>
            <h2 className="mt-1 text-2xl font-bold">AI Recommendation System</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Uses your saved medicines, age, and chronic conditions to suggest safety questions for a
              doctor or pharmacist.
            </p>
            {cabinet.length === 0 && (
              <p className="mt-2 text-sm font-medium text-amber-700 dark:text-amber-100">
                Your cabinet is empty, so recommendations will use only your health profile medicines.
              </p>
            )}
          </div>
          <button
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={recommendationStatus === 'loading'}
            onClick={generateRecommendations}
            type="button"
          >
            <RefreshCw size={18} />
            {recommendationStatus === 'loading' ? 'Generating...' : 'Generate recommendations'}
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
            {error}
          </p>
        )}

        {visibleRecommendations ? (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-md bg-primary-50 px-3 py-1.5 text-sm font-bold text-primary-700 dark:bg-primary-500/10 dark:text-primary-100">
                <Lightbulb size={16} />
                {visibleRecommendations.summary}
              </span>
              {recommendationSource && (
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-200">
                  {recommendationSource}
                </span>
              )}
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <RecommendationList
                title="Safer-use suggestions"
                items={visibleRecommendations.suggestions}
                empty="No suggestions generated yet."
              />
              <RecommendationList
                title="Risky combinations to discuss"
                items={visibleRecommendations.riskyCombinations}
                empty="No risky combinations were flagged."
                tone="warning"
              />
            </div>
            <p className="inline-flex items-center gap-2 rounded-md bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 dark:bg-amber-500/10 dark:text-amber-100">
              <ShieldAlert size={17} />
              {disclaimer || 'This is not a diagnosis. Please consult a doctor for medical advice.'}
            </p>
          </div>
        ) : (
          <p className="mt-5 rounded-md bg-slate-50 px-3 py-3 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            No AI recommendations yet. Add medicines to your cabinet and generate a review.
          </p>
        )}
      </section>
    </div>
  );
}
