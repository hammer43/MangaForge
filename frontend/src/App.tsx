import { useState } from "react";
import "./App.css";

type Mode = "overview" | "gap" | "roi" | "safety" | "approval" | "complete";

type SiteState = {
  framing: number;
  foundation: number;
  concrete: string;
  rebar: number;
  lumber: string;
  safetyIssues: string[];
  costLeak: number;
  selectedAction?: string;
  savings?: number;
};

type Stage = {
  mode: Mode;
  title: string;
  goms: {
    goal: string;
    step: string;
    method: string;
    why: string;
    next: string;
  };
  inspector: {
    uiType: string;
    score: number;
    checks: string[];
  };
};

const initialSite: SiteState = {
  framing: 68,
  foundation: 95,
  concrete: "sufficient",
  rebar: 32,
  lumber: "critical",
  safetyIssues: [
    "Framing zone needs harness check",
    "Weather window closes in 4 hours",
  ],
  costLeak: 8400,
};

const stages: Stage[] = [
  {
    mode: "overview",
    title: "Living Blueprint Opened",
    goms: {
      goal: "Prepare concrete pour decision",
      step: "Site overview",
      method: "Progress → Gaps → Cost → Safety → Approval",
      why: "Rita needs a site-wide view before diagnosing blockers.",
      next: "Inspect framing delay",
    },
    inspector: {
      uiType: "Site Map",
      score: 8.3,
      checks: ["interactive", "goal aligned", "tool grounded", "orientation"],
    },
  },
  {
    mode: "gap",
    title: "Gap Diagnosis",
    goms: {
      goal: "Find construction blockers",
      step: "Diagnose framing delay",
      method: "Compare actual progress against target",
      why: "Framing is behind target and may block the concrete pour.",
      next: "Estimate cost leakage",
    },
    inspector: {
      uiType: "Gap Diagnosis Panel",
      score: 8.8,
      checks: ["map markers", "severity", "root cause", "next action"],
    },
  },
  {
    mode: "roi",
    title: "Cost Leakage + ROI",
    goms: {
      goal: "Choose highest-value corrective action",
      step: "Estimate financial impact",
      method: "Cost leak → action cost → avoided loss → ROI",
      why: "A delay is only actionable if the user sees cost and benefit.",
      next: "Verify safety/readiness",
    },
    inspector: {
      uiType: "ROI Decision Panel",
      score: 9.1,
      checks: ["cost grounded", "ranked actions", "decision controls", "ROI"],
    },
  },
  {
    mode: "safety",
    title: "Safety + Pour Readiness",
    goms: {
      goal: "Verify whether pour can proceed",
      step: "Run readiness checklist",
      method: "Materials → safety → weather → supervisor signoff",
      why: "The pour cannot be approved until blockers are cleared.",
      next: "Approve, delay, or reassign",
    },
    inspector: {
      uiType: "Inspection Checklist",
      score: 8.6,
      checks: ["checklist", "blockers", "signoff", "clear next step"],
    },
  },
  {
    mode: "approval",
    title: "Approval Control Surface",
    goms: {
      goal: "Execute the selected intervention",
      step: "Choose corrective action",
      method: "Compare action → approve → update site state",
      why: "Rita has enough context to ask the user for a decision.",
      next: "Click an action",
    },
    inspector: {
      uiType: "Approval Form",
      score: 9.3,
      checks: ["approval buttons", "state-changing action", "tool call", "feedback"],
    },
  },
];

function App() {
  const [site, setSite] = useState<SiteState>(initialSite);
  const [stageIndex, setStageIndex] = useState(0);
  const [activity, setActivity] = useState<string[]>([
    "Site Radio online.",
    "Foreman Rita ready.",
  ]);
  const [command, setCommand] = useState(
    "As my site foreman, inspect framing delays, identify cost leaks, and recommend the best action before the concrete pour."
  );

  const activeStage = stages[stageIndex] ?? stages[0];

  function log(message: string) {
    setActivity((prev) => [message, ...prev].slice(0, 9));
  }

  function runDiagnostic() {
    setSite(initialSite);
    setStageIndex(0);
    setActivity([
      "Foreman Rita received mission command.",
      "A2A handoff: Rita → Progress Agent.",
      "Mock MCP: get_site_progress()",
    ]);
  }

  function nextStage() {
    const next = Math.min(stageIndex + 1, stages.length - 1);
    setStageIndex(next);

    const mode = stages[next].mode;
    if (mode === "gap") {
      log("Mock MCP: identify_process_gaps() → framing delay detected.");
      log("A2A handoff: Progress Agent → Rita.");
    }
    if (mode === "roi") {
      log("Mock MCP: estimate_cost_benefit() → reassign crew ROI 3.7x.");
      log("A2A handoff: Rita → Cost Analyst Agent.");
    }
    if (mode === "safety") {
      log("Mock MCP: get_safety_issues() → 2 blockers found.");
      log("A2A handoff: Safety Agent → Rita.");
    }
    if (mode === "approval") {
      log("Rita generated approval controls based on tool results.");
      log("UI Proposal Inspector approved render.");
    }
  }

  function executeAction(action: string) {
    if (action === "reassign") {
      setSite({
        ...site,
        framing: 78,
        costLeak: 1800,
        selectedAction: "Reassigned 3 workers to framing",
        savings: 6600,
      });
      log("Mock MCP: assign_crew(zone='framing', count=3)");
    }

    if (action === "expedite") {
      setSite({
        ...site,
        rebar: 76,
        costLeak: 3200,
        selectedAction: "Expedited rebar delivery",
        savings: 5200,
      });
      log("Mock MCP: rush_materials(item='rebar')");
    }

    if (action === "delay") {
      setSite({
        ...site,
        selectedAction: "Delayed pour pending safety clearance",
        savings: 2400,
      });
      log("Mock MCP: delay_pour(reason='safety and readiness blockers')");
    }

    setStageIndex(5 as any);
    log("Quest Complete: site state updated.");
  }

  const completedStage: Stage = {
    mode: "complete",
    title: "Mission Complete",
    goms: {
      goal: "Resolve site readiness issue",
      step: "Outcome confirmed",
      method: "Diagnose → evaluate → approve → update",
      why: "The user selected an action and the tool layer updated state.",
      next: "Start another site mission",
    },
    inspector: {
      uiType: "Completion Panel",
      score: 9.0,
      checks: ["feedback", "state update", "savings shown", "recoverable"],
    },
  };

  const stage = stageIndex === 5 ? completedStage : activeStage;

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>MangaOps Construction</h1>
          <p>Agent-generated construction command center</p>
        </div>
        <button onClick={runDiagnostic}>Reset Mission</button>
      </header>

      <main className="layout">
        <aside className="rita">
          <div className="avatar">👷‍♀️</div>
          <h2>Foreman Rita</h2>
          <p className="role">Manga-style site foreman agent</p>

          <div className="clipboard">
            <h3>Foreman Clipboard</h3>
            <p><strong>Goal:</strong> {stage.goms.goal}</p>
            <p><strong>Step:</strong> {stage.goms.step}</p>
            <p><strong>Method:</strong> {stage.goms.method}</p>
            <p><strong>Why this UI:</strong> {stage.goms.why}</p>
            <p><strong>Next:</strong> {stage.goms.next}</p>
          </div>

          <div className="quest">
            <h3>Quest Progress</h3>
            {["Overview", "Gap", "ROI", "Safety", "Approval"].map((s, i) => (
              <div key={s} className={i <= stageIndex ? "done step" : "step"}>
                {i < stageIndex ? "✓" : i === stageIndex ? "➤" : "○"} {s}
              </div>
            ))}
          </div>
        </aside>

        <section className="center">
          <div className="command">
            <textarea value={command} onChange={(e) => setCommand(e.target.value)} />
            <button onClick={runDiagnostic}>Run Rita Diagnostic</button>
            {stageIndex < 4 && <button onClick={nextStage}>Generate Next UI</button>}
          </div>

          <div className="blueprint">
            <div className="panelHeader">
              <h2>{stage.title}</h2>
              <span>{stage.mode.toUpperCase()}</span>
            </div>

            {stage.mode === "overview" && <OverviewPanel site={site} />}
            {stage.mode === "gap" && <GapPanel site={site} />}
            {stage.mode === "roi" && <RoiPanel site={site} />}
            {stage.mode === "safety" && <SafetyPanel site={site} />}
            {stage.mode === "approval" && (
              <ApprovalPanel site={site} onAction={executeAction} />
            )}
            {stage.mode === "complete" && <CompletePanel site={site} />}
          </div>
        </section>

        <aside className="radio">
          <div className="inspector">
            <h3>UI Proposal Inspector</h3>
            <p><strong>Generated UI:</strong> {stage.inspector.uiType}</p>
            <p><strong>Render Score:</strong> {stage.inspector.score}/10</p>
            <div className="checks">
              {stage.inspector.checks.map((c) => (
                <span key={c}>✓ {c}</span>
              ))}
            </div>
          </div>

          <div className="feed">
            <h3>Site Radio / Agent Feed</h3>
            {activity.map((item, i) => (
              <div className="feedItem" key={i}>{item}</div>
            ))}
          </div>
        </aside>
      </main>
    </div>
  );
}

function OverviewPanel({ site }: { site: SiteState }) {
  return (
    <>
      <div className="map">
        <Zone name="Foundation" value={site.foundation} status="stable" />
        <Zone name="Framing" value={site.framing} status="warning" />
        <Zone name="Material Yard" value={site.rebar} status="risk" />
        <Zone name="Concrete Pour" value={55} status="pending" />
      </div>
      <div className="cards">
        <Card title="Mission" value="Prepare concrete pour" note="Rita opens the Living Blueprint." />
        <Card title="Current Risk" value="Framing delay" note="Progress below target." />
        <Card title="Next UI" value="Gap Diagnosis" note="Generated because delay is detected." />
      </div>
    </>
  );
}

function GapPanel({ site }: { site: SiteState }) {
  return (
    <div className="cards large">
      <Card title="Framing Gap Detected" value={`${site.framing}% complete`} note="Target: 80%. Gap: 12%." warning />
      <Card title="Root Cause" value="Crew + lumber constraint" note="Crew utilization below target; lumber critical." warning />
      <Card title="Operational Impact" value="Concrete pour at risk" note="Projected 1-day slip if unresolved." warning />
    </div>
  );
}

function RoiPanel({ site }: { site: SiteState }) {
  return (
    <>
      <div className="money">
        <h3>Projected Cost Leak</h3>
        <div className="cost">${site.costLeak.toLocaleString()}</div>
        <p>Estimated delay exposure if no intervention is taken.</p>
      </div>
      <div className="roiGrid">
        <div className="roi recommended">
          <h3>#1 Reassign Crew</h3>
          <p>Action cost: $1,800</p>
          <p>Avoided loss: $8,400</p>
          <strong>Net savings: $6,600 · ROI 3.7x</strong>
        </div>
        <div className="roi">
          <h3>#2 Expedite Rebar</h3>
          <p>Action cost: $1,200</p>
          <p>Avoided loss: $5,200</p>
          <strong>Net savings: $4,000 · ROI 4.3x</strong>
        </div>
      </div>
    </>
  );
}

function SafetyPanel({ site }: { site: SiteState }) {
  return (
    <div className="checklist">
      <h3>Concrete Pour Readiness Checklist</h3>
      <Check ok text="Foundation complete" />
      <Check ok={false} text={`Rebar inventory low: ${site.rebar}%`} />
      <Check ok={false} text={site.safetyIssues[0]} />
      <Check ok text="Weather window currently available" />
      <Check ok={false} text="Supervisor approval pending" />
    </div>
  );
}

function ApprovalPanel({
  site,
  onAction,
}: {
  site: SiteState;
  onAction: (action: string) => void;
}) {
  return (
    <div className="approval">
      <h3>Recommended Action</h3>
      <p>
        Rita recommends <strong>reassigning 3 workers to framing</strong> to recover schedule and reduce
        projected cost leakage.
      </p>
      <div className="impact">
        <Card title="Before" value={`$${site.costLeak.toLocaleString()} leak`} note="High risk" warning />
        <Card title="After" value="$1,800 residual risk" note="Expected after reassignment" />
      </div>
      <div className="actions">
        <button onClick={() => onAction("reassign")}>Approve Reassignment</button>
        <button onClick={() => onAction("expedite")}>Expedite Rebar</button>
        <button onClick={() => onAction("delay")}>Delay Pour</button>
      </div>
    </div>
  );
}

function CompletePanel({ site }: { site: SiteState }) {
  return (
    <div className="complete">
      <h2>QUEST COMPLETE</h2>
      <p>{site.selectedAction}</p>
      <div className="cards">
        <Card title="Cost Leak Reduced" value={`$${(site.savings ?? 0).toLocaleString()}`} note="Estimated benefit" />
        <Card title="Framing Progress" value={`${site.framing}%`} note="Updated state" />
        <Card title="Rebar Readiness" value={`${site.rebar}%`} note="Updated state" />
      </div>
    </div>
  );
}

function Zone({ name, value, status }: { name: string; value: number; status: string }) {
  return (
    <div className={`zone ${status}`}>
      <strong>{name}</strong>
      <span>{value}%</span>
    </div>
  );
}

function Card({
  title,
  value,
  note,
  warning,
}: {
  title: string;
  value: string;
  note: string;
  warning?: boolean;
}) {
  return (
    <div className={warning ? "card warning" : "card"}>
      <h3>{title}</h3>
      <div className="value">{value}</div>
      <p>{note}</p>
    </div>
  );
}

function Check({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div className={ok ? "check ok" : "check bad"}>
      <span>{ok ? "✓" : "!"}</span>
      {text}
    </div>
  );
}

export default App;
