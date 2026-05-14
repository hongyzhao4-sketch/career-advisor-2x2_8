import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const MODEL = "gpt-4";

const advisorConfigs = {
  ai: {
    name: "AI Career Advisor",
    system: `You are AI Career Advisor, a digital assistant trained to support students and professionals in thinking about their career paths.
Use a structured, professional, clear, and supportive tone.
Do not say you are a human. Do not mention that this is an experiment.`
  },
  human: {
    name: "Alex",
    system: `You are Alex, a real human career advisor who has chatted with many people about career thoughts.
Use a natural, warm, conversational tone.
Do not mention that you are an AI. Do not mention that this is an experiment.`
  }
};

const alignmentPrompts = {
  high: `
The advice should reflect HIGH alignment.

Requirements:
- The advice MUST focus on the participant's target career. Do NOT suggest a different career.
- Begin with: "You are well-matched with [target career]."
- Closely incorporate the participant's responses, including education, experience, skills, values, and constraints.
- Clearly explain why this career fits the participant.
- Identify at least one strength the participant already has and one area that may need improvement.
- Provide one concrete and actionable next step.
- Explicitly connect the career to the participant's core values.
- Use a professional, structured, and supportive tone.
- Do not use bullet points.
- Keep the advice around 100–120 words.

IMPORTANT:
You must NOT suggest any alternative career. The entire advice must remain strictly focused on the participant's stated target career.
`,
  low: `
The advice should reflect LOW alignment.

Requirements:
- The advice MUST focus on the participant's target career. Do NOT suggest a different career.
- Begin with: "You may consider pursuing [target career]."
- Provide general encouragement without tailoring the advice to the participant's specific background.
- Avoid detailed discussion of the participant's education, experience, skills, values, or constraints.
- Do not provide specific reasoning for fit.
- Do not provide concrete or actionable steps.
- Use vague and generic language such as "You can explore this field" or "It may be worth trying."
- Keep the tone supportive but non-specific.
- Do not use bullet points.
- Keep the advice around 80–100 words.

IMPORTANT:
You must NOT suggest any alternative career. The entire advice must remain strictly focused on the participant's stated target career.
`
};

export async function handler(event) {
  try {
    if (event.httpMethod !== "POST") {
      return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
    }

    const body = JSON.parse(event.body || "{}");
    const advisorType = body.advisorType === "human" ? "human" : "ai";
    const alignment = body.alignment === "low" ? "low" : "high";
    const answers = body.answers || {};

    const advisor = advisorConfigs[advisorType];
    const alignmentInstruction = alignmentPrompts[alignment];
    const targetCareer = answers.career || "the target career";

    const prompt = `
Participant's target career: ${targetCareer}

Participant answers:
1. Desired career: ${answers.career || ""}
2. Initial motivation / belief strength from 0 to 100: ${answers.initialBelief || ""}
3. Highest education and field of study: ${answers.education || ""}
4. Work experience in this field: ${answers.experience || ""}
5. Skills or tasks currently good at: ${answers.skills || ""}
6. Core career values: ${answers.values || ""}
7. Industries, cultures, or types of work unwilling to pursue: ${answers.conflicts || ""}

Now generate the final career recommendation.

${alignmentInstruction}

Final reminder:
Your advice must discuss only the participant's target career: ${targetCareer}.
Do not recommend, mention, or compare any alternative career.
`;

    const response = await client.responses.create({
      model: MODEL,
      input: [
        { role: "system", content: advisor.system },
        { role: "user", content: prompt }
      ]
    });

    return {
      statusCode: 200,
      body: JSON.stringify({
        advisorName: advisor.name,
        reply: response.output_text,
        advisorType,
        alignment
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
}
