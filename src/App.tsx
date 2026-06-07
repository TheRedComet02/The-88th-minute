import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, 
  Flame, 
  Users, 
  Sparkles, 
  Play, 
  Square, 
  Volume2, 
  HelpCircle, 
  AlertTriangle, 
  Compass, 
  Plus, 
  Settings, 
  Activity, 
  Terminal, 
  ExternalLink,
  ChevronRight,
  ClipboardList,
  RotateCcw
} from "lucide-react";
import { GoogleGenAI, Type } from "@google/genai";
import TacticalBoard from "./components/TacticalBoard";
import PresetScenarios from "./components/PresetScenarios";
import { 
  TacticalPlanResult, 
  PresetScenario, 
  ManagerPersonality 
} from "./types";

// Dynamic Manager Personalities
const PERSONALITIES: ManagerPersonality[] = [
  {
    id: "gaffer_heavy_metal",
    name: "Don 'Goliath' Klopp",
    style: "Heavy Metal Football (Chaotic high-pressing, unmatched motivational speech, high intensity)",
    intensity: 98,
    accentColor: "rose-500",
    avatarEmoji: "🔥"
  },
  {
    id: "gaffer_obsessive",
    name: "Pep 'The Architect' Guardiola",
    style: "Obsessive Positional Play (Total space manipulation, inverted fullbacks, cold tactical perfection)",
    intensity: 94,
    accentColor: "sky-400",
    avatarEmoji: "📐"
  },
  {
    id: "gaffer_pragmatic",
    name: "José 'The Special' Mourinho",
    style: "The Cold Pragmatist (Aggressive low defensive block, sharp counter-attack focus, extreme siege mentality)",
    intensity: 88,
    accentColor: "indigo-400",
    avatarEmoji: "🛡️"
  }
];

// Aesthetic Stadium loading tips to display during tactical computation
const LOADING_THOUGHTS = [
  "Scribbling physical overlap arrows on the clipboard...",
  "Running defensive stamina heatmaps...",
  "Whip-cracking the back line to focus...",
  "Evaluating physical aerial cross heights inside the box...",
  "Coaching the fullbacks to play inverted zones...",
  "Measuring physical target-man header percentages..."
];

export default function App() {
  // Input form state
  const [situation, setSituation] = useState(
    "Down 1-0 in the 88th minute. The opponent is completely parking the bus with 10 players in the box."
  );
  const [bench, setBench] = useState(
    "A 6'7\" defender who can't dribble but wins every header, and a tiny 16-year-old academy winger who is incredibly fast but gets pushed over easily."
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string>("scenario_1");
  const [selectedPersonality, setSelectedPersonality] = useState<ManagerPersonality>(PERSONALITIES[0]);
  const [passionMeter, setPassionMeter] = useState(95);

  // App running state
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<TacticalPlanResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Web Speech synthesis state
  const [speaking, setSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.15);
  const [speechPitch, setSpeechPitch] = useState(1.05);

  // Auto-ticking match clock for stadium atmosphere
  const [matchMinutes, setMatchMinutes] = useState(88);
  const [stadiumAmbient, setStadiumAmbient] = useState(false);

  // Set preset handler
  const handleSelectPreset = (scenario: PresetScenario) => {
    setSelectedPresetId(scenario.id);
    setSituation(scenario.situation);
    setBench(scenario.bench);
    
    // Set matching minutes for preset aesthetic match
    if (scenario.id === "scenario_1") setMatchMinutes(88);
    else if (scenario.id === "scenario_2") setMatchMinutes(70);
    else setMatchMinutes(91);
  };

  // Custom loader tip rotator
  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % LOADING_THOUGHTS.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Handle generating tactical masterplan
  const handleGeneratePlan = async () => {
    setLoading(true);
    setErrorMessage(null);
    setResult(null);
    setSpeaking(false);
    window.speechSynthesis?.cancel();

    try {
      // Resolve client-side environment keys safely
      const metaEnv = (import.meta as any).env || {};
      const apiKey = metaEnv.VITE_GEMINI_API_KEY || 
                     metaEnv.NEXT_PUBLIC_GEMINI_API_KEY || 
                     (typeof process !== "undefined" ? process.env?.NEXT_PUBLIC_GEMINI_API_KEY : "") ||
                     "";

      if (!apiKey) {
        throw new Error(
          "Gemini API Key is missing. Please configure NEXT_PUBLIC_GEMINI_API_KEY or VITE_GEMINI_API_KEY in your deployment environment variables."
        );
      }

      // Build optimized personality object with slider value override
      const enrichedPersonality = {
        ...selectedPersonality,
        intensity: passionMeter
      };

      const intensityLabel = `Intensity: ${enrichedPersonality.intensity}%`;
      const styleLabel = `Style: ${enrichedPersonality.style}`;
      const nameLabel = enrichedPersonality.name;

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

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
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
      setResult(parsedData);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An unexpected tactical breakdown occurred. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  // Speaks the battle cry Speech using Web Speech API
  const handleSpeakSpeech = () => {
    if (!result || !result.touchlineBattleCry) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const valueStr = result.touchlineBattleCry;
    // Clean up markdown markers or bold notations for speech
    const cleanText = valueStr.replace(/[*#_'"[\]]/g, "").trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Select an intense English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(
      v => v.lang.includes("en-GB") || v.lang.includes("en-US")
    ) || voices[0];
    
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    // Passion configuration variables
    utterance.rate = speechRate * (passionMeter / 95); // Passion increases rate
    utterance.pitch = speechPitch * (passionMeter / 95); // Passion increases high pitch energy
    utterance.volume = 1;

    utterance.onend = () => {
      setSpeaking(false);
    };

    utterance.onstart = () => {
      setSpeaking(true);
    };

    utterance.onerror = () => {
      setSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  // Reset speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Hotkey / Quick test trigger to boot the first scenario instantly on mount!
  useEffect(() => {
    // Generate the default scenario so the user has something majestic on load
    handleGeneratePlan();
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-[#F0F0F0] flex flex-col font-sans selection:bg-[#CCFF00] selection:text-black">
      
      {/* Immersive Stadium Floodlight Banner with high-tension aesthetic */}
      <header className="relative bg-[#0A0A0A] pt-8 pb-6 px-4 border-b-2 border-[#1A1A1A] overflow-hidden">
        {/* Subtle grid pattern background for the header */}
        <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: "radial-gradient(#CCFF00 1.5px, transparent 1.5px)", backgroundSize: "16px 16px" }} />
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          
          {/* Logo Brand / Gaffer Identity */}
          <div className="flex items-center gap-4">
            <div className="bg-[#1A1A1A] border-4 border-[#CCFF00] h-14 w-14 rounded-none flex items-center justify-center shadow-lg relative group">
              <Trophy className="w-7 h-7 text-[#CCFF00] group-hover:rotate-12 transition-transform duration-300" />
              <div className="absolute -bottom-1 -right-1 bg-[#FF4E00] w-4.5 h-4.5 border border-black flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-white rounded-none animate-ping" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] font-black text-[#CCFF00] tracking-widest uppercase bg-[#1A1A1A] px-2.5 py-1 border border-[#333333]">
                  Tactical Crisis Mode
                </span>
                <span className="text-[9px] bg-[#FF4E00] text-black font-mono px-2 py-1 font-black uppercase tracking-wider">
                  SYSTEM v.4.02 // High Tension
                </span>
              </div>
              <h1 className="font-display font-black text-4xl text-white tracking-tighter leading-none uppercase mt-2">
                The 88th Minute <span className="text-[#CCFF00]">Intervention</span>
              </h1>
            </div>
          </div>

          {/* Live Score Tick / Atmosphere Control */}
          <div className="flex items-center gap-3">
            {/* Simulated Live Broadcast Scoreboard resembling the away low block style */}
            <div className="bg-[#111111] border-2 border-[#222222] rounded-none px-5 py-3 shadow-[0_5px_15px_rgba(0,0,0,0.4)] flex items-center gap-4 font-mono">
              <div className="text-right">
                <span className="text-[9px] text-[#666666] font-black block uppercase tracking-widest leading-none mb-1">STADIUM LEVEL</span>
                <span className="text-white text-xs font-bold uppercase tracking-tight">CUP FINAL</span>
              </div>
              
              <div className="bg-[#1A1A1A] text-white px-3 py-1.5 rounded-none font-black text-sm border border-[#333333] flex items-center gap-2.5">
                <span>OURS</span>
                <span className="text-[#CCFF00] font-black">2</span>
                <span className="text-[#444] px-1 italic">vs</span>
                <span className="text-[#FF4E00] font-black">{selectedPresetId === "scenario_1" ? "3" : selectedPresetId === "scenario_2" ? "2" : "0"}</span>
                <span>AWAY</span>
              </div>

              <div className="text-left">
                <span className="text-[9px] text-[#FF4E00] font-black animate-pulse block">● LIVE FEED</span>
                <span className="text-[#CCFF00] text-sm font-black tracking-tighter">
                  {matchMinutes}' MIN
                </span>
              </div>
            </div>

            {/* Simulated Crowd Ambient Toggle Button */}
            <button 
              id="ambient_toggle"
              onClick={() => setStadiumAmbient(!stadiumAmbient)}
              className={`cursor-pointer w-12 h-12 rounded-none flex items-center justify-center border-2 transition-all ${
                stadiumAmbient 
                  ? "bg-[#CCFF00] border-transparent text-black shadow-[0_0_15px_rgba(204,255,0,0.4)]" 
                  : "bg-[#111] border-[#222] text-[#888] hover:text-white"
              }`}
              title="Toggle Stadium Ambient Sound Simulation"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

        </div>
      </header>

      {/* Main Interactive Field Layout */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Command Desk Inputs (5 cols) */}
        <div id="manager_input_desk" className="lg:col-span-5 space-y-6 flex flex-col justify-start">
          
          {/* Preset Loaded Box */}
          <div className="bg-[#111111] border-2 border-[#222222] p-5 rounded-none relative overflow-hidden">
            <PresetScenarios 
              onSelect={handleSelectPreset} 
              selectedId={selectedPresetId} 
            />
          </div>

          {/* Coach Custom Roster & Tactical Board Configuration Input */}
          <div className="bg-[#111111] border-2 border-[#222222] p-6 rounded-none space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#222222]">
              <div className="p-1 px-2 text-[10px] bg-[#CCFF00] text-black font-mono font-black tracking-widest">TACTICAL FEED</div>
              <h3 className="font-display font-black text-base text-white tracking-tight uppercase">
                Override Scenario Variables
              </h3>
            </div>

            {/* Match Situation Area */}
            <div className="space-y-1.5">
              <label htmlFor="situation_textarea" className="block text-xs font-mono uppercase tracking-wider text-[#888888] font-black">
                1. Match Situation Context
              </label>
              <textarea
                id="situation_textarea"
                value={situation}
                onChange={(e) => {
                  setSituation(e.target.value);
                  setSelectedPresetId(""); // clear selected preset glow since they customized
                }}
                placeholder="Describe current match score, minutes left, opponent's posture..."
                rows={3}
                className="w-full bg-[#161616] border border-[#222222] rounded-none px-4 py-3 text-sm focus:outline-none focus:border-[#CCFF00] text-slate-100 placeholder-white/20 resize-none font-sans leading-relaxed"
              />
            </div>

            {/* Staff Bench Status Area */}
            <div className="space-y-1.5">
              <label htmlFor="bench_textarea" className="block text-xs font-mono uppercase tracking-wider text-[#888888] font-black">
                2. Available Bench Resources
              </label>
              <textarea
                id="bench_textarea"
                value={bench}
                onChange={(e) => {
                  setBench(e.target.value);
                  setSelectedPresetId("");
                }}
                placeholder="List descriptive qualities / physical dimensions of players on your bench..."
                rows={3}
                className="w-full bg-[#161616] border border-[#222222] rounded-none px-4 py-3 text-sm focus:outline-none focus:border-[#CCFF00] text-slate-100 placeholder-white/20 resize-none font-sans leading-relaxed"
              />
            </div>

            {/* Manager Archetype Personality Choice */}
            <div className="space-y-2">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#888888] font-black">
                3. Choose Your Manager Persona
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {PERSONALITIES.map((p) => {
                  const active = selectedPersonality.id === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPersonality(p)}
                      className={`cursor-pointer rounded-none p-3 border flex items-center gap-3.5 transition-all text-left ${
                        active
                          ? "bg-[#1A1A1A] border-[#CCFF00]"
                          : "bg-[#111111] border-[#222222] hover:bg-[#151515]"
                      }`}
                    >
                      <span className="text-2xl">{p.avatarEmoji}</span>
                      <div className="flex-1 min-w-0">
                        <h6 className={`font-display text-sm font-black uppercase tracking-tight ${active ? "text-[#CCFF00]" : "text-white"}`}>
                          {p.name}
                        </h6>
                        <p className="font-sans text-[11px] text-[#888888] truncate">
                          {p.style}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Motivation Passion slider */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="uppercase text-[#888888] font-black tracking-wider flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#CCFF00] animate-pulse" />
                  Motivation / Passion Dial
                </span>
                <span className="text-[#CCFF00] font-black text-center bg-[#1A1A1A] px-2 py-0.5 border border-[#333333]">
                  {passionMeter}% High Energy
                </span>
              </div>
              <input
                id="passion_meter_slider"
                type="range"
                min="70"
                max="100"
                value={passionMeter}
                onChange={(e) => setPassionMeter(Number(e.target.value))}
                className="w-full accent-[#CCFF00] h-1.5 bg-[#222222] rounded-none cursor-pointer"
              />
            </div>

            {/* Tactical Action Button */}
            <button
              id="generate_tactical_btn"
              disabled={loading || !situation.trim() || !bench.trim()}
              onClick={handleGeneratePlan}
              className={`cursor-pointer w-full py-4 rounded-none font-display font-black tracking-widest text-xs uppercase transition-all duration-300 flex items-center justify-center gap-2.5 ${
                loading
                  ? "bg-[#161616] text-[#444] border border-[#222222] cursor-not-allowed"
                  : "bg-[#CCFF00] text-black font-black hover:bg-[#b5e000] active:scale-[0.99]"
              }`}
            >
              {loading ? (
                <>
                  <RotateCcw className="w-4 h-4 animate-spin text-[#CCFF00]" />
                  Analyzing physical weaknesses...
                </>
              ) : (
                <>
                  <Activity className="w-4.5 h-4.5 text-black" />
                  Compute Tactical Pivot!
                </>
              )}
            </button>
          </div>

          {/* Error Message Panel, displayed elegantly in case of failures */}
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-[#111111] border-2 border-[#FF4E00] rounded-none p-4.5 flex gap-3 text-red-100 max-w-full"
              >
                <AlertTriangle className="w-6 h-6 text-[#FF4E00] shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-display font-black uppercase text-sm text-white tracking-wide">Tactical Analysis Interrupted</h5>
                  <p className="font-sans text-xs text-rose-300 mt-1 leading-normal">{errorMessage}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stadium Crowd sound effect audio simulation indicator */}
          {stadiumAmbient && (
            <div className="bg-[#0A0A0A] border-2 border-[#CCFF00] rounded-none p-3 flex items-center gap-2.5 relative">
              <span className="flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-2.5 w-2.5 rounded-full bg-[#CCFF00] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#CCFF00]"></span>
              </span>
              <span className="font-mono text-[9px] text-[#CCFF00] uppercase tracking-widest leading-none font-black shrink-0">STADIUM SOUND SIM:</span>
              <marquee className="font-mono text-[10px] text-white/60 w-full" scrollamount="3">
                *Roaring stadium crowd chanting: "Olay Olé Olé, Managers masterclass incoming..." * Heavy whistle blows! * Drum bangs! *
              </marquee>
            </div>
          )}

        </div>

        {/* Right Column: Tactical Blackboard Response Display (7 cols) */}
        <div id="blackboard_results_desk" className="lg:col-span-7 space-y-6 flex flex-col justify-start">
          
          {/* Animated Loader State resembling System analysis */}
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                key="loading_card"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-[#111111] border-2 border-[#222222] rounded-none p-10 h-[500px] flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden"
              >
                {/* Grid matrix overlay */}
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(#CCFF00 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
                
                <div className="relative">
                  <div className="w-20 h-20 border-r-2 border-b-2 border-t-2 border-l-2 border-t-[#CCFF00] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin flex items-center justify-center shadow-2xl relative" />
                  <Trophy className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-[#CCFF00] animate-bounce" />
                </div>

                <div className="space-y-2 max-w-sm">
                  <h4 className="font-display font-black text-lg text-white uppercase tracking-tight">Deploying Manager Personality</h4>
                  <p className="font-sans text-xs text-[#888888] tracking-wide leading-relaxed">
                    Analyzing the bench. Measuring the remaining physical stamina of the opponents. Designing the master plan.
                  </p>
                </div>

                {/* Rotating coaching tip/phrase displaying exact physical metrics */}
                <div className="bg-[#1A1A1A] border border-[#222222] rounded-none px-5 py-4 max-w-md w-full">
                  <span className="font-mono text-[9px] text-[#CCFF00] tracking-widest block uppercase font-black mb-1">Active Staff Analysis</span>
                  <p className="font-mono text-xs text-slate-100 italic">
                    "{LOADING_THOUGHTS[loadingStep]}"
                  </p>
                </div>
              </motion.div>
            )}

            {/* Results Output State */}
            {!loading && result && (
              <motion.div
                key="results_data"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* 1. Render Interactive Tactical Field Blackboard */}
                <TacticalBoard 
                  formationBefore={result.formationBefore}
                  formationAfter={result.formationAfter}
                  substitutions={result.substitutions}
                  chalkboardNotes={result.chalkboardNotes}
                />

                {/* 2. Structured Masterplan Panel - Chalk Clipboard Style */}
                <div id="tactical_masterplan_panel" className="bg-[#111111] border-2 border-[#222222] rounded-none overflow-hidden shadow-2xl">
                  {/* Title Bar */}
                  <div className="bg-[#1A1A1A] px-6 py-4 border-b-2 border-[#222222] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <ClipboardList className="w-5 h-5 text-[#CCFF00]" />
                      <h4 className="font-display font-black text-white uppercase tracking-tight text-sm">
                        📋 THE TACTICAL MASTERPLAN
                      </h4>
                    </div>
                    {/* Formation stats badge */}
                    <div className="font-mono text-[9px] bg-[#0A0A0A] px-2.5 py-1 border border-[#333333] text-[#CCFF00] uppercase font-black tracking-wider">
                      Strategy Shift Pivot
                    </div>
                  </div>

                  {/* Body Grid and Details */}
                  <div className="p-6 space-y-6 text-sm divide-y divide-[#222222]">
                    
                    {/* Pivot General Core Summary */}
                    <div className="pb-4">
                      <p className="font-display font-medium text-slate-300 text-sm italic leading-relaxed">
                        <strong className="text-white block font-sans text-xs uppercase tracking-wider font-extrabold not-italic text-[#CCFF00] mb-2">
                          Core Master Pivot Strategy:
                        </strong>
                        "{result.strategySummary}"
                      </p>
                    </div>

                    {/* A. Substitutions Segment */}
                    <div className="pt-5 space-y-3">
                      <h5 className="font-display font-black text-[#888888] text-xs uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 bg-[#CCFF00]" />
                        A. Substitutions Breakdown
                      </h5>
                      
                      {/* Sub card widgets list */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1.5">
                        {result.substitutions.map((sub, idx) => (
                          <div key={idx} className="bg-[#161616] border border-[#222222] p-4 rounded-none flex flex-col justify-between relative overflow-hidden">
                            <div className="absolute top-0 left-0 h-1 w-6 bg-[#CCFF00]" />
                            <div className="flex items-center justify-between gap-1 mb-2">
                              <span className="text-[9px] uppercase font-mono text-[#888888] font-bold">Tactical Sub #{idx + 1}</span>
                              <span className="text-[10px] font-mono bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00]/20 px-2 py-0.5 rounded-none font-black uppercase tracking-tight">{sub.role}</span>
                            </div>
                            
                            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                              <span className="text-[11px] text-[#FF4E00] font-sans line-through decoration-[#FF4E00]">{sub.playerOut}</span>
                              <span className="text-xs text-[#666666] font-mono leading-none font-bold">➔</span>
                              <span className="text-xs text-white bg-[#0A0A0A] px-2 py-0.5 border border-[#333333] font-black uppercase tracking-tight">{sub.playerIn}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Explanation detailed paragraph */}
                      <p className="font-sans text-xs text-[#b0b0b0] leading-relaxed mt-3 bg-[#161616]/40 p-4 border border-[#222222] rounded-none">
                        {result.tacticalMasterplan.subExplanation}
                      </p>
                    </div>

                    {/* B. Formation & Space Shift Segment */}
                    <div className="pt-5 space-y-3">
                      <h5 className="font-display font-black text-[#888888] text-xs uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 bg-[#CCFF00]" />
                        B. Formation & Spatial Realignment
                      </h5>
                      <div className="font-mono text-xs bg-[#161616] p-3 border border-[#222222] inline-flex items-center gap-2 rounded-none">
                        <span>Original:</span>
                        <span className="text-[#888] font-black">{result.formationBefore}</span>
                        <span className="text-[#444]">➔</span>
                        <span>Tactical Pivot:</span>
                        <span className="text-[#CCFF00] font-black">{result.formationAfter}</span>
                      </div>
                      <p className="font-sans text-xs text-[#b0b0b0] leading-relaxed bg-[#161616]/40 p-4 border border-[#222222] rounded-none">
                        {result.tacticalMasterplan.formationExplanation}
                      </p>
                    </div>

                    {/* C. Why This works (Justification) */}
                    <div className="pt-5 space-y-3">
                      <h5 className="font-display font-black text-[#888888] text-xs uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 bg-[#CCFF00]" />
                        C. Tactical Justification Against Opponent
                      </h5>
                      <p className="font-sans text-xs text-[#b0b0b0] leading-relaxed bg-[#161616]/40 p-4 border border-[#222222] rounded-none">
                        {result.tacticalMasterplan.tacticalJustification}
                      </p>
                    </div>

                  </div>
                </div>

                {/* 3. Speech Battle Cry Clipboard - Lockerroom Vibe */}
                <div id="touchline_speech_panel" className="bg-[#111111] border-2 border-[#FF4E00] rounded-none overflow-hidden shadow-2xl relative">
                  
                  {/* Decorative glowing background mesh */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF4E00]/5 rounded-full blur-2xl pointer-events-none" />

                  {/* Title Bar */}
                  <div className="bg-[#1A1A1A] px-6 py-4.5 border-b-2 border-[#FF4E00]/20 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Flame className="w-5 h-5 text-[#FF4E00] animate-pulse" />
                      <h4 className="font-display font-black text-white uppercase tracking-tight text-sm">
                        🗣️ THE TOUCHLINE BATTLE CRY
                      </h4>
                    </div>
                    {/* Energy Meter Display */}
                    <span className="font-mono text-[9px] bg-[#FF4E00] text-black px-2.5 py-1 rounded-none leading-none uppercase font-black">
                      ENERGY: {passionMeter}% SCREAMING
                    </span>
                  </div>

                  {/* Speech Body */}
                  <div className="p-6 space-y-6">
                    {/* The Quote Bubble Card */}
                    <div className="bg-[#0A0A0A] border border-[#222222] p-6 rounded-none relative shadow-inner">
                      
                      {/* Fancy quote marks */}
                      <span className="absolute -top-3 left-4 text-[#FF4E00] font-display font-black text-5xl leading-none select-none">“</span>
                      <span className="absolute -bottom-6 right-4 text-[#FF4E00]/10 font-display font-black text-6xl leading-none select-none">”</span>

                      <p className="font-display font-black text-[#F0F0F0] text-sm md:text-base leading-relaxed tracking-wide italic relative z-10 whitespace-pre-line select-text uppercase">
                        {result.touchlineBattleCry}
                      </p>
                    </div>

                    {/* Speech Control Panel with TTS Sliders */}
                    <div className="bg-[#161616] border border-[#222222] rounded-none p-4 flex flex-col md:flex-row items-center justify-between gap-5">
                      
                      {/* Play Button */}
                      <button
                        id="play_speech_btn"
                        onClick={handleSpeakSpeech}
                        className={`cursor-pointer w-full md:w-auto px-6 py-3.5 rounded-none font-display text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
                          speaking
                            ? "bg-[#FF4E00] text-white shadow-[0_0_15px_rgba(255,78,0,0.4)] animate-pulse"
                            : "bg-white text-black hover:bg-[#b0b0b0]"
                        }`}
                        title="Speaks this speech using built-in high speed coach vocals!"
                      >
                        {speaking ? (
                          <>
                            <Square className="w-4 h-4 fill-current text-white" />
                            SILENCE DON!
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-current text-black animate-bounce" />
                            SPEAK AT THE TOUCHLINE
                          </>
                        )}
                      </button>

                      {/* Sliders to manage speed and pitch of sound */}
                      <div className="w-full md:flex-1 grid grid-cols-2 gap-4">
                        
                        {/* Speed Pitch */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between font-mono text-[9px] text-[#888888] font-bold">
                            <span>Vocalization Speed</span>
                            <span>{speechRate}x</span>
                          </div>
                          <input
                            type="range"
                            min="0.9"
                            max="1.5"
                            step="0.05"
                            value={speechRate}
                            onChange={(e) => setSpeechRate(Number(e.target.value))}
                            className="w-full accent-[#FF4E00] h-1 bg-[#222222] rounded-none cursor-pointer"
                          />
                        </div>

                        {/* Vocal Pitch */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between font-mono text-[9px] text-[#888888] font-bold">
                            <span>Vocal Depth Pitch</span>
                            <span>{speechPitch}</span>
                          </div>
                          <input
                            type="range"
                            min="0.8"
                            max="1.3"
                            step="0.05"
                            value={speechPitch}
                            onChange={(e) => setSpeechPitch(Number(e.target.value))}
                            className="w-full accent-[#FF4E00] h-1 bg-[#222222] rounded-none cursor-pointer"
                          />
                        </div>

                      </div>

                    </div>

                  </div>
                </div>

                {/* Footnote indicating physical tactics parameters used */}
                <div className="text-center font-mono text-[9px] text-[#444] py-2 border-t border-[#1A1A1A] uppercase tracking-wider font-bold">
                  Tactical Engine Online ✦ Strategy model: {selectedPersonality.name} ✦ Seed intensity index: {passionMeter}
                </div>

              </motion.div>
            )}

            {/* Empty Slate state on application boot if nothing matches */}
            {!loading && !result && !errorMessage && (
              <motion.div
                key="empty_slate"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-[#111111] border-2 border-[#222222] rounded-none p-11 text-center flex flex-col items-center justify-center h-[340px] space-y-4"
              >
                <Compass className="w-12 h-12 text-[#CCFF00]/30 animate-spin" />
                <div>
                  <h4 className="font-display font-black uppercase tracking-tight text-white text-base">Preparing chalkboard blueprints...</h4>
                  <p className="font-sans text-xs text-[#888888] max-w-sm mx-auto leading-relaxed mt-1">
                    Click "Compute Tactical Pivot!" on the left to activate the coaching desk and prepare the late-game subs formation!
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </main>

      {/* Sticky Locker room sound indicator footer */}
      <footer className="mt-auto border-t-2 border-[#1G1G1G] bg-[#0A0A0A] py-5 px-4 text-center border-[#1A1A1A]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[#666666] font-mono text-[10px] font-bold uppercase tracking-wider">
          <p>
            Touchline Tactician simulator © 2026. Custom High-Tension Edition.
          </p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-[#CCFF00]" /> Level: Legendary Gaffer
            </span>
            <span className="text-[#CCFF00] font-black">● STADIUM NETWORK ACTIVE</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
