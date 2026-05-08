import { getDrugDetail, searchDrugLabels } from '../services/openFda.service.js';
import { checkInteractions } from '../services/interaction.service.js';
import { SearchLog } from '../models/SearchLog.js';
import { InteractionCheckLog } from '../models/InteractionCheckLog.js';

export async function searchDrugs(req, res, next) {
  try {
    const query = req.query.q?.trim();

    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter at least two characters to search medicines.',
      });
    }

    const results = await searchDrugLabels(query);
    await SearchLog.create({
      query,
      resultCount: results.length,
      user: req.user?.sub,
    });

    return res.json({
      success: true,
      data: { results },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getDrugDetails(req, res, next) {
  try {
    const query = req.params.name?.trim();

    if (!query) {
      return res.status(400).json({ success: false, message: 'Drug name is required.' });
    }

    const detail = await getDrugDetail(query);

    if (!detail.label) {
      return res.status(404).json({
        success: false,
        message: 'No drug label was found for this search.',
      });
    }

    return res.json({
      success: true,
      data: detail,
    });
  } catch (error) {
    return next(error);
  }
}

export async function checkDrugInteractions(req, res, next) {
  const drugs = Array.isArray(req.body.drugs) ? req.body.drugs : [];

  try {
    const result = checkInteractions(drugs);
    await InteractionCheckLog.create({
      drugs,
      severity: result.severity,
      user: req.user?.sub,
    });

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}
