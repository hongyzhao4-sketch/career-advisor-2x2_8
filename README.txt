Career Advisor Full Experiment Final Version V2

This version fixes low-alignment advice so it does NOT suggest a different career.
Low alignment now means: same target career + generic/non-specific reasoning.

Use this Netlify site:
https://glittery-stroopwafel-17b82b.netlify.app

Four final experiment links:
1. Human + High alignment:
https://glittery-stroopwafel-17b82b.netlify.app/?version=A1B

2. Human + Low alignment:
https://glittery-stroopwafel-17b82b.netlify.app/?version=C3D

3. AI + High alignment:
https://glittery-stroopwafel-17b82b.netlify.app/?version=Z9A

4. AI + Low alignment:
https://glittery-stroopwafel-17b82b.netlify.app/?version=Y8X

Required Netlify environment variable:
OPENAI_API_KEY = your complete OpenAI API key

Do NOT add OPENAI_MODEL.
The model is hardcoded in netlify/functions/chat.js:
const MODEL = "gpt-4";

Upload all files to GitHub and deploy without cache.
