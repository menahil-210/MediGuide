import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const interactionsPath = path.join(__dirname, '..', 'data', 'interactions.json');
const interactionRules = JSON.parse(fs.readFileSync(interactionsPath, 'utf8'));

const severityRank = {
  Safe: 0,
  Minor: 1,
  Moderate: 2,
  Major: 3,
  Contraindicated: 4,
};

function normalize(value) {
  return String(value).trim().toLowerCase();
}

function pairMatches(rule, firstDrug, secondDrug) {
  const ruleDrugs = rule.drugs.map(normalize);
  return ruleDrugs.includes(firstDrug) && ruleDrugs.includes(secondDrug);
}

export function checkInteractions(drugs = []) {
  const uniqueDrugs = [...new Set(drugs.map(normalize).filter(Boolean))];

  if (uniqueDrugs.length < 2) {
    return {
      severity: 'Safe',
      explanation: 'Select at least two medicines to check interactions.',
      interactions: [],
    };
  }

  const matches = [];

  for (let i = 0; i < uniqueDrugs.length; i += 1) {
    for (let j = i + 1; j < uniqueDrugs.length; j += 1) {
      const firstDrug = uniqueDrugs[i];
      const secondDrug = uniqueDrugs[j];
      const match = interactionRules.find((rule) => pairMatches(rule, firstDrug, secondDrug));

      if (match) {
        matches.push({
          drugs: [firstDrug, secondDrug],
          severity: match.severity,
          explanation: match.explanation,
        });
      }
    }
  }

  if (!matches.length) {
    return {
      severity: 'Safe',
      explanation: 'No known interaction was found in the local MediGuide interaction rules.',
      interactions: [],
    };
  }

  const highest = matches.reduce((current, item) =>
    severityRank[item.severity] > severityRank[current.severity] ? item : current,
  );

  return {
    severity: highest.severity,
    explanation: highest.explanation,
    interactions: matches,
  };
}
