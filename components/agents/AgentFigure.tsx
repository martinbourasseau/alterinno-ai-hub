"use client";

import { motion, useReducedMotion } from "framer-motion";
import { memo } from "react";
import type { AgentId } from "@/lib/data";
import { agentById } from "@/lib/data";

export type FigureState = "idle" | "walking" | "working" | "interacting" | "completed";

const HAIR: Record<AgentId, { color: string; style: "short" | "bun" | "swoop" | "long" | "crop" | "wave" }> = {
  memo: { color: "#2B2D31", style: "short" },
  minutes: { color: "#4A3426", style: "bun" },
  organize: { color: "#2B2D31", style: "swoop" },
  formation: { color: "#6B4A33", style: "long" },
  strategy: { color: "#9A9EA3", style: "crop" },
  flow: { color: "#3A2A22", style: "wave" },
};

const SKIN = "#F3EDE7";
const SKIN_LINE = "#E4DAD0";
const TROUSERS = "#2B2D31";

function Hair({ id }: { id: AgentId }) {
  const { color, style } = HAIR[id];
  const cap = "M14.4 17 Q13.6 7 24 6.6 Q34.4 7 33.6 17 Q31.5 11.6 24 11.4 Q16.5 11.6 14.4 17Z";
  return (
    <g fill={color}>
      {style === "long" && <path d="M14.2 14 Q13 24 15.6 27.5 L17.4 27 Q16 21 16.6 14Z M33.8 14 Q35 24 32.4 27.5 L30.6 27 Q32 21 31.4 14Z" />}
      <path d={cap} />
      {style === "bun" && <circle cx="24" cy="6" r="3.2" />}
      {style === "swoop" && <path d="M15 14 Q19 8.4 30.5 10.2 Q25 10.8 20.5 15Z" />}
      {style === "wave" && <path d="M15.2 15.5 Q18 12 21.5 13.4 Q24.5 11.2 27.4 13 Q30.4 11.6 32.8 15 Q31 10 24 9.8 Q17 10 15.2 15.5Z" />}
      {style === "crop" && <rect x="15.5" y="9.6" width="17" height="1.4" rx="0.7" opacity="0.4" />}
    </g>
  );
}

function Accessory({ id, accent }: { id: AgentId; accent: string }) {
  switch (id) {
    case "memo":
      return (
        <g>
          <rect x="31" y="34" width="8" height="10" rx="1" fill="#fff" stroke="#D9DCDA" strokeWidth="0.6" />
          <path d="M32.6 37h4.8M32.6 39h4.8M32.6 41h3" stroke={accent} strokeWidth="0.8" strokeLinecap="round" />
        </g>
      );
    case "minutes":
      return (
        <g>
          <rect x="31" y="34.5" width="7.5" height="9.5" rx="1" fill="#fff" stroke="#D9DCDA" strokeWidth="0.6" />
          <rect x="31" y="34.5" width="7.5" height="2" rx="0.8" fill={accent} />
          <path d="M32.5 38.6h4.5M32.5 40.6h3.5" stroke="#B9BCBF" strokeWidth="0.7" strokeLinecap="round" />
        </g>
      );
    case "organize":
      return (
        <g>
          <rect x="30.6" y="34" width="8.6" height="10.5" rx="1.2" fill="#C9A227" />
          <rect x="31.6" y="35.4" width="6.6" height="8.4" rx="0.6" fill="#fff" />
          <path d="M32.6 37.6l0.9 0.9 1.6-1.8M32.6 40.6l0.9 0.9 1.6-1.8" stroke="#40BFC0" strokeWidth="0.7" fill="none" strokeLinecap="round" />
        </g>
      );
    case "formation":
      return (
        <g>
          <rect x="30.8" y="35" width="8.4" height="9" rx="1" fill={accent} />
          <rect x="31.8" y="35" width="1" height="9" fill="#fff" opacity="0.6" />
        </g>
      );
    case "strategy":
      return (
        <g>
          <rect x="30.6" y="34.4" width="9" height="10.4" rx="1.4" fill="#2B2D31" />
          <path d="M32.2 42.4l2-2.4 1.6 1.2 2.4-3.2" stroke="#FFD333" strokeWidth="0.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "flow":
      return (
        <g>
          <circle cx="35" cy="39" r="4.4" fill="#fff" stroke={accent} strokeWidth="1" />
          <path d="M35 36.8V39l1.6 1" stroke="#202124" strokeWidth="0.8" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}

interface Props {
  id: AgentId;
  state?: FigureState;
  size?: number;
  bust?: boolean;
  facing?: 1 | -1;
}

function AgentFigureBase({ id, state = "idle", size = 48, bust = false, facing = 1 }: Props) {
  const agent = agentById(id);
  const reduce = useReducedMotion();
  const walking = state === "walking" && !reduce;
  const working = state === "working" && !reduce;
  const talking = state === "interacting" && !reduce;
  const showAccessory = state === "idle" || state === "walking" || bust;
  const viewBox = bust ? "7 3 34 34" : "0 0 48 64";
  const height = bust ? size : (size * 64) / 48;

  const legSwing = walking ? { rotate: [18, -18, 18] } : { rotate: 0 };
  const legSwingB = walking ? { rotate: [-18, 18, -18] } : { rotate: 0 };
  const legT = walking ? { duration: 0.56, repeat: Infinity, ease: "easeInOut" as const } : { duration: 0.2 };

  let armL: { rotate: number | number[] } = { rotate: 6 };
  let armR: { rotate: number | number[] } = { rotate: -6 };
  let armT: object = { duration: 0.3 };
  if (walking) {
    armL = { rotate: [-16, 20, -16] };
    armR = { rotate: [20, -16, 20] };
    armT = { duration: 0.56, repeat: Infinity, ease: "easeInOut" };
  } else if (working) {
    armL = { rotate: [-38, -30, -38] };
    armR = { rotate: [38, 31, 38] };
    armT = { duration: 0.32, repeat: Infinity, ease: "easeInOut" };
  } else if (talking) {
    armL = { rotate: 6 };
    armR = { rotate: [-10, -48, -30, -10] };
    armT = { duration: 1.6, repeat: Infinity, ease: "easeInOut" };
  } else if (state === "completed") {
    armR = { rotate: -150 };
    armT = { type: "spring", stiffness: 260, damping: 14 };
  }

  const bodyAnim = reduce
    ? {}
    : walking
      ? { y: [0, -1.1, 0, -1.1, 0] }
      : state === "completed"
        ? { y: [0, -3, 0] }
        : { y: [0, -0.55, 0] };
  const bodyT = walking
    ? { duration: 0.56, repeat: Infinity, ease: "easeInOut" as const }
    : state === "completed"
      ? { duration: 0.5, ease: "easeOut" as const }
      : { duration: 3.2, repeat: Infinity, ease: "easeInOut" as const };

  const headTilt = working ? { rotate: [0, -3, 0, 2, 0] } : talking ? { rotate: [0, 4, 0, -2, 0] } : { rotate: 0 };

  return (
    <svg width={size} height={height} viewBox={viewBox} aria-hidden style={{ overflow: "visible", display: "block" }}>
      {!bust && <ellipse cx="24" cy="60.5" rx="11" ry="2.6" fill="#202124" opacity="0.1" />}
      <g transform={facing === -1 ? "translate(48 0) scale(-1 1)" : undefined}>
        {/* legs */}
        {!bust && (
          <g>
            <motion.rect x="18.6" y="44" width="4.6" height="15.5" rx="2.3" fill={TROUSERS} style={{ originX: "50%", originY: "0%", transformBox: "fill-box" }} animate={legSwing} transition={legT} />
            <motion.rect x="24.8" y="44" width="4.6" height="15.5" rx="2.3" fill={TROUSERS} style={{ originX: "50%", originY: "0%", transformBox: "fill-box" }} animate={legSwingB} transition={legT} />
          </g>
        )}
        <motion.g animate={bodyAnim} transition={bodyT}>
          {/* back arm */}
          <motion.g style={{ originX: "50%", originY: "8%", transformBox: "fill-box" }} animate={armL} transition={armT}>
            <rect x="12.4" y="28" width="4.4" height="14" rx="2.2" fill={agent.accent} />
            <rect x="12.4" y="28" width="4.4" height="14" rx="2.2" fill="#000" opacity="0.12" />
            <circle cx="14.6" cy="42" r="2.1" fill={SKIN} stroke={SKIN_LINE} strokeWidth="0.5" />
          </motion.g>
          {/* torso */}
          <path d="M15 31.5 Q15 26 20.5 26 H27.5 Q33 26 33 31.5 V44.5 Q33 47 30.5 47 H17.5 Q15 47 15 44.5 Z" fill={agent.accent} />
          {agent.id === "strategy" && <path d="M15 31.5 Q15 26 20.5 26 H27.5 Q33 26 33 31.5 V44.5 Q33 47 30.5 47 H17.5 Q15 47 15 44.5 Z" fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="0.6" />}
          <path d="M21 26.2 L24 30.4 L27 26.2" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          <rect x="15" y="40.5" width="18" height="1.6" fill="#000" opacity="0.08" />
          {/* head */}
          <motion.g style={{ originX: "50%", originY: "90%", transformBox: "fill-box" }} animate={headTilt} transition={{ duration: 2.4, repeat: working || talking ? Infinity : 0 }}>
            <rect x="21.6" y="23" width="4.8" height="4" rx="1.5" fill={SKIN} />
            <circle cx="24" cy="16.6" r="9.4" fill={SKIN} stroke={SKIN_LINE} strokeWidth="0.6" />
            <Hair id={agent.id} />
            <motion.g style={{ originY: "50%", transformBox: "fill-box" }} animate={reduce ? {} : { scaleY: [1, 1, 0.1, 1, 1] }} transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1], delay: (agent.name.length % 4) * 0.7 }}>
              <ellipse cx="20.8" cy="18" rx="1.05" ry="1.3" fill="#202124" />
              <ellipse cx="27.2" cy="18" rx="1.05" ry="1.3" fill="#202124" />
            </motion.g>
            {agent.id === "strategy" && (
              <g stroke="#202124" strokeWidth="0.6" fill="none">
                <circle cx="20.8" cy="18" r="2.4" />
                <circle cx="27.2" cy="18" r="2.4" />
                <path d="M23.2 18h1.6" />
              </g>
            )}
            <path d="M22.4 21.4 Q24 22.6 25.6 21.4" stroke="#C9B9AA" strokeWidth="0.7" fill="none" strokeLinecap="round" />
            {/* earpiece: discreet AI marker */}
            <circle cx="14.7" cy="18" r="1.9" fill={agent.id === "strategy" ? "#FFD333" : agent.accent} stroke="#fff" strokeWidth="0.7" />
          </motion.g>
          {/* front arm */}
          <motion.g style={{ originX: "50%", originY: "8%", transformBox: "fill-box" }} animate={armR} transition={armT}>
            <rect x="31.2" y="28" width="4.4" height="14" rx="2.2" fill={agent.accent} />
            <circle cx="33.4" cy="42" r="2.1" fill={SKIN} stroke={SKIN_LINE} strokeWidth="0.5" />
          </motion.g>
          {showAccessory && !bust && <Accessory id={agent.id} accent={agent.accent} />}
        </motion.g>
      </g>
    </svg>
  );
}

export const AgentFigure = memo(AgentFigureBase);

export function AgentAvatar({ id, size = 44, ring = false }: { id: AgentId; size?: number; ring?: boolean }) {
  const a = agentById(id);
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size, backgroundColor: a.soft, boxShadow: ring ? `0 0 0 2px #fff, 0 0 0 3.5px ${a.accent}` : undefined }}
    >
      <div className="absolute inset-x-0 bottom-[-6%] flex justify-center">
        <AgentFigure id={id} bust size={size * 0.92} />
      </div>
    </div>
  );
}
