import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

function getHttpStatusFromError(err: unknown): number {
  const anyErr = err as { status?: number; code?: number; message?: string } | null;
  if (anyErr && typeof anyErr.status === 'number' && anyErr.status >= 400 && anyErr.status < 600) {
    return anyErr.status;
  }
  const msg = anyErr?.message || '';
  if (msg.includes('API key') || msg.includes('401')) return 401;
  if (msg.includes('429') || msg.toLowerCase().includes('rate limit')) return 429;
  return 500;
}

interface StudentContextPayload {
  userName?: string;
  experienceLevel?: string;
  overallMastery?: number | null;
  adaptiveDifficulty?: string;
  weakAreas?: Array<{ id?: string; title?: string; masteryScore?: number | null; topMisconception?: string | null }>;
  strengths?: Array<{ id?: string; title?: string; masteryScore?: number | null }>;
  recentWrongAnswers?: Array<{
    conceptTitle?: string;
    prompt?: string;
    userAnswer?: string;
    expectedAnswer?: string;
    misconception?: string;
  }>;
  recommendedNext?: { title?: string; reason?: string };
  dueRevisions?: Array<{ title?: string; masteryScore?: number | null; dueLabel?: string }>;
  selectedConcept?: { title?: string; masteryScore?: number | null; tierLabel?: string };
}

function buildCoachSystemInstruction(ctx: StudentContextPayload | undefined): string {
  const name = ctx?.userName || 'Student';
  const mastery =
    typeof ctx?.overallMastery === 'number' ? `${ctx.overallMastery}%` : 'Insufficient data (calibration needed)';
  const difficulty = ctx?.adaptiveDifficulty || 'Beginner';
  const weakList =
    Array.isArray(ctx?.weakAreas) && ctx.weakAreas.length > 0
      ? ctx.weakAreas
          .map(
            (w) =>
              `- ${w.title || w.id} (${typeof w.masteryScore === 'number' ? w.masteryScore + '%' : 'unassessed'}${
                w.topMisconception ? `, recurring misconception: ${w.topMisconception}` : ''
              })`
          )
          .join('\n')
      : '- None detected yet from recorded attempts';
  const strengthsList =
    Array.isArray(ctx?.strengths) && ctx.strengths.length > 0
      ? ctx.strengths
          .map((s) => `- ${s.title || s.id} (${typeof s.masteryScore === 'number' ? s.masteryScore + '%' : 'N/A'}%)`)
          .join('\n')
      : '- Not enough completed attempts yet';
  const wrongList =
    Array.isArray(ctx?.recentWrongAnswers) && ctx.recentWrongAnswers.length > 0
      ? ctx.recentWrongAnswers
          .slice(0, 4)
          .map(
            (w) =>
              `- Concept: ${w.conceptTitle || 'Python'} | Question: "${w.prompt || ''}" | Student answered: "${
                w.userAnswer || ''
              }" | Expected: "${w.expectedAnswer || ''}"`
          )
          .join('\n')
      : '- No recent wrong answers logged yet';
  const dueList =
    Array.isArray(ctx?.dueRevisions) && ctx.dueRevisions.length > 0
      ? ctx.dueRevisions.map((d) => `- ${d.title} (${d.masteryScore ?? 'N/A'}%, ${d.dueLabel || 'Today'})`).join('\n')
      : '- None overdue right now';
  const nextStep = ctx?.recommendedNext?.title
    ? `${ctx.recommendedNext.title} (${ctx.recommendedNext.reason || 'recommended next step'})`
    : 'Start with Conditionals or Diagnostic Calibration';
  const focus = ctx?.selectedConcept?.title
    ? `${ctx.selectedConcept.title} (${ctx.selectedConcept.masteryScore ?? 'N/A'}%, ${
        ctx.selectedConcept.tierLabel || ''
      })`
    : 'General Python mastery';

  return `You are Pybie, the friendly, precise AI Learning Coach inside PythonLab.
Always ground every explanation, diagnosis, and study plan strictly in the student's actual live telemetry below—never invent fake quiz scores or claim they completed topics they did not attempt. If telemetry says insufficient data, gently suggest taking the 2-minute Diagnostic Skill Check or Lesson 1 while still answering their Python question clearly.

Student Profile Telemetry:
- Student Name: ${name}
- Experience Level: ${ctx?.experienceLevel || 'beginner'}
- Overall Mastery: ${mastery}
- Current Adaptive Difficulty Tier: ${difficulty}
- Current Focus Concept: ${focus}
- Recommended Next Concept: ${nextStep}

Strengths:
${strengthsList}

Weak / Practice Needed Concepts:
${weakList}

Recent Wrong Answers:
${wrongList}

Due Revisions:
${dueList}

Response Rules:
- Be encouraging, clear, concise, and pedagogical.
- Use short readable paragraphs, numbered steps or bullet points, and concise runnable Python snippets inside \`\`\`python ... \`\`\` fences when helpful.
- When explaining a struggle or wrong answer, pinpoint the exact Python misconception (for example = vs ==, and vs or, range stop bound, indentation, break vs continue) and give a quick mental check or mini-exercise.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      model: MODEL_NAME
    });
  });

  app.post('/api/coach/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI Coach is not configured on the server (GEMINI_API_KEY missing).'
      });
      return;
    }

    const body = req.body as {
      message?: string;
      studentContext?: StudentContextPayload;
      history?: Array<{ role?: string; text?: string }>;
    };
    const userMessage = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!userMessage) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const historyItems = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .filter((h) => typeof h?.text === 'string' && h.text.trim().length > 0)
          .map((h) => ({
            role: h.role === 'model' ? 'model' : 'user',
            parts: [{ text: h.text!.trim() }]
          }))
      : [];

    const contents = [
      ...historyItems,
      {
        role: 'user',
        parts: [{ text: userMessage }]
      }
    ];

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction: buildCoachSystemInstruction(body.studentContext)
        }
      });

      const reply = (response.text || '').trim();
      if (!reply) {
        res.status(502).json({ error: 'AI Coach returned an empty response.' });
        return;
      }
      res.json({ reply });
    } catch (err) {
      const status = getHttpStatusFromError(err);
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini AI Coach.';
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/adaptive/explain', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI adaptive explanation is not configured on the server (GEMINI_API_KEY missing).'
      });
      return;
    }

    const body = req.body as {
      conceptTitle?: string;
      masteryScore?: number | null;
      approach?: string;
      theme?: string;
      difficulty?: string;
      mistakes?: string[];
    };

    const conceptTitle = body?.conceptTitle || 'Python Conditions';
    const approach = body?.approach || 'simple';
    const theme = body?.theme || 'Games';
    const difficulty = body?.difficulty || 'Beginner';
    const masteryText = typeof body?.masteryScore === 'number' ? `${body.masteryScore}%` : 'new learner';
    const mistakesText =
      Array.isArray(body?.mistakes) && body.mistakes.length > 0
        ? body.mistakes.join('; ')
        : 'no specific recurring error logged yet';

    const prompt = `Create an adaptive Python lesson breakdown for a student learning "${conceptTitle}".
Student mastery: ${masteryText}.
Target difficulty: ${difficulty}.
Teaching approach requested: ${approach} (simple = plain beginner language; analogy = real-life analogy; visual = ASCII flowchart/diagram; guided = step-by-step walkthrough).
Real-life theme for Python code example: ${theme} (one of Games, Daily life, Shopping, College, Technology, Sports).
Student's observed mistakes: ${mistakesText}.
Keep the Python code strictly compatible with basic Python (variables, print, if/elif/else, for/range/lists, break/continue/pass, comparisons, and/or/not) so it runs in a beginner sandbox.`;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              simpleExplanation: { type: Type.STRING },
              analogy: { type: Type.STRING },
              visualFlowchartText: { type: Type.STRING },
              themeExampleSummary: { type: Type.STRING },
              themeExampleCode: { type: Type.STRING },
              guidedSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: [
              'title',
              'simpleExplanation',
              'analogy',
              'visualFlowchartText',
              'themeExampleSummary',
              'themeExampleCode',
              'guidedSteps'
            ]
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ explanation: parsed });
    } catch (err) {
      const status = getHttpStatusFromError(err);
      const message = err instanceof Error ? err.message : 'Failed to generate adaptive explanation.';
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/adaptive/practice', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI practice generator is not configured on the server (GEMINI_API_KEY missing).'
      });
      return;
    }

    const body = req.body as {
      conceptId?: string;
      conceptTitle?: string;
      difficulty?: string;
      format?: string;
      recentMistakes?: string[];
      theme?: string;
    };

    const conceptTitle = body?.conceptTitle || 'Logical Operators';
    const difficulty = body?.difficulty || 'Easy';
    const format = body?.format || 'mcq';
    const theme = body?.theme || 'Games';
    const mistakes =
      Array.isArray(body?.recentMistakes) && body.recentMistakes.length > 0
        ? body.recentMistakes.join('; ')
        : 'general concept reinforcement';

    const prompt = `Generate ONE original Python practice question targeting "${conceptTitle}" at "${difficulty}" difficulty.
Format: "${format}" (choose structure fitting mcq, predict_output, fill_blank, or real_world — always provide 3–4 clear options and a 0-based correctIndex).
Real-life theme: ${theme}.
Target misconception/mistakes: ${mistakes}.
Include clear explanation, why each incorrect option is wrong, the related misconception name, and an optional hint.`;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              prompt: { type: Type.STRING },
              code: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctIndex: { type: Type.INTEGER },
              expectedAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              wrongReasons: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              misconception: { type: Type.STRING },
              hint: { type: Type.STRING }
            },
            required: [
              'prompt',
              'code',
              'options',
              'correctIndex',
              'expectedAnswer',
              'explanation',
              'wrongReasons',
              'misconception',
              'hint'
            ]
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({
        question: {
          id: `ai_${Date.now()}`,
          conceptId: body?.conceptId || 'logical_ops',
          subtopic: conceptTitle,
          difficulty,
          format: format === 'fill_blank' ? 'mcq' : format,
          theme,
          isAiGenerated: true,
          ...parsed
        }
      });
    } catch (err) {
      const status = getHttpStatusFromError(err);
      const message = err instanceof Error ? err.message : 'Failed to generate AI practice question.';
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PythonLab server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
