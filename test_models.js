const axios = require('axios');
require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function list() {
  const apiKey = process.env.DEEPMIND_API_KEY;
  const genAI = new GoogleGenerativeAI(apiKey);
  const results = [];
  const m = "gemini-2.0-flash"; // Exists in list
  try {
    const model = genAI.getGenerativeModel({ model: m });
    await model.generateContent("hi");
    results.push(`${m}: SUCCESS`);
    console.log("TEST RESULTS:", JSON.stringify(results, null, 2));
    require('fs').writeFileSync('model_results.txt', JSON.stringify(results, null, 2));
  } catch(e) {
    results.push(`${m}: FAILED - ${e.message}`);
    console.log("TEST RESULTS:", JSON.stringify(results, null, 2));
    require('fs').writeFileSync('model_results.txt', JSON.stringify(results, null, 2));
  }
}
list();
