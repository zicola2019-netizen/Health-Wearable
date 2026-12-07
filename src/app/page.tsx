"use client";

import { useEffect, useMemo, useState } from "react";

type Mode = "rest" | "sleep" | "stress" | "fall";
type View = "home" | "heart" | "trends";

const MODES: Record<
  Mode,
  { label: string; hr: number; spo2: number; status: string; color: string; advice: string; danger: boolean }
> = {
  rest: {
    label: "Rest",
    hr: 72,
    spo2: 98,
    status: "NORMAL",
    color: "#32d74b",
    advice: "Vitals are in range. Nothing to do: keep the strap snug and the sensor dry so the reading stays clean.",
    danger: false,
  },
  sleep: {
    label: "Sleep",
    hr: 54,
    spo2: 96,
    status: "ASLEEP",
    color: "#32ade6",
    advice: "Sleep state detected. Heart rate is at its resting floor. The watch keeps sampling but stops vibrating alerts.",
    danger: false,
  },
  stress: {
    label: "Stress",
    hr: 118,
    spo2: 97,
    status: "HIGH STRESS",
    color: "#ff9f0a",
    advice: "Heart rate is well above the resting band. Sit down, breathe slowly for a minute, then re-check; if it stays here, the strap is not the problem.",
    danger: false,
  },
  fall: {
    label: "Fall detected",
    hr: 146,
    spo2: 85,
    status: "FALL DETECTED",
    color: "#ff3b30",
    advice: "Impact detected and the wearer has not moved. Oxygen saturation is low. SOS is armed with the current vitals.",
    danger: true,
  },
};

const ORDER: Mode[] = ["rest", "sleep", "stress", "fall"];
const POINTS = 60;

function series(base: number, jitter: number, clamp: [number, number]): number[] {
  return Array.from({ length: POINTS }, (_, i) => {
    const drift = Math.sin(i / 7) * jitter * 0.6;
    return Math.round(Math.min(clamp[1], Math.max(clamp[0], base + drift)));
  });
}

function toPoints(data: number[], min: number, max: number, w = 300, h = 120) {
  const span = Math.max(1, max - min);
  return data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / span) * (h - 10) - 5;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function Chart({ hr, spo2 }: { hr: number[]; spo2: number[] }) {
  const hrPts = toPoints(hr, 40, 160);
  const spo2Pts = toPoints(spo2, 80, 100);
  return (
    <svg className="chart" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="Heart rate and SpO2 trend">
      <defs>
        <linearGradient id="hrFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff3b30" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ff3b30" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[24, 54, 84].map((y) => (
        <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      ))}
      <polygon points={`0,120 ${hrPts} 300,120`} fill="url(#hrFill)" />
      <polyline points={hrPts} fill="none" stroke="#ff3b30" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={spo2Pts} fill="none" stroke="#32ade6" strokeWidth="1.6" strokeDasharray="4 3" strokeLinejoin="round" />
    </svg>
  );
}

export default function Page() {
  const [mode, setMode] = useState<Mode>("rest");
  const [view, setView] = useState<View>("home");
  const [hr, setHr] = useState(MODES.rest.hr);
  const [spo2, setSpo2] = useState(MODES.rest.spo2);
  const [hrHist, setHrHist] = useState<number[]>(() => series(MODES.rest.hr, 4, [60, 90]));
  const [spo2Hist, setSpo2Hist] = useState<number[]>(() => series(MODES.rest.spo2, 1, [95, 100]));

  const active = MODES[mode];

  useEffect(() => {
    setHr(active.hr);
    setSpo2(active.spo2);
    setHrHist(series(active.hr, active.danger ? 8 : 4, active.danger ? [130, 155] : [50, 125]));
    setSpo2Hist(series(active.spo2, active.danger ? 2 : 1, active.danger ? [82, 90] : [94, 100]));
  }, [active]);

  useEffect(() => {
    const id = setInterval(() => {
      setHr((prev) => {
        const next = Math.round(prev + (Math.random() * 4 - 2));
        const lo = active.danger ? 138 : Math.max(48, active.hr - 9);
        const hi = active.danger ? 154 : active.hr + 9;
        return Math.min(hi, Math.max(lo, next));
      });
      setSpo2((prev) => {
        const next = Math.round(prev + (Math.random() * 2 - 1));
        const lo = active.danger ? 83 : Math.max(94, active.spo2 - 2);
        const hi = active.danger ? 89 : Math.min(100, active.spo2 + 2);
        return Math.min(hi, Math.max(lo, next));
      });
    }, 1500);
    return () => clearInterval(id);
  }, [active]);

  useEffect(() => {
    setHrHist((h) => [...h.slice(1), hr]);
    setSpo2Hist((h) => [...h.slice(1), spo2]);
  }, [hr, spo2]);

  const sosHref = useMemo(() => {
    const text = `EMERGENCY: fall detected. HR ${hr} bpm, SpO2 ${spo2}%. Wearer has not moved.`;
    return `https://wa.me/201283605279?text=${encodeURIComponent(text)}`;
  }, [hr, spo2]);

  return (
    <div className="shell">
      <div className="topbar">
        <div className="mark">
          <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6" y="2" width="12" height="20" rx="4" fill="none" stroke="#32ade6" strokeWidth="2" />
            <path d="M9 12h2l1.5-3 1.5 6 1.5-3h1.5" fill="none" stroke="#e9ebed" strokeWidth="1.4" />
          </svg>
          smart wearable
        </div>
        <span className="badge">Interactive prototype</span>
      </div>

      <header className="intro">
        <p className="kicker">Watch + phone interface</p>
        <h1>Health telemetry a person can read at a glance</h1>
        <p>
          The watch carries the two numbers that matter on a small screen. The phone carries the history, the
          trend and the advice. Four states drive every surface at once, so the watch face, the cards, the
          charts and the alert never disagree.
        </p>
        <p className="note">
          Vitals are simulated in this build. There is no sensor attached: the interface is the part being shown.
        </p>
      </header>

      <div className="controls" role="group" aria-label="Simulated device state">
        {ORDER.map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
            {MODES[m].label}
          </button>
        ))}
      </div>

      <main className="stage">
        <div className="watch">
          <div className="strap top" />
          <div className="watch-body" data-mode={mode}>
            <div className="watch-screen">
              <div className="watch-time">09:41</div>
              <div className="watch-hr">
                <b>{hr}</b>
                <span aria-hidden="true">♥</span>
              </div>
              <div className="watch-label">BPM</div>
              <div className="watch-spo2">SpO2 {spo2}%</div>
              <div className="watch-dots" role="group" aria-label="Device state">
                {ORDER.map((m) => (
                  <button
                    key={m}
                    className="dot"
                    aria-pressed={mode === m}
                    aria-label={MODES[m].label}
                    title={MODES[m].label}
                    onClick={() => setMode(m)}
                  >
                    <i style={{ background: MODES[m].color }} />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="strap bottom" />
        </div>

        <div className="phone" data-mode={mode}>
          <div className="phone-screen">
            <div className="notch" />
            <div className="statusbar">
              <span>09:41</span>
              <span>100%</span>
            </div>

            {view === "home" && (
              <div className="view">
                <div className="view-title">Health</div>
                <div className="card">
                  <div className="k">Heart rate</div>
                  <div className="v">
                    {hr}
                    <small>BPM</small>
                  </div>
                </div>
                <div className="card">
                  <div className="k">Blood oxygen</div>
                  <div className="v">
                    {spo2}
                    <small>%</small>
                  </div>
                </div>
                <div className="card">
                  <div className="k">Status</div>
                  <div className="v" style={{ fontSize: 18 }}>
                    {active.status}
                  </div>
                  <span className="status-pill" style={{ background: active.color }}>
                    {mode === "fall" ? "SOS ARMED" : "MONITORING"}
                  </span>
                </div>
                <div className="card ai-card" data-danger={active.danger}>
                  <div className="k">Assistant</div>
                  <div className="ai-msg">{active.advice}</div>
                  {active.danger && (
                    <a className="sos" href={sosHref} target="_blank" rel="noreferrer">
                      Send WhatsApp SOS
                    </a>
                  )}
                </div>
              </div>
            )}

            {view === "heart" && (
              <div className="view">
                <div className="view-title">Heart rate</div>
                <div className="big-read">
                  <b style={{ color: "#ff3b30" }}>{hr}</b>
                  <span>bpm</span>
                </div>
                <div className="card" style={{ padding: "8px 6px" }}>
                  <Chart hr={hrHist} spo2={spo2Hist} />
                </div>
                <div className="chart-legend">
                  <span>
                    <i style={{ background: "#ff3b30" }} /> heart rate
                  </span>
                  <span>
                    <i style={{ background: "#32ade6" }} /> SpO2
                  </span>
                </div>
              </div>
            )}

            {view === "trends" && (
              <div className="view">
                <div className="view-title">Last hour</div>
                <div className="card">
                  <div className="k">Range</div>
                  <div className="v" style={{ fontSize: 19 }}>
                    {Math.min(...hrHist)} to {Math.max(...hrHist)}
                    <small>BPM</small>
                  </div>
                </div>
                <div className="card" style={{ padding: "8px 6px" }}>
                  <Chart hr={hrHist} spo2={spo2Hist} />
                </div>
                <div className="card">
                  <div className="k">Samples</div>
                  <div className="v" style={{ fontSize: 19 }}>
                    {POINTS}
                    <small>one per 1.5 s in this demo</small>
                  </div>
                </div>
              </div>
            )}

            <div className="tabbar" role="tablist" aria-label="Phone screens">
              <button role="tab" aria-selected={view === "home"} onClick={() => setView("home")}>
                HOME
              </button>
              <button role="tab" aria-selected={view === "heart"} onClick={() => setView("heart")}>
                HEART
              </button>
              <button role="tab" aria-selected={view === "trends"} onClick={() => setView("trends")}>
                TRENDS
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="foot">
        <span>Mina Youssef · smart wearable interface</span>
        <a href="https://github.com/zicola2019-netizen/Health-Wearable" target="_blank" rel="noreferrer">
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
