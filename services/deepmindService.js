const { GoogleGenerativeAI } = require('@google/generative-ai');

// ── In-Memory Cache ───────────────────────────────────────────────
// Stores summaries by filePath. This prevents redundant API calls
// and helps stay within the free tier quota.
// Format: { [filePath]: summary }
const summaryCache = new Map();

/**
 * Generates a 2-sentence plain English summary of a code file using Gemini.
 *
 * @param {string} fileContent - The raw source code of the file
 * @param {string} filePath    - The file's path (used in the prompt for context)
 * @returns {Promise<string>}  - Always returns a string, never throws
 */
async function generateSummary(fileContent, filePath) {
  // -------------------------------------------------------------------------
  // Step 0: Check Cache
  // -------------------------------------------------------------------------
  if (summaryCache.has(filePath)) {
    console.log(`[Deepmind] Cache hit for ${filePath}`);
    return summaryCache.get(filePath);
  }

  // -------------------------------------------------------------------------
  // Step 1: Check for API key
  // -------------------------------------------------------------------------
  const apiKey = process.env.DEEPMIND_API_KEY;

  if (!apiKey || apiKey === 'your_key_here') {
    return 'Summary unavailable: API key not configured. Set DEEPMIND_API_KEY in .env';
  }

  // -------------------------------------------------------------------------
  // Step 2: Initialize the Gemini client
  // -------------------------------------------------------------------------
  const genAI = new GoogleGenerativeAI(apiKey);

  // gemini-1.5-flash: 15 RPM, 1500 RPD (Free Tier)
  // gemini-2.5-flash has a much stricter RPD limit (20) currently.
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  // -------------------------------------------------------------------------
  // Step 3: Build the prompt
  // -------------------------------------------------------------------------
  const truncatedContent = fileContent.slice(0, 3000);

  const prompt = `You are a senior software engineer. In exactly 2 sentences, describe what the following file does in plain English. Be specific about its purpose and main functionality. File: ${filePath}\n\nCode:\n${truncatedContent}`;

  // -------------------------------------------------------------------------
  // Step 4: Call the API and extract the response
  // -------------------------------------------------------------------------
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const summary = response.text().trim();

    // Cache the successful result
    summaryCache.set(filePath, summary);
    return summary;
  } catch (err) {
    console.error(`[Deepmind] Summary failed for ${filePath}: ${err.message}`);
    
    // Friendly handling for 429
    if (err.message.includes('429') || err.message.includes('quota')) {
      return 'Summary temporarily unavailable: Quota exceeded. Please wait a minute and try again.';
    }
    
    return 'Summary unavailable: ' + err.message;
  }
}

module.exports = { generateSummary };
