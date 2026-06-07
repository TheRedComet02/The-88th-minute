import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Lazy initialize Gemini AI with safe check
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required but missing. Configure it in the Secrets panel.");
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

// Request parsers
app.use(express.json());

// API route first: generate tactical plan
app.post("/api/generate-plan", async (req, res) => {
  try {
    const { situation, bench, personality } = req.body;

    if (!situation || !bench) {
      return res.status(400).json({ error: "Situation and bench status are required." });
    }

    const ai = getAiClient();
    
    // Choose model
    const model = "gemini-3.5-flash";

    // Dynamic manager context modifier based on personality details
    const intensityLabel = personality ? `Intensity: ${personality.intensity}%` : "Intensity: 95%";
    const styleLabel = personality ? `Style: ${personality.style}` : "Style: High-Intensity Tactical Mastermind";
    const nameLabel = personality ? personality.name : "The Gaffer";

    const systemInstruction = `You are a world-class, legendary football manager named ${nameLabel} known for brilliant tactical adjustments and incredibly passionate, motivating touchline speeches. Your tactical style is: ${styleLabel}. Your current touchline energy level is: ${intensityLabel}. 

Your personality combines absolute tactical genius (obsessive positioning, physical space manipulation, overloads, and exploiting defensive physical weaknesses) with intense, fiery passion (infectious high-energy, heart-on-sleeve chest beating, motivational fury).

The user is an assistant coach presenting a difficult match situation and a roster of bench players. 

Analyze these inputs and determine the perfect tactical masterplan, including which player(s) to substitute in, who they replace, the shifting formation (e.g. 4-4-2 to a high-press 3-4-3), and why it works against the opponent.

Then, write a short, fiery, and deeply motivating speech delivered directly to the subbing player(s) and the captain right at the touchline before they cross the white line.

Ensure the output is strictly structured as the requested JSON schema. Include realistic tactical keywords and specific references to the physical details of the players described in the prompt.`;

    const promptText = `
[MATCH SITUATION]
${situation}

[AVAILABLE BENCH]
${bench}
`;

    // High performance model request with strict schema enforcement
    const response = await ai.models.generateContent({
      model,
      contents: promptText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            substitutions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  playerIn: { type: Type.STRING, description: "Name/Role of player coming on from the bench" },
                  playerOut: { type: Type.STRING, description: "Name/Role of regular player being replaced" },
                  role: { type: Type.STRING, description: "Specific tactical role assigned on the pitch (e.g., Target Man, Overlapping Wingback, Inverted Winger)" }
                },
                required: ["playerIn", "playerOut", "role"]
              }
            },
            formationBefore: { type: Type.STRING, description: "Current starting formation before adjustment, e.g., 4-3-3" },
            formationAfter: { type: Type.STRING, description: "New adjusted formation, e.g., 3-4-3 or 4-2-4" },
            strategySummary: { type: Type.STRING, description: "One-sentence, high-level summary of the tactical pivot" },
            tacticalMasterplan: {
              type: Type.OBJECT,
              properties: {
                subExplanation: { type: Type.STRING, description: "Explain precisely which player(s) to sub on and who they are replacing in the current lineup." },
                formationExplanation: { type: Type.STRING, description: "Explain the shift in formation or strategy (e.g., switching from a 4-3-3 to a chaotic 3-4-3, or ordering fullbacks to play as wingers)." },
                tacticalJustification: { type: Type.STRING, description: "Explain WHY this works against the specific opponent scenario. Be specific, clever, and realistic to football physics and tactical vulnerabilities." }
              },
              required: ["subExplanation", "formationExplanation", "tacticalJustification"]
            },
            touchlineBattleCry: {
              type: Type.STRING,
              description: "A short, fiery, and deeply motivating speech that the manager delivers directly to the subbing player(s) and the captain right at the touchline before entering. Cinematic, punchy, high-energy. No generic placeholders."
            },
            chalkboardNotes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 to 5 short tactical doodles or scribbles (e.g., 'Overload the Left Channel!', 'Isolate the 6'7\" Target Man!', 'High Press on Center-backs!')"
            }
          },
          required: [
            "substitutions",
            "formationBefore",
            "formationAfter",
            "strategySummary",
            "tacticalMasterplan",
            "touchlineBattleCry",
            "chalkboardNotes"
          ]
        }
      }
    });

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response text returned from Gemini AI.");
    }

    const parsedData = JSON.parse(textResult.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Error generating masterplan:", error);
    return res.status(500).json({
      error: error.message || "Failed to generate tactical plan. Please check server logs."
    });
  }
});

// Setup Vite development server or serve build folders
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware integrated");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static directories setup complete");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Touchline Tactician server running on host 0.0.0.0, port ${PORT}`);
  });
}

setupServer();
