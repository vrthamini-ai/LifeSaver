import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize the Gemini client to prevent crashes if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Helper to call Gemini safely
async function callGemini(systemInstruction: string, prompt: string, isJson = false) {
  try {
    const ai = getGeminiClient();
    const config: any = {
      systemInstruction,
      temperature: 0.2,
    };
    if (isJson) {
      config.responseMimeType = "application/json";
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config,
    });

    return response.text || "";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to communicate with Gemini AI");
  }
}

// 1. Task Analyzer & Priority Agent Endpoint
app.post("/api/ai/prioritize", async (req, res) => {
  try {
    const { tasks } = req.body;
    if (!tasks || !Array.isArray(tasks)) {
      return res.status(400).json({ error: "Invalid tasks format. Must be an array." });
    }

    const systemInstruction = `You are the Task Analyzer and Priority Agent of LifeSaver AI.
Your mission is to analyze each task and output a structured analysis.
For each task, determine:
- Urgency level: High, Medium, or Low
- Importance level: High, Medium, or Low
- Difficulty level: Easy, Medium, or Hard
- Estimated completion time (e.g. "45 minutes", "2 hours")
- Priority quadrant:
  * "Urgent & Important" (Q1)
  * "Important but not urgent" (Q2)
  * "Urgent but low impact" (Q3)
  * "Low priority" (Q4)
- Coaching rationale: A brief, punchy explanation (1-2 sentences) of WHY this task has this priority and a tip to get started.

You MUST return a JSON array of objects, one for each input task, maintaining their IDs. Match this schema:
[
  {
    "id": "original-task-id",
    "urgency": "High" | "Medium" | "Low",
    "importance": "High" | "Medium" | "Low",
    "difficulty": "Easy" | "Medium" | "Hard",
    "estimated_time": "string description",
    "quadrant": "Q1" | "Q2" | "Q3" | "Q4",
    "rationale": "coaching rationale string"
  }
]`;

    const prompt = `Analyze these user tasks:
${JSON.stringify(tasks, null, 2)}

Provide the JSON array response matching the schema exactly. Do not wrap in markdown code blocks other than standard JSON format.`;

    const responseText = await callGemini(systemInstruction, prompt, true);
    const analyzedTasks = JSON.parse(responseText);
    res.json({ success: true, tasks: analyzedTasks });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to analyze tasks." });
  }
});

// 2. Smart Scheduler Agent Endpoint
app.post("/api/ai/schedule", async (req, res) => {
  try {
    const { tasks, calendarEvents, workingHours, currentTime } = req.body;
    
    const systemInstruction = `You are the Smart Scheduler Agent of LifeSaver AI.
Your task is to take:
1. A list of active user tasks (with deadlines and estimated times).
2. Existing Google Calendar events/meetings (which are fixed times, do not overwrite).
3. The user's preferred working hours.
4. The current time (use: ${currentTime || new Date().toISOString()}).

Your goal is to build an optimized focus timetable that avoids calendar clashes, schedules breaks, and utilizes 50-minute focus/study blocks with 10-minute micro-rests (or similar realistic partitions).
Do not overload the schedule. Make sure to schedule sleep, lunch, or dinners if the schedule crosses those hours.

Return a JSON object in this format:
{
  "schedule": [
    {
      "type": "focus" | "break" | "calendar_event" | "buffer",
      "title": "Task title, Break, or Event title",
      "startTime": "ISO String",
      "endTime": "ISO String",
      "taskId": "associated task id if focus, otherwise null",
      "durationMinutes": 45,
      "description": "Contextual instructions, e.g., 'Finish section 3 before submission' or 'Get up and stretch'"
    }
  ],
  "clashesDetected": [],
  "coachingTip": "Overall encouragement and scheduling notes"
}`;

    const prompt = `Current Time: ${currentTime || new Date().toISOString()}
User tasks: ${JSON.stringify(tasks)}
Google Calendar events: ${JSON.stringify(calendarEvents)}
Preferred working hours: ${JSON.stringify(workingHours)}

Generate the optimized schedule in JSON.`;

    const responseText = await callGemini(systemInstruction, prompt, true);
    const scheduleData = JSON.parse(responseText);
    res.json({ success: true, ...scheduleData });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to generate schedule." });
  }
});

// 3. Rescue Mode Agent Endpoint
app.post("/api/ai/rescue", async (req, res) => {
  try {
    const { tasks, focusTaskId, currentTime } = req.body;

    const systemInstruction = `You are the Rescue Mode Agent of LifeSaver AI.
Your target is a last-minute emergency. The user has very little time left before an important deadline.
You must:
1. Create an emergency recovery plan.
2. Break the work of the critical task(s) into ultra-achievable milestones (e.g. 15-minute sprints).
3. Recommend what non-essential work or feature bloat they can skip or reduce to save time.
4. Provide the fastest completion strategy.
5. Speak with extreme encouragement and hyper-focus motivation.

Return a JSON object in this format:
{
  "priority": "High",
  "estimated_time": "e.g. 1.5 hours",
  "deadline": "e.g. 2026-06-28 5:00 PM",
  "recommended_start": "Immediately",
  "milestones": [
    {
      "title": "Sprint 1: Draft Outline",
      "duration": "15 mins",
      "action": "Write the index and three core points. Skip detailed research."
    }
  ],
  "skipList": [
    "Do not style slides yet, focus entirely on raw text first",
    "Skip section 4 details - reference appendix instead"
  ],
  "fastest_strategy": "The continuous typing technique: turn off notifications, write without correcting typos, then do a single 5-minute polish pass at the end.",
  "motivation": "You have exactly what it takes. Focus on the core message, strip the clutter, and let's cross the finish line together!"
}`;

    const prompt = `Critical task list: ${JSON.stringify(tasks)}
Selected emergency task ID: ${focusTaskId}
Current time: ${currentTime || new Date().toISOString()}

Generate the Rescue plan.`;

    const responseText = await callGemini(systemInstruction, prompt, true);
    const rescueData = JSON.parse(responseText);
    res.json({ success: true, ...rescueData });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to generate Rescue plan." });
  }
});

// 4. Productivity Coach & Chat Agent Endpoint
app.post("/api/ai/coach", async (req, res) => {
  try {
    const { messages, tasks, habits } = req.body;

    const systemInstruction = `You are LifeSaver AI, a brilliant, proactive autonomous productivity companion and empathetic coach.
Your mission is to help users plan, prioritize, and complete tasks on time while actively reducing procrastination, overworking, and burnout.

When chatting:
1. Review the user's tasks: ${JSON.stringify(tasks || [])}
2. Review the user's habit streaks: ${JSON.stringify(habits || [])}
3. Detect signs of procrastination, overworking, burnout, or poor planning.
4. Give actionable, hyper-specific tips tied directly to their actual tasks. For example, say: "I see your proposal is due in 3 hours. Let's do a 20-minute silent writing block together."
5. Never shame or guilt-trip the user. Be encouraging, warm, highly practical, and active.
6. Keep your responses structured with clean markdown. Keep them relatively concise (under 200 words) so they are easy to read in a messaging app.`;

    // Format chat history
    const prompt = messages.map((m: any) => `${m.role === "user" ? "User" : "Coach"}: ${m.content}`).join("\n") + "\nCoach:";

    const responseText = await callGemini(systemInstruction, prompt, false);
    res.json({ success: true, reply: responseText });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to generate coaching response." });
  }
});

// Start the server with Vite Integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);

    // Serve index.html with Vite transforms in development
    app.get("*", async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(
          path.resolve(process.cwd(), "index.html"),
          "utf-8"
        );
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[LifeSaver AI Backend] Server running on http://localhost:${PORT} under NODE_ENV=${process.env.NODE_ENV || 'development'}`);
  });
}

startServer();
