# StudySpark AI

StudySpark AI is a modern, minimalist web application designed to help you synthesize your class notes instantly using the power of Google's Gemini AI. It runs via a Vercel Serverless Backend.

## Features

- **Actual AI Integration:** Connects directly to the Google Gemini API to synthesize your custom notes.
- **Secure Serverless Backend:** The frontend talks securely directly to an `api/generate.js` backend to hide API credentials from the public.
- **Minimalist UI:** Clean, distraction-free aesthetic with Space Grotesk typography and monotone icons.
- **Interactive Output:** Generates three distinct study aids:
  - 📝 **Summary:** A concise paragraph outlining the main ideas.
  - ✨ **Key Points:** A bulleted list of essential facts and concepts.
  - 🧠 **Practice Questions:** Interactive multiple-choice questions to test your knowledge.

## How to Deploy to Vercel (For Free)

To deploy this project so that literally anyone can use it online, without having to enter an API key, follow these easy steps:

1. Request your free Gemini API key from [Google AI Studio](https://aistudio.google.com/).
2. Drag and drop the entire `studyspark-ai` folder into the deployment section of [Vercel](https://vercel.com/new). (Alternatively, push this folder to a GitHub repository and link it to Vercel).
3. Right before you hit "Deploy", scroll down to **Environment Variables**.
4. Add a new variable:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** *(Paste your Google API Key here)*
5. Click **Deploy**.

Vercel will natively recognize your `index.html` as the main page and host your `api/generate.js` script securely as the hidden backend. That's it! In less than 1 minute you will have a fully functioning AI startup layout live on the web!
