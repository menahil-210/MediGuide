import { User } from '../models/User.js';
import {
  classifySymptoms,
  fallbackMedicineRecommendations,
  fallbackSymptomClassification,
  generateMedicineRecommendations,
} from '../services/huggingFace.service.js';

const disclaimer = 'This is not a diagnosis. Please consult a doctor for medical advice.';

export async function checkSymptoms(req, res) {
  const symptoms = req.body.symptoms?.trim();

  if (!symptoms || symptoms.length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Please describe your symptoms in at least 10 characters.',
    });
  }

  try {
    const results = await classifySymptoms(symptoms);
    return res.json({
      success: true,
      data: { results, disclaimer, source: 'huggingface' },
    });
  } catch (error) {
    return res.json({
      success: true,
      data: {
        results: fallbackSymptomClassification(symptoms),
        disclaimer,
        source: 'fallback',
        note: error.message,
      },
    });
  }
}

export async function getRecommendations(req, res, next) {
  try {
    const user = await User.findById(req.user.sub);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const profile = user.healthProfile || {};
    const requestMedicines = Array.isArray(req.body.medicines) ? req.body.medicines : [];
    const profileMedicines = profile.currentMedicines || [];
    const medicines = [...new Set([...requestMedicines, ...profileMedicines].filter(Boolean))];
    const conditions = profile.chronicConditions || [];
    const payload = { medicines, age: profile.age, conditions };

    let recommendations;
    let source = 'huggingface';

    try {
      recommendations = await generateMedicineRecommendations(payload);
    } catch (error) {
      recommendations = fallbackMedicineRecommendations(payload);
      recommendations.note = error.message;
      source = 'fallback';
    }

    user.aiRecommendations = {
      ...recommendations,
      generatedAt: new Date(),
    };
    await user.save();

    return res.json({
      success: true,
      data: {
        recommendations: user.aiRecommendations,
        user,
        source,
        disclaimer,
      },
    });
  } catch (error) {
    return next(error);
  }
}
