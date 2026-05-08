import { AlertTriangle, Plus, ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { addToCabinet, loadDrugDetail } from '../features/medicines/medicinesSlice';

const sentenceBreakPattern = /(?<=[.!?])\s+(?=[A-Z0-9])/g;
const keyPhrasePattern =
  /(adults?[^:]{0,90}:|children[^:]{0,90}:|do not use[^:]{0,90}:|ask a doctor[^:]{0,90}:|ask doctor[^:]{0,90}:|ask doctor or pharmacist[^:]{0,90}:|stop use[^:]{0,90}:|if pregnant[^:]{0,90}:|directions?:|uses?:|purpose:|warnings?:|indications(?: and usage)?:|dosage(?: and administration)?:)/gi;

function cleanText(value) {
  return String(value || '')
    .replace(/\r/g, '\n')
    .replace(/•|â€¢/g, ' ')
    .replace(/Â·/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .trim();
}

function sectionText(items, fallback) {
  const rawText = Array.isArray(items) && items.length ? items.join('\n') : fallback;

  return String(rawText)
    .replace(/•|â€¢/g, '\n- ')
    .replace(/\s+-\s+/g, '\n- ')
    .replace(/\s*(\d+\.\s+)/g, '\n$1')
    .replace(keyPhrasePattern, '\n$1')
    .trim();
}

function splitValue(value) {
  const cleaned = cleanText(value);

  if (!cleaned) return [];
  if (cleaned.length <= 180) return [cleaned];

  return cleaned.split(sentenceBreakPattern).map(cleanText).filter(Boolean);
}

function readableLabel(value) {
  return cleanText(value)
    .replace(/^-\s*/, '')
    .replace(/^\d+\.\s*/, '')
    .replace(/:$/, '')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function buildKeyValueRows(items, fallback, defaultLabel) {
  const chunks = sectionText(items, fallback).split(/\n+/).map(cleanText).filter(Boolean);
  const rows = [];

  chunks.forEach((chunk, index) => {
    const cleaned = chunk.replace(/^-\s*/, '').replace(/^\d+\.\s*/, '');
    const colonIndex = cleaned.indexOf(':');
    const hasUsefulLabel = colonIndex > 1 && colonIndex < 95;

    if (hasUsefulLabel) {
      const label = readableLabel(cleaned.slice(0, colonIndex));
      const value = cleaned.slice(colonIndex + 1).trim();
      rows.push({
        label,
        values: splitValue(value || fallback),
      });
      return;
    }

    const sentences = splitValue(cleaned);

    if (sentences.length <= 1) {
      rows.push({
        label: index === 0 ? defaultLabel : `Detail ${index + 1}`,
        values: sentences.length ? sentences : [fallback],
      });
      return;
    }

    rows.push({
      label: index === 0 ? 'Summary' : defaultLabel,
      values: [sentences[0]],
    });

    sentences.slice(1).forEach((sentence, sentenceIndex) => {
      rows.push({
        label: `Detail ${sentenceIndex + 1}`,
        values: [sentence],
      });
    });
  });

  return rows.length ? rows : [{ label: defaultLabel, values: [fallback] }];
}

function ValueList({ values }) {
  if (values.length <= 1) {
    return <p>{values[0]}</p>;
  }

  return (
    <ul className="space-y-1.5">
      {values.map((value) => (
        <li className="flex gap-2" key={value.slice(0, 80)}>
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500" />
          <span>{value}</span>
        </li>
      ))}
    </ul>
  );
}

function KeyValueSection({ title, items, fallback, defaultLabel, tone = 'default' }) {
  const rows = buildKeyValueRows(items, fallback, defaultLabel);
  const isWarning = tone === 'warning';

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
        <h2 className="text-lg font-bold">{title}</h2>
        <span
          className={`rounded-md px-2.5 py-1 text-xs font-bold ${
            isWarning
              ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-100'
              : 'bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-100'
          }`}
        >
          Key Details
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
        {rows.map((row, index) => (
          <div
            className="grid gap-2 border-b border-slate-200 bg-white p-3 last:border-b-0 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[190px_1fr]"
            key={`${row.label}-${index}`}
          >
            <div
              className={`text-sm font-bold ${
                isWarning
                  ? 'text-amber-700 dark:text-amber-100'
                  : 'text-primary-700 dark:text-primary-100'
              }`}
            >
              {row.label}
            </div>
            <div className="text-sm leading-6 text-slate-700 dark:text-slate-200">
              <ValueList values={row.values} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FactCard({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6 text-slate-800 dark:text-slate-100">
        {value || 'Not listed'}
      </p>
    </div>
  );
}

export default function DrugDetailPage() {
  const dispatch = useDispatch();
  const { drugName } = useParams();
  const { selectedDrug, detailStatus, error } = useSelector((state) => state.medicines);
  const label = selectedDrug?.label;

  useEffect(() => {
    if (drugName) {
      dispatch(loadDrugDetail(decodeURIComponent(drugName)));
    }
  }, [dispatch, drugName]);

  if (detailStatus === 'loading') {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
          Loading OpenFDA details...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-100">
        {error}
      </section>
    );
  }

  if (!label) {
    return null;
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold">{label.brandName}</h1>
              <span className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 dark:bg-sky-500/10 dark:text-sky-100">
                {label.rxOtc}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{label.genericName}</p>
            {label.manufacturer && (
              <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                {label.manufacturer}
              </p>
            )}
          </div>
          <button
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700"
            onClick={() => dispatch(addToCabinet(label))}
            type="button"
          >
            <Plus size={18} />
            Add to Cabinet
          </button>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <FactCard label="Generic name" value={label.genericName} />
        <FactCard label="Route" value={label.route} />
        <FactCard label="Product type" value={label.productType || label.rxOtc} />
        <FactCard label="Storage" value={cleanText(label.storage?.[0])} />
      </section>

      <KeyValueSection
        title="Active Ingredients"
        items={label.activeIngredient}
        fallback="No active ingredients were listed in the OpenFDA label."
        defaultLabel="Ingredient"
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <KeyValueSection
          title="Indications"
          items={label.indications}
          fallback="No indications were listed in the OpenFDA label."
          defaultLabel="Use"
        />
        <KeyValueSection
          title="Dosage"
          items={label.dosage}
          fallback="No dosage instructions were listed in the OpenFDA label."
          defaultLabel="Direction"
        />
      </div>

      <KeyValueSection
        title="Warnings"
        items={label.warnings}
        fallback="No warnings were listed in the OpenFDA label."
        defaultLabel="Warning"
        tone="warning"
      />

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Real Side Effects</h2>
            <AlertTriangle className="text-amber-600" size={20} />
          </div>
          <div className="mt-4 space-y-2">
            {selectedDrug.sideEffects.length ? (
              selectedDrug.sideEffects.map((effect) => (
                <div
                  className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-md bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800"
                  key={effect.reaction}
                >
                  <span className="font-medium">{effect.reaction}</span>
                  <span className="rounded-md bg-white px-2 py-1 text-xs font-bold text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    {effect.count}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No adverse-event counts were found for this drug name.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Active Recalls</h2>
            <ShieldCheck className="text-primary-600" size={20} />
          </div>
          <div className="mt-4 space-y-3">
            {selectedDrug.recalls.length ? (
              selectedDrug.recalls.map((recall) => (
                <article
                  className="overflow-hidden rounded-lg border border-amber-200 dark:border-amber-500/20"
                  key={recall.recallNumber}
                >
                  <div className="grid gap-2 bg-amber-50 p-3 text-sm dark:bg-amber-500/10 md:grid-cols-[150px_1fr]">
                    <span className="font-bold text-amber-800 dark:text-amber-100">Status</span>
                    <span className="text-slate-700 dark:text-slate-200">
                      {recall.classification} - {recall.status}
                    </span>
                    <span className="font-bold text-amber-800 dark:text-amber-100">Reason</span>
                    <span className="leading-6 text-slate-700 dark:text-slate-200">
                      {recall.reason}
                    </span>
                    <span className="font-bold text-amber-800 dark:text-amber-100">Firm</span>
                    <span className="text-slate-700 dark:text-slate-200">
                      {recall.recallingFirm}
                    </span>
                  </div>
                </article>
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No active recall records were found for this drug name.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
