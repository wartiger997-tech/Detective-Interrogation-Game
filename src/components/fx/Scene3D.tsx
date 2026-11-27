"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

/**
 * Lightweight 3D scene: perspective grid, volumetric orbs, dust, and a brass
 * bell built from SVG gradients. No WebGL, no client bundle bloat — but it
 * reads as a physical space.
 */
export function Scene3D({ dim = false }: { dim?: boolean }) {
  const dust = useMemo(() => {
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: 28 }, () => ({
      left: rand() * 100,
      top: rand() * 100,
      size: 1 + rand() * 2.5,
      delay: rand() * 6,
      duration: 6 + rand() * 8,
      opacity: 0.15 + rand() * 0.4,
    }));
  }, []);

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${dim ? "opacity-40" : "opacity-100"}`}
    >
      {/* volumetric colour */}
      <motion.div
        className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-amber/10 blur-[120px]"
        animate={{ x: [0, 60, 0], y: [0, 30, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-32 top-1/4 h-[28rem] w-[28rem] rounded-full bg-teal/[0.07] blur-[110px]"
        animate={{ x: [0, -50, 0], y: [0, 50, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* perspective floor grid */}
      <motion.div
        className="absolute left-1/2 top-[58%] h-[720px] w-[1600px] -translate-x-1/2 opacity-[0.16]"
        style={{
          transform: "perspective(620px) rotateX(63deg)",
          transformOrigin: "center top",
          backgroundImage:
            "linear-gradient(rgba(217,164,65,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(217,164,65,.35) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse at 50% 30%, black 0%, transparent 68%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 50% 30%, black 0%, transparent 68%)",
        }}
        animate={{ backgroundPositionX: ["0px", "72px"] }}
        transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
      />

      {/* dust */}
      {dust.map((d, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-amber-soft"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            opacity: d.opacity,
          }}
          animate={{ y: [0, -26, 0], opacity: [d.opacity, d.opacity * 0.25, d.opacity] }}
          transition={{
            duration: d.duration,
            delay: d.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* 3D brass bell */}
      <motion.div
        className="absolute right-[6%] top-[16%] hidden w-56 lg:block"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: [0, 360], y: [0, -14, 0] }}
        transition={{
          rotateY: { duration: 46, repeat: Infinity, ease: "linear" },
          y: { duration: 7, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        <Bell />
      </motion.div>

      {/* vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#0a0b0d_92%)]" />
    </div>
  );
}

function Bell() {
  return (
    <svg viewBox="0 0 220 240" className="w-full drop-shadow-[0_30px_60px_rgba(217,164,65,0.18)]">
      <defs>
        <linearGradient id="brassBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6d98a" />
          <stop offset="35%" stopColor="#d9a441" />
          <stop offset="70%" stopColor="#8a5a1e" />
          <stop offset="100%" stopColor="#3f2a0d" />
        </linearGradient>
        <linearGradient id="brassRim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0c674" />
          <stop offset="100%" stopColor="#6b4415" />
        </linearGradient>
        <radialGradient id="brassGlow" cx="35%" cy="25%" r="70%">
          <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fff3c4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="translate(110 120)">
        <path
          d="M-58 42 C-58 -22 -34 -66 0 -66 C34 -66 58 -22 58 42 Z"
          fill="url(#brassBody)"
          stroke="#2a1a06"
          strokeWidth="1.5"
        />
        <path
          d="M-58 42 C-58 -22 -34 -66 0 -66 C34 -66 58 -22 58 42 Z"
          fill="url(#brassGlow)"
        />
        <rect x="-68" y="40" width="136" height="16" rx="8" fill="url(#brassRim)" stroke="#2a1a06" strokeWidth="1.5" />
        <circle cx="0" cy="66" r="10" fill="#2a1a06" opacity="0.85" />
        <path d="M0 -66 L0 -84" stroke="#8a5a1e" strokeWidth="7" strokeLinecap="round" />
        <circle cx="0" cy="-92" r="9" fill="none" stroke="#d9a441" strokeWidth="5" />
        <path d="M-30 20 C-22 -18 -10 -40 0 -46" stroke="#fff3c4" strokeOpacity="0.35" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}