const OPENFDA_BASE_URL = process.env.OPENFDA_BASE_URL || 'https://api.fda.gov';

function quote(value) {
  return `"${String(value).replaceAll('"', '\\"')}"`;
}

async function requestOpenFda(path, params) {
  const query = new URLSearchParams(params);
  const response = await fetch(`${OPENFDA_BASE_URL}${path}?${query}`);

  if (response.status === 404) {
    return { results: [] };
  }

  if (!response.ok) {
    throw new Error('OpenFDA service is temporarily unavailable.');
  }

  return response.json();
}

function firstValue(value, fallback = 'Not listed') {
  return Array.isArray(value) && value.length ? value[0] : fallback;
}

function inferNameFromLabel(label) {
  const productText = firstValue(label.spl_product_data_elements, '');
  const activeText = firstValue(label.active_ingredient, '');
  const source = productText || activeText;

  return source
    .replace(/^active ingredient\s*(\(.*?\))?/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 5)
    .join(' ');
}

export function formatLabelResult(label) {
  const openfda = label.openfda || {};
  const inferredName = inferNameFromLabel(label);
  const brandName = firstValue(openfda.brand_name, firstValue(label.brand_name, inferredName));
  const genericName = firstValue(openfda.generic_name, firstValue(label.generic_name, brandName));

  return {
    id: label.id || label.set_id || brandName,
    setId: label.set_id,
    brandName,
    genericName,
    route: firstValue(openfda.route, ''),
    manufacturer: firstValue(openfda.manufacturer_name, ''),
    productType: firstValue(openfda.product_type, ''),
    rxOtc: /otc/i.test(firstValue(openfda.product_type, '')) ? 'OTC' : 'Rx',
    indications: label.indications_and_usage || [],
    dosage: label.dosage_and_administration || [],
    warnings: label.warnings || label.boxed_warning || [],
    activeIngredient: label.active_ingredient || [],
    storage: label.storage_and_handling || [],
  };
}

export async function searchDrugLabels(query, limit = 10) {
  const search = [
    `openfda.brand_name:${quote(query)}`,
    `openfda.generic_name:${quote(query)}`,
    `active_ingredient:${quote(query)}`,
  ].join(' OR ');

  const data = await requestOpenFda('/drug/label.json', {
    search,
    limit: String(limit),
  });

  return (data.results || []).map(formatLabelResult);
}

export async function getDrugLabel(query) {
  const results = await searchDrugLabels(query, 1);
  return results[0] || null;
}

export async function getDrugRecalls(drugName) {
  const data = await requestOpenFda('/drug/enforcement.json', {
    search: `product_description:${quote(drugName)}`,
    limit: '5',
  });

  return (data.results || []).map((recall) => ({
    recallNumber: recall.recall_number,
    status: recall.status,
    classification: recall.classification,
    reason: recall.reason_for_recall,
    productDescription: recall.product_description,
    recallingFirm: recall.recalling_firm,
    distributionPattern: recall.distribution_pattern,
    reportDate: recall.report_date,
  }));
}

export async function getDrugSideEffects(drugName) {
  const params = new URLSearchParams({
    search: `patient.drug.medicinalproduct:${quote(drugName)}`,
    count: 'patient.reaction.reactionmeddrapt.exact',
    limit: '10',
  });

  const response = await fetch(`${OPENFDA_BASE_URL}/drug/event.json?${params}`);

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error('OpenFDA adverse event service is temporarily unavailable.');
  }

  const data = await response.json();

  return (data.results || []).map((effect) => ({
    reaction: effect.term,
    count: effect.count,
  }));
}

export async function getDrugDetail(query) {
  const [label, recalls, sideEffects] = await Promise.all([
    getDrugLabel(query),
    getDrugRecalls(query),
    getDrugSideEffects(query),
  ]);

  return {
    label,
    recalls,
    sideEffects,
  };
}
