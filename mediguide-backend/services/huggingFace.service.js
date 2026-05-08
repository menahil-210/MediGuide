const HF_BASE_URL = 'https://api-inference.huggingface.co/models';
const symptomModel = 'facebook/bart-large-mnli';
const recommendationModel = 'google/flan-t5-base';

function hfKey() {
  return process.env.HUGGINGFACE_API_KEY || process.env.HF_API_KEY || '';
}

function authHeaders() {
  return {
    Authorization: `Bearer ${hfKey()}`,
    'Content-Type': 'application/json',
  };
}

function hasHuggingFaceKey() {
  const key = hfKey();
  return Boolean(key && !key.includes('replace-with') && key.length > 20);
}

async function callHuggingFace(model, payload) {
  if (!hasHuggingFaceKey()) {
    throw new Error('HuggingFace API key is not configured.');
  }

  const response = await fetch(`${HF_BASE_URL}/${model}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ ...payload, options: { wait_for_model: true } }),
  });

  if (!response.ok) {
    throw new Error('HuggingFace service is temporarily unavailable.');
  }

  return response.json();
}

export async function classifySymptoms(symptoms) {
  const candidateLabels = ['flu', 'allergies', 'infection', 'cardiac', 'digestive'];
  const data = await callHuggingFace(symptomModel, {
    inputs: symptoms,
    parameters: { candidate_labels: candidateLabels },
  });

  if (!Array.isArray(data.labels) || !Array.isArray(data.scores)) {
    throw new Error('HuggingFace returned an unexpected symptom response.');
  }

  return data.labels.slice(0, 3).map((label, index) => ({
    condition: label,
    confidence: Math.round((data.scores[index] || 0) * 100),
  }));
}

export function fallbackSymptomClassification(symptoms) {
  const text = symptoms.toLowerCase();

  return [
    {
      condition: text.includes('chest') || text.includes('breath') ? 'cardiac' : 'flu',
      confidence: text.includes('fever') || text.includes('cough') ? 68 : 42,
    },
    {
      condition: text.includes('rash') || text.includes('sneeze') ? 'allergies' : 'infection',
      confidence: 35,
    },
    {
      condition: text.includes('stomach') || text.includes('nausea') ? 'digestive' : 'allergies',
      confidence: 22,
    },
  ];
}

function parseRecommendationText(text) {
  const lines = String(text || '')
    .split(/\n|•|-/)
    .map((line) => line.trim())
    .filter(Boolean);
  const riskyCombinations = lines
    .filter((line) => /risk|avoid|interaction|caution/i.test(line))
    .slice(0, 4);
  const suggestions = lines
    .filter((line) => !/risk|avoid|interaction|caution/i.test(line))
    .slice(1, 5);

  return {
    summary: lines[0] || 'Review medicine safety with a licensed clinician.',
    suggestions: suggestions.length ? suggestions : ['Review all medicines with a doctor or pharmacist.'],
    riskyCombinations,
  };
}

export async function generateMedicineRecommendations({ medicines, age, conditions }) {
  const prompt = [
    'You are a cautious medication safety assistant.',
    'Give concise, patient-friendly medicine safety recommendations.',
    'Do not diagnose. Tell the user to consult a doctor.',
    `Age: ${age || 'not provided'}.`,
    `Conditions: ${conditions.length ? conditions.join(', ') : 'none listed'}.`,
    `Medicines: ${medicines.length ? medicines.join(', ') : 'none listed'}.`,
    'Format as short bullet points covering safer alternatives to discuss and risky combinations to flag.',
  ].join(' ');

  const data = await callHuggingFace(recommendationModel, {
    inputs: prompt,
    parameters: {
      max_new_tokens: 180,
      temperature: 0.4,
      return_full_text: false,
    },
  });

  const generatedText = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;
  return parseRecommendationText(generatedText);
}

export function fallbackMedicineRecommendations({ medicines, age, conditions }) {
  const suggestions = [
    'Keep an updated medicine list and review it with a doctor or pharmacist.',
    'Ask whether any over-the-counter pain relievers are safe with your current medicines.',
  ];
  const riskyCombinations = [];

  const normalized = medicines.map((item) => item.toLowerCase());
  if (normalized.includes('warfarin') && normalized.includes('aspirin')) {
    riskyCombinations.push('Warfarin with aspirin may increase bleeding risk.');
  }
  if (normalized.includes('simvastatin') && normalized.includes('clarithromycin')) {
    riskyCombinations.push('Simvastatin with clarithromycin can raise serious muscle injury risk.');
  }
  if (age && Number(age) >= 65) {
    suggestions.push('Because age is 65 or above, ask about dose adjustments and fall-risk medicines.');
  }
  if (conditions.length) {
    suggestions.push(`Mention these conditions during review: ${conditions.join(', ')}.`);
  }

  return {
    summary: 'AI safety review generated from your profile.',
    suggestions,
    riskyCombinations,
  };
}
