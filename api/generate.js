export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server configuration error: Gemini API key is missing.' });
  }

  const { notes } = req.body;
  if (!notes) {
    return res.status(400).json({ error: 'No notes provided.' });
  }

  try {
    const prompt = `
You are an expert study assistant. Analyze the following class notes and create a study guide.
Respond strictly in valid JSON format matching this schema:
{
  "summary": "A concise paragraph summarizing the entire notes.",
  "key_points": ["Point 1", "Point 2", "Point 3", "Point 4"],
  "questions": [
    {
      "question": "Question text...",
      "options": ["A. x", "B. y", "C. z", "D. w"],
      "answer": "A. x"
    }
  ]
}
Ensure exactly 3 multiple-choice questions. No markdown block backticks around the JSON, just raw JSON.

Notes to analyze:
"""
${notes}
"""`;

    // Dynamic model discovery 
    const modelsResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (!modelsResponse.ok) {
        throw new Error("Failed to validate server API key or list models.");
    }
    const modelsData = await modelsResponse.json();
    
    let targetModelName = null;
    const preferredModels = ['models/gemini-1.5-flash', 'models/gemini-1.5-pro', 'models/gemini-pro', 'models/gemini-1.0-pro'];
    
    for (const pref of preferredModels) {
        const m = modelsData.models.find(mod => mod.name === pref && mod.supportedGenerationMethods.includes('generateContent'));
        if (m) {
            targetModelName = pref;
            break;
        }
    }
    
    if (!targetModelName) {
        const fallbackModel = modelsData.models.find(mod => mod.supportedGenerationMethods && mod.supportedGenerationMethods.includes('generateContent'));
        if (fallbackModel) {
            targetModelName = fallbackModel.name;
        } else {
            throw new Error("No supported text generation models found for your server API key.");
        }
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${targetModelName}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.3
            }
        })
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'Failed to fetch from Gemini API.');
    }

    const data = await response.json();
    let textResult = data.candidates[0].content.parts[0].text;
    textResult = textResult.replace(/```json\n?/g, '').replace(/```/g, '').trim();
    
    const parsed = JSON.parse(textResult);

    return res.status(200).json(parsed);

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message || 'Internal server error during generation.' });
  }
}
