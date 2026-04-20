import type { RiskAssessment } from '../types';

const apiKey = import.meta.env.VITE_GROQ_API_KEY;

const stripMarkdown = (text: string) => {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\n?/, '').replace(/\n?```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\n?/, '').replace(/\n?```$/, '');
  }
  return cleaned;
};

const callGroq = async (prompt: string, jsonMode: boolean = false) => {
  if (!apiKey) throw new Error("Groq API key missing. Check VITE_GROQ_API_KEY.");
  
  const body: any = {
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.2,
  };

  if (jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API error: ${response.status} ${errText}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("No response from Groq");

  return text;
};

const generateJSON = async (prompt: string, _imageBase64?: string) => {
  const text = await callGroq(prompt, true);
  
  try {
    return JSON.parse(stripMarkdown(text));
  } catch (e) {
    console.error("Failed to parse Groq JSON:", text);
    throw new Error("Failed to parse AI response into JSON format.");
  }
};

const generateText = async (prompt: string) => {
  return await callGroq(prompt, false);
};

export const analyzeRisk = async (content: string, imageBase64?: string, mode: string = 'GENERAL'): Promise<RiskAssessment> => {
  const prompt = `Analyze the following input for cybersecurity risks. Mode: ${mode}.
  Return ONLY valid JSON in this exact structure:
  {
    "risk_score": 0-100,
    "trust_level": "High" | "Medium" | "Low" | "Critical",
    "classification": "Brief category e.g. Phishing / Safe / Malware",
    "reasoning_summary": "1-2 sentence explanation",
    "key_risk_indicators": ["flag 1", "flag 2"],
    "safety_recommendation": "What to do"
  }
  Input content: "${content}"`;

  return generateJSON(prompt, imageBase64) as Promise<RiskAssessment>;
};

export const analyzeHoneytrap = async (log: string) => {
  const prompt = `Analyze this SSH server attack log. Provide a markdown summary identifying attack patterns, the likely attacker profile, and recommended countermeasures. Do not invent logs, just read the ones provided.
  Log:\n${log}`;
  
  return generateText(prompt);
};

export const scanWhatsApp = async (message: string) => {
  const prompt = `Classify this WhatsApp forward. Categories: Phishing / Misinformation / Malware Link / Safe.
  Return ONLY valid JSON:
  {
    "verdict": "One of the categories",
    "risk_score": 0-100,
    "red_flags": ["list of suspicious elements"],
    "fact_check_notes": "Brief fact check or logical analysis",
    "safe_to_share": boolean
  }
  Message: "${message}"`;

  return generateJSON(prompt);
};

export const analyzeDocument = async (_file_base64: string, _mime_type: string, query?: string) => {
    const prompt = `Perform forensic analysis on this document/image for tampering, malware, or phishing signs. ${query ? `Specifically check for: ${query}` : ''}
    Return ONLY valid JSON:
    {
      "is_suspicious": boolean,
      "confidence": 0-100,
      "findings": ["finding 1", "finding 2"],
      "recommendation": "actionable tip"
    }`;
  
    return generateJSON(prompt);
};

export const analyzePayment = async (amount: string, recipient: string, context: string, screenshot_base64?: string) => {
    const prompt = `Analyze this UPI/Payment request for fraud (India context).
    Amount: ${amount}
    Recipient: ${recipient}
    Source Context: ${context}
    Return ONLY valid JSON:
    {
      "is_fraud": boolean,
      "risk_score": 0-100,
      "red_flags": ["flag 1", "flag 2"],
      "verdict": "Summary verdict string",
      "action": "Pay Safely" | "Verify First" | "Do Not Pay"
    }`;
  
    return generateJSON(prompt, screenshot_base64);
};

export const scanUrl = async (url: string) => {
    const prompt = `Analyze this URL for phishing or malware risks: ${url}
    Return ONLY valid JSON:
    {
      "is_safe": boolean,
      "risk_score": 0-100,
      "verdict": "Brief classification",
      "threats": ["list", "of", "threats", "if", "any"],
      "recommendation": "What the user should do"
    }`;
    return generateJSON(prompt);
};

export const osintScan = async (target: string) => {
    const prompt = `Act as an OSINT investigator. Provide a brief markdown intelligence summary for this target: ${target}.
    Use Google Search to find recent information. Please cite sources.`;
    
    return generateText(prompt);
};

export const chatWithAgent = async (messages: string[], session_context: string) => {
    const prompt = `You are Aspire Shield AI, a cybersecurity expert. You have context of the user's current session scans:
    ${session_context}
    
    User message history:
    ${messages.join('\n')}
    
    Provide your response in markdown format.`;
    return generateText(prompt);
};
