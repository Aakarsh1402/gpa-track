import React, { useState, useEffect, useMemo, useCallback } from 'react'

/* ------------------------------------------------------------------ */
/*  CGPA Control — standalone. Saves to this browser via localStorage. */
/* ------------------------------------------------------------------ */

const GP = { A: 10, "A-": 9, B: 8, "B-": 7, C: 6, "C-": 5, D: 4, F: 0 };
const GRADE_ORDER = ["A", "A-", "B", "B-", "C", "C-", "D", "F", "P", "NT"];
const counts = (g) => Object.prototype.hasOwnProperty.call(GP, g);
const STORAGE_KEY = "cgpa-planner-v2";
const LEGACY_STORAGE_KEY = "cgpa-planner-v1";
const DEFAULT_TARGET = 8.5;

const C = {
  bg: "#0E1117", panel: "#161B25", panel2: "#1C2330", panelHi: "#212B3B",
  border: "#293345", borderHi: "#3A465A",
  hi: "#E8ECF3", mid: "#98A4B6", dim: "#5E6A7D",
  gold: "#F0C75E", goldSoft: "#5b4d24",
  emerald: "#46C28E", warn: "#E8895E", blue: "#6E8BC0",
};

const gradeTint = (g) => {
  if (g === "A" || g === "A-") return C.emerald;
  if (g === "B" || g === "B-") return C.blue;
  if (g === "C" || g === "C-") return C.gold;
  if (g === "D" || g === "F") return C.warn;
  return C.dim;
};

let _id = 0;
const uid = () => `r${_id++}`;
const mk = (name, credits, grade) => ({ id: uid(), name, credits, grade });

/* inline icon set (replaces lucide for the standalone file) */
function Icon({ name, size = 14, color = "currentColor", style }) {
  const p = {
    check: <path d="M20 6 9 17l-5-5" />,
    plus: <path d="M5 12h14M12 5v14" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    target: <g><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.6" /></g>,
    lock: <g><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></g>,
    rotate: <g><path d="M3 12a9 9 0 1 0 3-7.7L3 8" /><path d="M3 4v4h4" /></g>,
    wand: <g><path d="M15 4V2M15 10V8M11 6H9M21 6h-2" /><path d="m12 9 7 7-9 9-7-7 9-9z" transform="scale(.8) translate(2 -1)" /></g>,
    trash: <g><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></g>,
    cap: <g><path d="M22 10 12 5 2 10l10 5 10-5z" /><path d="M6 12v5c0 1 2.7 3 6 3s6-2 6-3v-5" /></g>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      {p[name]}
    </svg>
  );
}

/* ----------------------------- default curriculum ----------------------------- */
function buildDefault() {
  _id = 0;
  return [
    { id: "s1", year: "Year 1", term: "Monsoon 2024", status: "completed", courses: [
      mk("Discrete Structures", 4, "A-"), mk("Computer Programming", 5, "B"),
      mk("Digital Systems & Microcontrollers", 5, "B-"), mk("Real Analysis", 4, "A-"),
      mk("Arts-1", 2, "P"), mk("Value Education-1", 2, "P"), mk("Sports-1", 1, "P") ] },
    { id: "s2", year: "Year 1", term: "Spring 2025", status: "completed", courses: [
      mk("Linear Algebra", 4, "B"), mk("Introduction to IoT", 3, "A-"),
      mk("Data Structures and Algorithms", 5, "A-"), mk("Introduction to Software Systems", 2, "B"),
      mk("Computer Systems Organization", 4, "B-"), mk("Arts-2", 2, "P"), mk("Sports-2", 1, "P") ] },
    { id: "s3", year: "Year 2", term: "Monsoon 2025", status: "completed", courses: [
      mk("Probability and Statistics", 4, "B"), mk("Algorithm Analysis & Design", 4, "A-"),
      mk("Data and Applications", 2, "B"), mk("Automata Theory", 2, "A-"),
      mk("Operating Systems and Networks", 4, "B-"), mk("Embedded Systems Workshop", 3, "B"),
      mk("Science I", 4, "A-"), mk("Sports-3", 1, "P") ] },
    { id: "s4", year: "Year 2", term: "Spring 2026", status: "completed", courses: [
      mk("Machine, Data and Learning", 4, "A-"), mk("Intro to Human Sciences", 4, "B"),
      mk("Design & Analysis of Software Systems", 4, "A-"), mk("Science 2", 4, "B"),
      mk("Intro to Brain and Cognition", 2, "B-"), mk("Software Programming for Performance", 2, "B"),
      mk("Intro to Information Security", 2, "A-"), mk("Value Education II", 2, "P"), mk("Sports 4", 1, "P") ] },
    { id: "s5", year: "Year 3", term: "Monsoon 2026", status: "target", courses: [
      mk("Bouquet Course – 1", 4, "NT"), mk("Science Elective – 1", 4, "NT"), mk("HS Elective-1", 4, "NT"),
      mk("Open Elective-1", 4, "NT"), mk("Stream Elective-1", 4, "NT"), mk("Honours-1", 2, "A-") ] },
    { id: "s6", year: "Year 3", term: "Spring 2027", status: "target", courses: [
      mk("Stream Elective-2", 4, "NT"), mk("Bouquet Course – 2", 4, "NT"), mk("Bouquet Course – 3", 4, "NT"),
      mk("HS Elective-2", 4, "NT"), mk("Open Elective-2", 4, "NT"), mk("Honours-2", 2, "A-") ] },
    { id: "s7", year: "Year 4", term: "Monsoon 2027", status: "future", courses: [
      mk("Stream Elective-3", 4, "NT"), mk("Open Elective-3", 4, "NT"), mk("Bouquet Course – 4", 4, "NT"),
      mk("Open Elective-4", 4, "NT"), mk("Ethics-1", 2, "NT"), mk("Honours-3", 2, "NT") ] },
    { id: "s8", year: "Year 4", term: "Spring 2028", status: "future", courses: [
      mk("Bouquet Course – 5", 4, "NT"), mk("HS Elective-3", 4, "NT"), mk("Open Elective-5", 4, "NT"),
      mk("Science Elective – 2", 4, "NT"), mk("Ethics-2", 2, "NT"), mk("Honours-4", 2, "NT") ] },
    { id: "s9", year: "Year 5", term: "Monsoon 2028", status: "future", courses: [
      mk("Thesis", 12, "NT"), mk("Institute Seminar", 1, "P") ] },
    { id: "s10", year: "Year 5", term: "Spring 2029", status: "future", courses: [
      mk("Thesis", 12, "NT"), mk("Institute Seminar", 1, "P") ] },
  ];
}

function semStats(sem) {
  let cr = 0, gp = 0;
  for (const c of sem.courses) if (counts(c.grade) && c.credits > 0) { cr += c.credits; gp += c.credits * GP[c.grade]; }
  return { cr, gp, sgpa: cr > 0 ? gp / cr : null };
}

function StatusChip({ status }) {
  const map = {
    completed: { label: "Completed", bg: "#1b2230", fg: C.mid, icon: "lock" },
    target: { label: "Target window", bg: C.goldSoft, fg: C.gold, icon: "target" },
    future: { label: "Planned", bg: "#1b2230", fg: C.dim, icon: null },
  };
  const m = map[status];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600,
      letterSpacing: ".02em", padding: "3px 9px", borderRadius: 999, background: m.bg, color: m.fg }}>
      {m.icon && <Icon name={m.icon} size={11} />}{m.label}
    </span>
  );
}

function GradeSelect({ value, onChange }) {
  const tint = gradeTint(value);
  return (
    <div style={{ position: "relative" }}>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Grade"
        style={{ appearance: "none", WebkitAppearance: "none", background: C.panel2, color: tint,
          border: `1px solid ${C.border}`, borderRadius: 8, padding: "7px 26px 7px 11px", fontSize: 14,
          fontWeight: 700, fontFamily: "ui-monospace, Menlo, monospace", cursor: "pointer", outline: "none", minWidth: 64 }}>
        {GRADE_ORDER.map((g) => (
          <option key={g} value={g} style={{ color: "#fff", background: "#1C2330" }}>
            {g === "P" ? "P · pass" : g === "NT" ? "— not taken" : g}
          </option>
        ))}
      </select>
      <Icon name="chevron" size={13} color={C.dim} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
    </div>
  );
}

function SemesterCard({ sem, open, onToggle, onCourse, onAdd, onRemove }) {
  const { cr, sgpa } = semStats(sem);
  const target = sem.status === "target";
  return (
    <div style={{ border: `1px solid ${target ? C.goldSoft : C.border}`, borderRadius: 14, overflow: "hidden",
      marginBottom: 12, background: C.panel, boxShadow: target ? `0 0 0 1px ${C.goldSoft}` : "none" }}>
      <button onClick={onToggle} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12,
        padding: "13px 15px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}>
        <Icon name="chevron" size={16} color={C.dim} style={{ transform: open ? "rotate(0)" : "rotate(-90deg)", transition: "transform .18s", flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, color: C.dim, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase" }}>{sem.year}</div>
          <div style={{ fontSize: 15, color: C.hi, fontWeight: 650 }}>{sem.term}</div>
        </div>
        <StatusChip status={sem.status} />
        <div style={{ textAlign: "right", minWidth: 70 }}>
          <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 18, fontWeight: 700,
            color: sgpa == null ? C.dim : sgpa >= 8.5 ? C.emerald : C.hi }}>
            {sgpa == null ? "—" : sgpa.toFixed(2)}
          </div>
          <div style={{ fontSize: 10, color: C.dim, letterSpacing: ".04em" }}>SGPA · {cr} cr</div>
        </div>
      </button>
      {open && (
        <div style={{ padding: "4px 13px 13px" }}>
          {sem.courses.map((c) => {
            const ct = counts(c.grade);
            return (
              <div key={c.id} className="cgrow" style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 4px", borderTop: `1px solid ${C.panel2}` }}>
                <input value={c.name} onChange={(e) => onCourse(sem.id, c.id, { name: e.target.value })} aria-label="Course name"
                  className="cgname" style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", color: C.hi, fontSize: 14, outline: "none", padding: "4px 2px" }} />
                <div className="cgcred" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <input type="number" min={0} max={20} value={c.credits}
                    onChange={(e) => onCourse(sem.id, c.id, { credits: Math.max(0, Math.min(20, Number(e.target.value) || 0)) })} aria-label="Credits"
                    style={{ width: 42, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 7, color: C.mid,
                      fontSize: 13, textAlign: "center", padding: "6px 4px", outline: "none", fontFamily: "ui-monospace, monospace" }} />
                  <span style={{ fontSize: 11, color: C.dim }}>cr</span>
                </div>
                <GradeSelect value={c.grade} onChange={(g) => onCourse(sem.id, c.id, { grade: g })} />
                <div style={{ width: 38, textAlign: "right", fontFamily: "ui-monospace, monospace", fontSize: 13, fontWeight: 600, color: ct ? gradeTint(c.grade) : C.dim }}>
                  {ct ? c.credits * GP[c.grade] : "·"}
                </div>
                <button onClick={() => onRemove(sem.id, c.id)} aria-label="Remove course" className="cgdel"
                  style={{ background: "transparent", border: "none", color: C.dim, cursor: "pointer", padding: 4, display: "flex" }}>
                  <Icon name="trash" size={14} />
                </button>
              </div>
            );
          })}
          <button onClick={() => onAdd(sem.id)} style={{ marginTop: 10, display: "inline-flex", alignItems: "center", gap: 6,
            background: "transparent", border: `1px dashed ${C.border}`, color: C.mid, borderRadius: 8, padding: "6px 12px", fontSize: 12.5, cursor: "pointer", fontWeight: 600 }}>
            <Icon name="plus" size={13} /> Add course
          </button>
        </div>
      )}
    </div>
  );
}

function CutoffRuler({ value, target = 8.5 }) {
  const MIN = Math.min(6.8, target - 1.2), MAX = Math.max(9.6, target + 1.2);
  const pos = Math.max(0, Math.min(100, ((value - MIN) / (MAX - MIN)) * 100));
  const ticks = Array.from(new Set([7, 7.5, 8, 8.5, 9, 9.5, Number(target.toFixed(2))])).filter((t) => t >= MIN && t <= MAX).sort((a, b) => a - b);
  const met = value >= target;
  const nc = met ? C.emerald : C.gold;
  return (
    <div style={{ marginTop: 18 }}>
      <div style={{ position: "relative", height: 46 }}>
        <div style={{ position: "absolute", top: 26, left: 0, right: 0, height: 6, borderRadius: 6, background: "linear-gradient(90deg,#2a3142,#323c50)" }} />
        <div style={{ position: "absolute", top: 26, height: 6, borderRadius: 6, left: `${((target - MIN) / (MAX - MIN)) * 100}%`, right: 0,
          background: met ? "rgba(70,194,142,.35)" : "rgba(240,199,94,.18)" }} />
        {ticks.map((t) => {
          const left = ((t - MIN) / (MAX - MIN)) * 100;
          const key = Math.abs(t - target) < 1e-9;
          return (
            <div key={t} style={{ position: "absolute", left: `${left}%`, top: 0, transform: "translateX(-50%)", textAlign: "center" }}>
              <div style={{ fontSize: key ? 12 : 10.5, fontWeight: key ? 800 : 600, color: key ? C.gold : C.dim, fontFamily: "ui-monospace, monospace" }}>{t.toFixed(1)}</div>
              <div style={{ width: key ? 2.5 : 1.5, height: key ? 16 : 11, margin: "4px auto 0", background: key ? C.gold : C.borderHi, borderRadius: 2 }} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: `${pos}%`, top: 18, transform: "translateX(-50%)", transition: "left .35s cubic-bezier(.2,.8,.2,1)" }}>
          <div style={{ width: 14, height: 14, borderRadius: "50%", background: nc, border: `3px solid ${C.bg}`, boxShadow: `0 0 0 2px ${nc}, 0 0 14px ${nc}` }} />
        </div>
      </div>
      <div style={{ fontSize: 11.5, color: C.dim, marginTop: 6, textAlign: "center", letterSpacing: ".02em" }}>
        Common drive cutoffs · the gold line at <span style={{ color: C.gold, fontWeight: 700 }}>{target.toFixed(2)}</span> is your ceiling
      </div>
    </div>
  );
}

function WhatIf({ sems, defaultTarget = 8.5 }) {
  const [target, setTarget] = useState(defaultTarget);
  const [horizon, setHorizon] = useState("y3");
  const m = useMemo(() => {
    let lc = 0, lg = 0, rc = 0, rn = 0;
    sems.forEach((s, i) => {
      if (horizon === "y3" && i >= 6) return;
      for (const c of s.courses) {
        if (counts(c.grade) && c.credits > 0) { lc += c.credits; lg += c.credits * GP[c.grade]; }
        else if (c.grade === "NT" && c.credits > 0) { rc += c.credits; rn += 1; }
      }
    });
    const total = lc + rc;
    return { lc, lg, rc, rn, total, reqAvg: rc > 0 ? (target * total - lg) / rc : null,
      allA: total ? (lg + rc * 10) / total : 0, allAm: total ? (lg + rc * 9) / total : 0, lockedCgpa: lc ? lg / lc : 0 };
  }, [sems, target, horizon]);

  const LAB = { 10: "A", 9: "A-", 8: "B", 7: "B-", 6: "C", 5: "C-", 4: "D" };
  let head, body, tone;
  if (m.rc === 0) {
    const met = m.lockedCgpa >= target; tone = met ? "ok" : "bad"; head = met ? "Already there" : "Out of reach";
    body = met ? `Every course in this window is graded — locked at ${m.lockedCgpa.toFixed(2)}, clearing ${target.toFixed(2)}.`
      : `Every course is graded — locked at ${m.lockedCgpa.toFixed(2)}, ${(target - m.lockedCgpa).toFixed(2)} short of ${target.toFixed(2)}.`;
  } else if (m.reqAvg > 10.0001) {
    tone = "bad"; head = "Out of reach"; body = `Even straight A's across the ${m.rc} open credits tops out at ${m.allA.toFixed(2)}.`;
  } else if (m.reqAvg <= 0) {
    tone = "ok"; head = "Secured"; body = `Locked in — even all F's holds ${(m.lg / m.total).toFixed(2)}, above ${target.toFixed(2)}.`;
  } else {
    tone = "need";
    const uni = [10, 9, 8, 7, 6, 5, 4].filter((g) => g >= m.reqAvg - 1e-9).slice(-1)[0];
    head = `Need ${m.reqAvg.toFixed(2)} avg`;
    body = `across the ${m.rc} open credits (${m.rn} courses)${uni ? ` — every one an ${LAB[uni]} or better clears it.` : "."}`;
  }
  const tc = { ok: C.emerald, bad: C.warn, need: C.gold }[tone];

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px 18px", marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: C.hi }}>What-if</span>
        <span style={{ fontSize: 12, color: C.dim }}>set a target — see what the open courses must average</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 4, background: C.panel2, borderRadius: 8, padding: 3 }}>
          {[["y3", "End of Year 3"], ["all", "Full degree"]].map(([k, l]) => (
            <button key={k} onClick={() => setHorizon(k)} style={{ border: "none", cursor: "pointer", fontSize: 11.5, fontWeight: 600,
              padding: "5px 10px", borderRadius: 6, background: horizon === k ? C.panelHi : "transparent", color: horizon === k ? C.hi : C.dim }}>{l}</button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 180 }}>
          <input type="range" min={7} max={9.6} step={0.05} value={target} onChange={(e) => setTarget(Number(e.target.value))}
            style={{ width: "100%", accentColor: C.gold }} aria-label="Target CGPA" />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: C.dim, fontFamily: "ui-monospace, monospace", marginTop: 2 }}>
            <span>7.0</span><span>8.5</span><span>9.6</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontSize: 11, color: C.dim }}>target</span>
          <input type="number" min={0} max={10} step={0.05} value={target}
            onChange={(e) => setTarget(Math.max(0, Math.min(10, Number(e.target.value) || 0)))}
            style={{ width: 64, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, color: C.gold,
              fontFamily: "ui-monospace, monospace", fontWeight: 700, fontSize: 16, textAlign: "center", padding: "5px 4px", outline: "none" }} />
        </div>
      </div>
      <div style={{ marginTop: 14, padding: "12px 14px", background: C.panel2, borderRadius: 10, borderLeft: `3px solid ${tc}` }}>
        <div style={{ fontSize: 15, fontWeight: 750, color: tc, fontFamily: head.startsWith("Need") ? "ui-monospace, monospace" : "inherit" }}>{head}</div>
        <div style={{ fontSize: 12.5, color: C.mid, marginTop: 3, lineHeight: 1.5 }}>{body}</div>
        {m.rc > 0 && (
          <div style={{ fontSize: 11.5, color: C.dim, marginTop: 8, fontFamily: "ui-monospace, monospace" }}>
            All A- → <span style={{ color: C.hi }}>{m.allAm.toFixed(2)}</span>{"    ·    "}All A → <span style={{ color: C.hi }}>{m.allA.toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function TrendChart({ sems, target = 8.5 }) {
  const points = useMemo(() => sems.map((s) => ({ ...semStats(s), term: s.term, year: s.year })).filter((p) => p.sgpa != null), [sems]);
  const [hover, setHover] = useState(null);
  if (points.length < 2) return null;

  const W = 700, H = 180, PAD_L = 32, PAD_R = 14, PAD_T = 16, PAD_B = 24;
  const vals = points.map((p) => p.sgpa);
  const yMin = Math.floor((Math.min(...vals, target) - 0.5) * 2) / 2;
  const yMax = Math.ceil((Math.max(...vals, target) + 0.5) * 2) / 2;
  const xOf = (i) => PAD_L + (points.length === 1 ? 0 : (i / (points.length - 1)) * (W - PAD_L - PAD_R));
  const yOf = (v) => PAD_T + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD_T - PAD_B);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${xOf(i).toFixed(1)} ${yOf(p.sgpa).toFixed(1)}`).join(" ");
  const yTicks = Array.from({ length: 5 }, (_, k) => yMin + (k * (yMax - yMin)) / 4);
  const shortTerm = (t) => { const [season, yr] = t.split(" "); return `${season.slice(0, 3)} '${(yr || "").slice(2)}`; };

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px 18px", marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: C.hi }}>SGPA trend</span>
        <span style={{ fontSize: 12, color: C.dim }}>across graded semesters · dot color shows target status</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ display: "block", overflow: "visible" }} role="img" aria-label="Line chart of SGPA per semester">
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={PAD_L} x2={W - PAD_R} y1={yOf(t)} y2={yOf(t)} stroke={C.panel2} strokeWidth={1} />
            <text x={PAD_L - 6} y={yOf(t)} textAnchor="end" dominantBaseline="middle" fontSize={9.5} fontFamily="ui-monospace, monospace" fill={C.dim}>{t.toFixed(1)}</text>
          </g>
        ))}
        {target >= yMin && target <= yMax && (
          <g>
            <line x1={PAD_L} x2={W - PAD_R} y1={yOf(target)} y2={yOf(target)} stroke={C.gold} strokeWidth={1.5} strokeDasharray="4 4" opacity={0.75} />
            <text x={W - PAD_R} y={yOf(target) - 5} textAnchor="end" fontSize={10} fontWeight={700} fill={C.gold}>target {target.toFixed(2)}</text>
          </g>
        )}
        <path d={path} fill="none" stroke={C.blue} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => {
          const met = p.sgpa >= target;
          const isHover = hover === i;
          return (
            <g key={p.term + i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover((h) => h === i ? null : h)} style={{ cursor: "pointer" }}>
              <circle cx={xOf(i)} cy={yOf(p.sgpa)} r={13} fill="transparent" />
              <circle cx={xOf(i)} cy={yOf(p.sgpa)} r={isHover ? 6 : 4.5} fill={met ? C.emerald : C.gold} stroke={C.bg} strokeWidth={2} />
              <text x={xOf(i)} y={H - PAD_B + 15} textAnchor="middle" fontSize={9.5} fill={C.dim}>{shortTerm(p.term)}</text>
            </g>
          );
        })}
      </svg>
      <div style={{ minHeight: 30, marginTop: 4 }}>
        {hover != null && (() => {
          const p = points[hover];
          return (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 10px" }}>
              <span style={{ color: C.hi, fontWeight: 700 }}>{p.term}</span>
              <span style={{ color: C.dim }}>SGPA</span>
              <span style={{ color: p.sgpa >= target ? C.emerald : C.gold, fontFamily: "ui-monospace, monospace", fontWeight: 700 }}>{p.sgpa.toFixed(2)}</span>
              <span style={{ color: C.dim }}>· {p.cr} cr</span>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

function GradeDistribution({ sems }) {
  const { buckets, totalCr } = useMemo(() => {
    const b = {}; let tot = 0;
    for (const s of sems) for (const c of s.courses) {
      if (!counts(c.grade) || c.credits <= 0) continue;
      if (!b[c.grade]) b[c.grade] = { credits: 0, count: 0 };
      b[c.grade].credits += c.credits; b[c.grade].count += 1; tot += c.credits;
    }
    return { buckets: b, totalCr: tot };
  }, [sems]);

  const order = Object.keys(GP).sort((a, b) => GP[b] - GP[a]);
  const maxCr = Math.max(1, ...order.map((g) => buckets[g]?.credits || 0));
  if (totalCr === 0) return null;

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px 18px", marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: C.hi }}>Grade distribution</span>
        <span style={{ fontSize: 12, color: C.dim }}>credits earned per grade · {totalCr} graded credits total</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
        {order.map((g) => {
          const b = buckets[g];
          const cr = b?.credits || 0;
          const h = Math.max(cr ? 4 : 2, Math.round((cr / maxCr) * 96));
          return (
            <div key={g} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{ fontSize: 11, fontFamily: "ui-monospace, monospace", color: cr ? C.hi : C.dim, fontWeight: 700 }}>{cr || "·"}</div>
              <div style={{ width: "100%", maxWidth: 34, height: h, borderRadius: "4px 4px 2px 2px", background: cr ? gradeTint(g) : C.panel2, transition: "height .25s" }} />
              <div style={{ fontSize: 11.5, color: C.mid, fontWeight: 650, fontFamily: "ui-monospace, monospace" }}>{g}</div>
              <div style={{ fontSize: 9.5, color: C.dim }}>{b?.count || 0} crs</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function btn(bg, fg, solid) {
  return { display: "inline-flex", alignItems: "center", gap: 7, padding: "9px 14px", borderRadius: 9,
    fontSize: 13, fontWeight: 650, cursor: "pointer", background: bg, color: fg, border: solid ? "none" : `1px solid ${C.border}` };
}

function loadInitialState() {
  const reseed = (list) => {
    _id = list.flatMap((s) => s.courses).reduce((mx, c) => Math.max(mx, Number(String(c.id).replace("r", "")) || 0), 0) + 1;
    return list;
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && Array.isArray(p.sems) && p.sems.length) {
        return { sems: reseed(p.sems), targetCutoff: typeof p.targetCutoff === "number" ? p.targetCutoff : DEFAULT_TARGET };
      }
    }
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const p = JSON.parse(legacy);
      if (Array.isArray(p) && p.length) return { sems: reseed(p), targetCutoff: DEFAULT_TARGET };
    }
  } catch (e) {}
  return { sems: buildDefault(), targetCutoff: DEFAULT_TARGET };
}

function App() {
  const [{ sems, targetCutoff }, setState] = useState(loadInitialState);
  const setSems = useCallback((updater) => setState((prev) => ({ ...prev, sems: typeof updater === "function" ? updater(prev.sems) : updater })), []);
  const setTargetCutoff = useCallback((updater) => setState((prev) => ({ ...prev, targetCutoff: typeof updater === "function" ? updater(prev.targetCutoff) : updater })), []);
  const [openIds, setOpenIds] = useState(() => new Set(["s5", "s6"]));
  const [importErr, setImportErr] = useState("");
  const fileInputRef = React.useRef(null);

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ sems, targetCutoff })); } catch (e) {} }, [sems, targetCutoff]);

  const toggle = (id) => setOpenIds((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const editCourse = useCallback((sid, cid, patch) => setSems((prev) => prev.map((s) => s.id !== sid ? s : { ...s, courses: s.courses.map((c) => c.id === cid ? { ...c, ...patch } : c) })), [setSems]);
  const addCourse = useCallback((sid) => setSems((prev) => prev.map((s) => s.id !== sid ? s : { ...s, courses: [...s.courses, mk("New course", 4, "NT")] })), [setSems]);
  const removeCourse = useCallback((sid, cid) => setSems((prev) => prev.map((s) => s.id !== sid ? s : { ...s, courses: s.courses.filter((c) => c.id !== cid) })), [setSems]);

  const { completedCGPA, projectedCGPA, totalCr, totalGP } = useMemo(() => {
    let cCr = 0, cGp = 0, pCr = 0, pGp = 0;
    for (const s of sems) {
      const st = semStats(s); pCr += st.cr; pGp += st.gp;
      if (s.status === "completed") { cCr += st.cr; cGp += st.gp; }
    }
    return { completedCGPA: cCr ? cGp / cCr : 0, projectedCGPA: pCr ? pGp / pCr : 0, totalCr: pCr, totalGP: pGp };
  }, [sems]);

  const met = projectedCGPA >= targetCutoff;
  const delta = projectedCGPA - targetCutoff;

  const applyPlan = () => {
    const plan = {
      s5: { "Bouquet Course – 1": "A", "Science Elective – 1": "A", "HS Elective-1": "A", "Open Elective-1": "A-", "Stream Elective-1": "A-", "Honours-1": "A-" },
      s6: { "Stream Elective-2": "A", "Bouquet Course – 2": "A", "Bouquet Course – 3": "A", "HS Elective-2": "A-", "Open Elective-2": "A-", "Honours-2": "A-" },
    };
    setSems((prev) => prev.map((s) => plan[s.id] ? { ...s, courses: s.courses.map((c) => plan[s.id][c.name] ? { ...c, grade: plan[s.id][c.name] } : c) } : s));
    setOpenIds((o) => new Set([...o, "s5", "s6"]));
  };
  const clearThird = () => setSems((prev) => prev.map((s) => (s.id === "s5" || s.id === "s6")
    ? { ...s, courses: s.courses.map((c) => c.name.startsWith("Honours") ? { ...c, grade: "A-" } : { ...c, grade: "NT" }) } : s));
  const resetAll = () => { if (confirm("Reset everything back to your transcript defaults? This clears your saved edits.")) { setSems(buildDefault()); setTargetCutoff(DEFAULT_TARGET); setOpenIds(new Set(["s5", "s6"])); } };

  const download = (filename, mime, content) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };
  const exportJSON = () => download(`cgpa-backup-${new Date().toISOString().slice(0, 10)}.json`, "application/json",
    JSON.stringify({ sems, targetCutoff, exportedAt: new Date().toISOString() }, null, 2));
  const exportCSV = () => {
    const rows = [["Year", "Term", "Course", "Credits", "Grade", "Grade Points"]];
    for (const s of sems) for (const c of s.courses) {
      const gp = counts(c.grade) ? c.credits * GP[c.grade] : "";
      rows.push([s.year, s.term, c.name, c.credits, c.grade, gp]);
    }
    const esc = (v) => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
    download(`cgpa-transcript-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv", rows.map((r) => r.map(esc).join(",")).join("\n"));
  };
  const triggerImport = () => fileInputRef.current && fileInputRef.current.click();
  const onImportFile = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const p = JSON.parse(String(reader.result));
        if (!p || !Array.isArray(p.sems) || !p.sems.length) throw new Error("Missing sems array");
        if (!confirm("Import this backup? It will replace everything currently in the app.")) return;
        _id = p.sems.flatMap((s) => s.courses).reduce((mx, c) => Math.max(mx, Number(String(c.id).replace("r", "")) || 0), 0) + 1;
        setState({ sems: p.sems, targetCutoff: typeof p.targetCutoff === "number" ? p.targetCutoff : DEFAULT_TARGET });
        setImportErr("");
      } catch { setImportErr("Couldn't read that file — is it a CGPA Control JSON backup?"); }
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ background: C.bg, minHeight: "100vh", padding: "20px 16px 40px", color: C.hi, fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>
      <style>{`
        .cgrow .cgdel { opacity: 0; transition: opacity .15s; }
        .cgrow:hover .cgdel { opacity: 1; }
        @media (hover: none) { .cgrow .cgdel { opacity: .55; } }
        select:focus-visible, input:focus-visible, button:focus-visible { outline: 2px solid ${C.gold}; outline-offset: 2px; }
        .cgname:focus { background: ${C.panel2} !important; border-radius: 6px; }
        @media (max-width: 540px) { .cgrow { flex-wrap: wrap !important; } .cgname { flex-basis: 100% !important; font-weight: 600; } }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
      `}</style>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <Icon name="cap" size={20} color={C.gold} />
          <h1 style={{ fontSize: 19, fontWeight: 750, margin: 0, letterSpacing: "-.01em" }}>CGPA Control</h1>
        </div>
        <p style={{ color: C.mid, fontSize: 13, margin: "0 0 18px" }}>
          CSD curriculum, all 10 graded semesters. Edit any grade; the run to your target recalculates live. Saves to this browser automatically.
        </p>

        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 16, padding: "20px 20px 18px", marginBottom: 18 }}>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-end" }}>
            <div>
              <div style={{ fontSize: 11, color: C.dim, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase" }}>Projected CGPA</div>
              <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 52, fontWeight: 750, lineHeight: 1, color: met ? C.emerald : C.gold, marginTop: 4 }}>{projectedCGPA.toFixed(2)}</div>
              <div style={{ marginTop: 8, fontSize: 13, fontWeight: 600, color: met ? C.emerald : C.warn, display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Icon name={met ? "check" : "target"} size={15} />
                {met ? `Clears ${targetCutoff.toFixed(2)} by +${delta.toFixed(2)}` : `${Math.abs(delta).toFixed(2)} below ${targetCutoff.toFixed(2)}`}
              </div>
            </div>
            <div style={{ display: "flex", gap: 22, marginLeft: "auto", flexWrap: "wrap" }}>
              {[{ k: "Completed so far", v: completedCGPA.toFixed(2), sub: "4 sems · official" },
                { k: "Graded credits", v: totalCr, sub: "counted in CGPA" },
                { k: "Grade points", v: totalGP, sub: "total earned" }].map((x) => (
                <div key={x.k}>
                  <div style={{ fontSize: 10.5, color: C.dim, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase" }}>{x.k}</div>
                  <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 24, fontWeight: 700, color: C.hi, marginTop: 3 }}>{x.v}</div>
                  <div style={{ fontSize: 10.5, color: C.dim, marginTop: 1 }}>{x.sub}</div>
                </div>
              ))}
              <div>
                <label htmlFor="target-cutoff-input" style={{ display: "block", fontSize: 10.5, color: C.dim, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase" }}>Target CGPA</label>
                <input id="target-cutoff-input" type="number" min={0} max={10} step={0.05} value={targetCutoff}
                  onChange={(e) => setTargetCutoff(Math.max(0, Math.min(10, Number(e.target.value) || 0)))}
                  style={{ fontFamily: "ui-monospace, monospace", fontSize: 24, fontWeight: 700, color: C.gold, marginTop: 3,
                    background: "transparent", border: "none", borderBottom: `1px dashed ${C.border}`, outline: "none", width: 60, padding: "0 0 1px" }} />
                <div style={{ fontSize: 10.5, color: C.dim, marginTop: 1 }}>your ceiling</div>
              </div>
            </div>
          </div>
          <CutoffRuler value={projectedCGPA} target={targetCutoff} />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18 }}>
            <button onClick={applyPlan} style={btn(C.gold, C.bg, true)}><Icon name="wand" size={14} /> Apply high-grade plan to 3rd year</button>
            <button onClick={clearThird} style={btn("transparent", C.mid)}>Clear 3rd year</button>
            <button onClick={resetAll} style={{ ...btn("transparent", C.dim), marginLeft: "auto" }}><Icon name="rotate" size={13} /> Reset to transcript</button>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8, paddingTop: 12, borderTop: `1px solid ${C.panel2}` }}>
            <button onClick={exportJSON} style={btn("transparent", C.mid)}>Export backup (JSON)</button>
            <button onClick={triggerImport} style={btn("transparent", C.mid)}>Import backup</button>
            <button onClick={exportCSV} style={btn("transparent", C.mid)}>Export transcript (CSV)</button>
            <input ref={fileInputRef} type="file" accept="application/json" onChange={onImportFile} style={{ display: "none" }} />
          </div>
          {importErr && <div style={{ marginTop: 8, fontSize: 12, color: C.warn }}>{importErr}</div>}
        </div>

        <TrendChart sems={sems} target={targetCutoff} />
        <GradeDistribution sems={sems} />

        <WhatIf sems={sems} defaultTarget={targetCutoff} />

        {sems.map((s) => (
          <SemesterCard key={s.id} sem={s} open={openIds.has(s.id)} onToggle={() => toggle(s.id)} onCourse={editCourse} onAdd={addCourse} onRemove={removeCourse} />
        ))}

        <p style={{ color: C.dim, fontSize: 11.5, lineHeight: 1.6, marginTop: 16 }}>
          Pass/sports/value-ed rows are set to <b style={{ color: C.mid }}>P</b> and don't affect CGPA. Honours-1/2 are pre-set to A-. Past grades are read from your transcript — if a semester's SGPA doesn't match your official record, a single grade may be mis-typed; just correct it. Everything saves to this browser via localStorage.
        </p>
      </div>
    </div>
  );
}

export default App;
