import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MoveUp, Shield, Zap, RefreshCw, HelpCircle, AlertTriangle } from "lucide-react";
import { Substitution } from "../types";

interface PlayerNode {
  id: string;
  label: string;
  role: string;
  x: number; // 0 to 100 on pitch
  y: number; // 0 to 100 on pitch
  isSubstituted?: boolean;
  subType?: "in" | "out" | "normal";
}

interface TacticalBoardProps {
  formationBefore: string;
  formationAfter: string;
  substitutions: Substitution[];
  chalkboardNotes?: string[];
}

// Map common formations to tactical pitch coordinates
// Origin: top-left (0,0) is opponent's goal, bottom-right (100,100) is own goal line
const FORMATION_PRESETS: Record<string, PlayerNode[]> = {
  "4-3-3": [
    { id: "gk", label: "GK", role: "Goalkeeper", x: 50, y: 92 },
    { id: "lb", label: "LB", role: "Left Back", x: 15, y: 72 },
    { id: "lcb", label: "LCB", role: "Left Center Back", x: 38, y: 76 },
    { id: "rcb", label: "RCB", role: "Right Center Back", x: 62, y: 76 },
    { id: "rb", label: "RB", role: "Right Back", x: 85, y: 72 },
    { id: "cdm", label: "CDM", role: "Defensive Midfield", x: 50, y: 55 },
    { id: "lcm", label: "LCM", role: "Left Center Midfield", x: 30, y: 46 },
    { id: "rcm", label: "RCM", role: "Right Center Midfield", x: 70, y: 46 },
    { id: "lw", label: "LW", role: "Left Winger", x: 18, y: 22 },
    { id: "st", label: "ST", role: "Striker", x: 50, y: 15 },
    { id: "rw", label: "RW", role: "Right Winger", x: 82, y: 22 },
  ],
  "4-4-2": [
    { id: "gk", label: "GK", role: "Goalkeeper", x: 50, y: 92 },
    { id: "lb", label: "LB", role: "Left Back", x: 15, y: 72 },
    { id: "lcb", label: "LCB", role: "Left Center Back", x: 38, y: 76 },
    { id: "rcb", label: "RCB", role: "Right Center Back", x: 62, y: 76 },
    { id: "rb", label: "RB", role: "Right Back", x: 85, y: 72 },
    { id: "lm", label: "LM", role: "Left Midfielder", x: 15, y: 46 },
    { id: "lcm", label: "LCM", role: "Left Center Midfielder", x: 38, y: 50 },
    { id: "rcm", label: "RCM", role: "Right Center Midfielder", x: 62, y: 50 },
    { id: "rm", label: "RM", role: "Right Midfielder", x: 85, y: 46 },
    { id: "lst", label: "LST", role: "Striker (Left)", x: 35, y: 18 },
    { id: "rst", label: "RST", role: "Striker (Right)", x: 65, y: 18 },
  ],
  "3-4-3": [
    { id: "gk", label: "GK", role: "Goalkeeper", x: 50, y: 92 },
    { id: "lcb", label: "LCB", role: "Left Back/CB", x: 25, y: 74 },
    { id: "cb", label: "CB", role: "Central Defender", x: 50, y: 76 },
    { id: "rcb", label: "RCB", role: "Right Back/CB", x: 75, y: 74 },
    { id: "lm", label: "LM", role: "Left Wingback/LM", x: 12, y: 40 },
    { id: "lcm", label: "LCM", role: "Playmaker", x: 35, y: 44 },
    { id: "rcm", label: "RCM", role: "Box-to-Box", x: 65, y: 44 },
    { id: "rm", label: "RM", role: "Right Wingback/RM", x: 88, y: 40 },
    { id: "lw", label: "LW", role: "Inside Forward Left", x: 18, y: 18 },
    { id: "st", label: "ST", role: "Target Man", x: 50, y: 12 },
    { id: "rw", label: "RW", role: "Inside Forward Right", x: 82, y: 18 },
  ],
  "4-2-4": [
    { id: "gk", label: "GK", role: "Goalkeeper", x: 50, y: 92 },
    { id: "lb", label: "LB", role: "Left Back", x: 15, y: 70 },
    { id: "lcb", label: "LCB", role: "Left CB", x: 38, y: 74 },
    { id: "rcb", label: "RCB", role: "Right CB", x: 62, y: 74 },
    { id: "rb", label: "RB", role: "Right Back", x: 85, y: 70 },
    { id: "lcm", label: "LCM", role: "Deep Playmaker", x: 32, y: 45 },
    { id: "rcm", label: "RCM", role: "Central Midfielder", x: 68, y: 45 },
    { id: "lw", label: "LW", role: "Left Inverted Winger", x: 15, y: 14 },
    { id: "lst", label: "LST", role: "Fierce Striker", x: 38, y: 12 },
    { id: "rst", label: "RST", role: "6'7\" Target Man", x: 62, y: 12 },
    { id: "rw", label: "RW", role: "Right Trickster Winger", x: 85, y: 14 },
  ],
  "5-4-1": [
    { id: "gk", label: "GK", role: "Goalkeeper", x: 50, y: 92 },
    { id: "lwb", label: "LWB", role: "Left Wing Back", x: 12, y: 68 },
    { id: "lcb", label: "LCB", role: "Left Center Back", x: 32, y: 78 },
    { id: "cb", label: "CB", role: "Sweeper CB", x: 50, y: 80 },
    { id: "rcb", label: "RCB", role: "Right Center Back", x: 68, y: 78 },
    { id: "rwb", label: "RWB", role: "Right Wing Back", x: 88, y: 68 },
    { id: "lm", label: "LM", role: "Left Midfield", x: 20, y: 48 },
    { id: "lcm", label: "LCM", role: "Shield Midfield", x: 38, y: 52 },
    { id: "rcm", label: "RCM", role: "Workhorse Midfield", x: 62, y: 52 },
    { id: "rm", label: "RM", role: "Right Midfield", x: 80, y: 48 },
    { id: "st", label: "ST", role: "Lone Striker", x: 50, y: 22 },
  ]
};

// Help match format strings (e.g. "3-4-3 (Attack)" -> "3-4-3")
function cleanFormationName(rawName: string): string {
  if (!rawName) return "4-3-3";
  const match = rawName.match(/\d-\d-\d(-\d)?/);
  return match ? match[0] : "4-3-3";
}

export default function TacticalBoard({
  formationBefore,
  formationAfter,
  substitutions,
  chalkboardNotes = []
}: TacticalBoardProps) {
  const [boardState, setBoardState] = useState<"before" | "after">("before");
  const [players, setPlayers] = useState<PlayerNode[]>([]);

  // Prepare names or aliases for visual highlight
  const subInNames = substitutions.map(s => s.playerIn.toLowerCase());
  const subOutNames = substitutions.map(s => s.playerOut.toLowerCase());

  useEffect(() => {
    // Determine target preset for theoretical layout
    const beforeKey = cleanFormationName(formationBefore);
    const afterKey = cleanFormationName(formationAfter);

    const basePresetBefore = FORMATION_PRESETS[beforeKey] || FORMATION_PRESETS["4-3-3"];
    const basePresetAfter = FORMATION_PRESETS[afterKey] || FORMATION_PRESETS["3-4-3"];

    const selectedPreset = boardState === "before" ? basePresetBefore : basePresetAfter;

    // Build tactical player layout representation with substitutions marked
    const formattedPlayers = selectedPreset.map((node, i) => {
      let isSubstituted = false;
      let subType: "in" | "out" | "normal" = "normal";
      let displayName = node.label;
      let detailedRole = node.role;

      if (boardState === "after") {
        // Find if this position has a sub coming in
        // In high-aggression, substitutions map to striker/winger forward slots
        const subIndex = substitutions.findIndex((sub, idx) => {
          // Map index procedurally to typical forward/wing tactical roles
          if (node.y < 35 && idx === 0) return true; // Forward sub (Striker / Tall Man)
          if (node.x < 30 && node.y < 50 && idx === 1) return true; // Wing/Academy sub
          if (node.x > 70 && node.y < 50 && idx === 2) return true; // Third sub if any
          return false;
        });

        if (subIndex !== -1) {
          const sub = substitutions[subIndex];
          displayName = sub.playerIn;
          detailedRole = sub.role;
          isSubstituted = true;
          subType = "in";
        }
      } else {
        // "Before" state: highlights who is going off if we can anticipate it
        const subIndex = substitutions.findIndex((_sub, idx) => {
          if (node.y < 35 && idx === 0) return true;
          if (node.x < 30 && node.y < 50 && idx === 1) return true;
          return false;
        });
        if (subIndex !== -1) {
          displayName = substitutions[subIndex].playerOut;
          subType = "out";
        }
      }

      return {
        ...node,
        label: displayName,
        role: detailedRole,
        isSubstituted,
        subType
      };
    });

    setPlayers(formattedPlayers);
  }, [formationBefore, formationAfter, substitutions, boardState]);

  return (
    <div id="tactical_board_container" className="flex flex-col bg-[#0b0b0b] border-2 border-[#222222] rounded-3xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.6)] relative">
      {/* HUD Header resembling System v.4.02 // High Tension */}
      <div className="flex items-center justify-between bg-[#141414] px-6 py-4 border-b border-[#222222] z-10">
        <div>
          <span className="font-mono text-[9px] text-[#CCFF00] tracking-widest uppercase font-black block mb-0.5">Tactical Analysis System // v.4.02</span>
          <h3 className="font-display text-base font-black text-white flex items-center gap-2 uppercase tracking-tight">
            Formation:{" "}
            <span className="text-[#888] font-mono">{formationBefore}</span>
            <span className="text-[#444] font-mono">➔</span>
            <span className="text-[#CCFF00] font-mono">{formationAfter}</span>
          </h3>
        </div>

        {/* State Toggle Buttons - High Contrast Flat Brutalism style */}
        <div className="flex bg-[#050505] p-1 border border-[#222222]">
          <button
            id="toggle_before_btn"
            onClick={() => setBoardState("before")}
            className={`cursor-pointer px-3.5 py-1.5 font-mono text-[11px] font-black uppercase transition-all tracking-wider ${
              boardState === "before"
                ? "bg-[#CCFF00] text-black"
                : "text-[#888] hover:text-[#fff]"
            }`}
          >
            Original ({formationBefore})
          </button>
          <button
            id="toggle_after_btn"
            onClick={() => setBoardState("after")}
            className={`cursor-pointer px-3.5 py-1.5 font-mono text-[11px] font-black uppercase transition-all tracking-wider ${
              boardState === "after"
                ? "bg-[#FF4E00] text-white"
                : "text-[#888] hover:text-[#fff]"
            }`}
          >
            Pivot ({formationAfter})
          </button>
        </div>
      </div>

      {/* The Visual Pitch */}
      <div className="relative aspect-[4/5] sm:aspect-[4/3] w-full min-h-[360px] max-h-[500px] overflow-hidden bg-[#111111] flex items-center justify-center border-b border-[#222222]">
        {/* Radial Matrix Grid Dots Background - Highly Artistic Theme Accent */}
        <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: "radial-gradient(#CCFF00 1.5px, transparent 1.5px)", backgroundSize: "24px 24px" }} />

        {/* Tactical board division grids (drafting lines) */}
        <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[#222222]" />
        <div className="absolute left-1/2 inset-y-0 w-[1px] bg-[#222222]" />

        {/* Official Soccer Line Markings styled inside the artistic theme */}
        <div className="absolute inset-0 p-4 border border-[#333333] rounded-xl pointer-events-none m-4 flex flex-col justify-between">
          {/* Opponent's Box (Top Goal Area) */}
          <div className="relative w-1/2 h-[18%] border border-[#333333] border-t-0 mx-auto flex items-end justify-center">
            {/* Penalty Spot */}
            <div className="absolute bottom-[20%] w-1.5 h-1.5 bg-[#444] rounded-full" />
            {/* Penalty Goal Arc */}
            <div className="absolute -bottom-[22%] w-[40%] h-[24%] border-b border-[#333] rounded-b-full hidden md:block" />
          </div>

          {/* Center Circle */}
          <div className="relative w-full flex items-center justify-center my-auto">
            <div className="absolute w-[30%] aspect-square border border-[#333333] rounded-full" />
            <div className="absolute w-1.5 h-1.5 bg-[#444] rounded-full" />
          </div>

          {/* Own Safe Box (Bottom Area) */}
          <div className="relative w-1/2 h-[18%] border border-[#333333] border-b-0 mx-auto flex items-start justify-center">
            <div className="absolute top-[20%] w-1.5 h-1.5 bg-[#444] rounded-full" />
          </div>
        </div>

        {/* Dynamic Warning overlay if it is 88th congested minute */}
        {boardState === "after" && (
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-[#CCFF0010] border border-[#CCFF00]/40 px-4 py-1.5 rounded-md pointer-events-none z-10">
            <span className="font-mono text-[9px] text-[#CCFF00] uppercase font-black tracking-widest animate-pulse block text-center">
              DANGER ZONE // CONGESTION 10/10
            </span>
          </div>
        )}

        {/* Dynamic Tactician Arrows Mock-up with Artistic Lime/Orange scheme */}
        {boardState === "after" && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" fill="none">
            {/* High press dynamic tactical arrows */}
            <path d="M 18% 30% C 18% 22%, 18% 18%, 18% 10%" stroke="#FF4E00" strokeWidth="2" strokeDasharray="4,3" />
            <path d="M 82% 30% C 82% 22%, 82% 18%, 82% 10%" stroke="#FF4E00" strokeWidth="2" strokeDasharray="4,3" />
            {/* Direct thrust central pivot target man arrow */}
            <path d="M 50% 55% C 50% 35%, 50% 25%, 50% 12%" stroke="#CCFF00" strokeWidth="2.5" markerEnd="url(#arrow)" />
            {/* Wing overlay width realignments */}
            <path d="M 35% 44% C 25% 42%, 18% 41%, 10% 40%" stroke="#CCFF00" strokeWidth="1.5" strokeDasharray="3,3" />
            <path d="M 65% 44% C 75% 42%, 82% 41%, 90% 40%" stroke="#CCFF00" strokeWidth="1.5" strokeDasharray="3,3" />

            {/* Marker definitions */}
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#CCFF00" />
              </marker>
            </defs>
          </svg>
        )}

        {/* Render Players in Motion */}
        <div className="absolute inset-0 w-full h-full container">
          {players.map((player) => {
            const isSubbedIn = player.subType === "in";
            const isSubbedOut = player.subType === "out";

            return (
              <motion.div
                key={player.id}
                layoutId={`player_${player.id}`}
                transition={{ type: "spring", stiffness: 100, damping: 16 }}
                style={{
                  left: `${player.x}%`,
                  top: `${player.y}%`,
                  transform: "translate(-50%, -50%)"
                }}
                className="absolute flex flex-col items-center z-20 group"
              >
                {/* Node representation with Artistic theme styling */}
                <div
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center font-mono text-[10px] font-bold leading-none cursor-pointer transition-all duration-200 group-hover:scale-110 shadow-lg select-none border-2 ${
                    isSubbedIn
                      ? "bg-[#CCFF00] text-black border-white font-black scale-105"
                      : isSubbedOut
                      ? "bg-[#1f0b0d] border-[#FF4E00] text-[#FF4E00] line-through opacity-40"
                      : "bg-[#161616] border-[#333333] text-white group-hover:border-[#CCFF00]"
                  }`}
                >
                  {player.label === "GK" ? "GK" : player.label.slice(0, 3).toUpperCase()}

                  {/* Sub Indicator Accent */}
                  {isSubbedIn && (
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
                    </span>
                  )}
                </div>

                {/* Info Tooltip Card */}
                <div className="absolute bottom-10 whitespace-nowrap bg-[#1a1a1a] border border-[#333333] px-2.5 py-1.5 rounded-none opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-35 flex flex-col items-center shadow-2xl">
                  <span className="font-display font-bold text-white text-xs uppercase tracking-tight">{player.label}</span>
                  <span className="font-mono text-[9px] text-[#888888] font-medium leading-tight">{player.role}</span>
                  {isSubbedIn && (
                    <span className="text-[8px] mt-0.5 text-[#CCFF00] font-black uppercase tracking-wider flex items-center gap-1">
                      <Zap className="w-2 h-2 fill-current" /> SUBBED ON
                    </span>
                  )}
                  {isSubbedOut && (
                    <span className="text-[8px] mt-0.5 text-[#FF4E00] font-black uppercase tracking-wider">
                      REPLACED
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* High energy chalkboard key notes */}
        {boardState === "after" && chalkboardNotes.length > 0 && (
          <div className="absolute bottom-3 left-3 bg-[#0c0c0c]/90 border border-[#222222] p-3 rounded-lg max-w-[240px] z-10 pointer-events-none text-xs">
            <span className="text-[10px] text-[#CCFF00] font-mono uppercase tracking-widest font-black">Tactical Keys:</span>
            <ul className="mt-1 space-y-1 font-mono text-[10px] text-[#888888] italic">
              {chalkboardNotes.slice(0, 3).map((note, idx) => (
                <li key={idx} className="flex items-start gap-1">
                  <span className="text-[#CCFF00]">✦</span> {note}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Field Controller Status Section */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-[#141414] px-5 py-3 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#CCFF00] animate-pulse" />
          <p className="text-xs font-mono text-[#888888]">
            {boardState === "before" ? (
              <span>Status: <strong className="text-white font-bold">{formationBefore}</strong>. Toggle after sub to see alignment.</span>
            ) : (
              <span>Pivot applied: <strong className="text-[#CCFF00] font-bold">{formationAfter}</strong>. Inverted play is live.</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-[#666666] uppercase font-bold tracking-widest">TACTICS FEED:</span>
          <span className="bg-[#0b0b0b] px-2 py-0.5 rounded text-[10px] border border-[#222222] text-[#CCFF00] font-mono font-black tracking-wide">
            SYSTEM ENGAGED
          </span>
        </div>
      </div>
    </div>
  );
}
