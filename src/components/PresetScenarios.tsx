import { PresetScenario } from "../types";
import { AlertCircle, Clock, Users, ArrowRightLeft } from "lucide-react";

const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: "scenario_1",
    title: "1) Late Fallback 'Park the Bus' Overwhelm",
    situation: "Down 1-0 in the 88th minute. The opponent is completely parking the bus with 10 players in the box.",
    bench: "A 6'7\" defender who can't dribble but wins every header, and a tiny 16-year-old academy winger who is incredibly fast but gets pushed over easily.",
    category: "late-game",
    defaultFormation: "4-3-3"
  },
  {
    id: "scenario_2",
    title: "2) The Red Card Midfield Crisis",
    situation: "Tied 2-2 in the 70th minute. Our star midfielder just got a red card, and our defense is panicking.",
    bench: "A veteran, aggressive defensive midfielder who is 36 years old, and a highly energetic box-to-box midfielder.",
    category: "midfield-crisis",
    defaultFormation: "4-3-3"
  },
  {
    id: "scenario_3",
    title: "3) Defending the Cup Final Lead",
    situation: "Up 1-0 in the 91st minute. The opponent is playing long-balls, sending their center backs and goalkeeper forward for corners.",
    bench: "A hard-tackling defensive sweeper who speaks 5 languages and organizes the line, and a highly energetic speedster forward to contest breakaways.",
    category: "clutch-defense",
    defaultFormation: "4-4-2"
  }
];

interface PresetScenariosProps {
  onSelect: (scenario: PresetScenario) => void;
  selectedId?: string;
}

export default function PresetScenarios({ onSelect, selectedId }: PresetScenariosProps) {
  return (
    <div id="presets_container" className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3 mb-2">
        <h4 className="font-display font-black text-sm tracking-wide text-white uppercase flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-[#CCFF00]" />
          High-Stakes Match Scenarios
        </h4>
        <span className="font-mono text-[9px] bg-[#1A1A1A] border border-[#333333] text-[#CCFF00] px-2 py-0.5 rounded-none leading-none uppercase font-black">
          System Scenarios
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PRESET_SCENARIOS.map((scenario) => {
          const isSelected = selectedId === scenario.id;
          const isLateGame = scenario.category === "late-game";
          const isCrisis = scenario.category === "midfield-crisis";

          return (
            <div
              key={scenario.id}
              onClick={() => onSelect(scenario)}
              className={`cursor-pointer rounded-none p-4 transition-all duration-200 border relative group overflow-hidden ${
                isSelected
                  ? "bg-[#1A1A1A] border-[#CCFF00] shadow-[0_4px_20px_rgba(204,255,0,0.15)] scale-[1.01]"
                  : "bg-[#111111] border-[#222222] hover:border-[#444] hover:bg-[#151515]"
              }`}
            >
              {/* Category Badge Decorator */}
              <div className="flex items-center justify-between pointer-events-none mb-3">
                <span
                  className={`font-mono text-[8px] uppercase tracking-widest px-2 py-0.5 rounded-none font-black ${
                    isLateGame
                      ? "bg-[#FF4E00] text-black"
                      : isCrisis
                      ? "bg-amber-500 text-black"
                      : "bg-[#CCFF00] text-black"
                  }`}
                >
                  {scenario.category.replace("-", " ")}
                </span>
                <span className="font-mono text-[10px] text-[#666] flex items-center gap-1 font-bold">
                  <Clock className="w-3.5 h-3.5 text-[#666]" />
                  {isLateGame ? "88'" : isCrisis ? "70'" : "91'"}
                </span>
              </div>

              {/* Title */}
              <h5 className={`font-display font-black text-sm uppercase tracking-tight transition-colors ${
                isSelected ? "text-[#CCFF00]" : "text-white group-hover:text-[#CCFF00]"
              }`}>
                {scenario.title}
              </h5>

              {/* Situation Snip */}
              <p className="font-sans text-xs text-[#b0b0b0] mt-2 line-clamp-2 leading-relaxed">
                "{scenario.situation}"
              </p>

              {/* Bench Snip */}
              <div className="mt-3 pt-3 border-t border-[#222222] flex items-start gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#CCFF00] shrink-0 mt-0.5" />
                <p className="font-sans text-[11px] text-[#888] italic line-clamp-1 leading-normal">
                  Bench: {scenario.bench}
                </p>
              </div>

              {/* Selection Indicator Corner Bar */}
              {isSelected && (
                <div className="absolute top-0 right-0 h-1.5 w-6 bg-[#CCFF00]" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
