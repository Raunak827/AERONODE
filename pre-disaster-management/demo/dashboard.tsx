import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Activity, FlaskConical, RotateCcw, Waves } from "lucide-react";
import Brand from "@/components/brand";
import NodeCard, { Badge } from "@/components/node-card";
import LiveTelemetry from "@/components/live-telemetry";
import { MlPanel } from "@/components/ml-panel";
import { sampleNodes, simulation } from "@/lib/simulation";
import { highestHazard, type NodeData, type Scenario, type Tier } from "@/lib/types";
import "tailwindcss/preflight.css";
import "../src/app/globals.css";
import "./demo.css";

const labels = { idle: "Baseline", earthquake: "Earthquake", flood: "Flood" };
type Change = { name: string; tier: Tier; seconds: number; reason: string };

function start(scenario: Scenario) {
  const started = Date.now();
  return { scenario, started, nodes: sampleNodes(simulation, [], scenario, 0, started), elapsed: 0, changes: [] as Change[] };
}

function tick(run: ReturnType<typeof start>) {
  const now = Date.now();
  const elapsed = Math.min(45, Math.floor((now - run.started) / 1000));
  const nodes = sampleNodes(simulation, run.nodes, run.scenario, elapsed * 100 / 45, now);
  const changes = [...run.changes];
  nodes.forEach((node, index) => {
    const hazard = highestHazard(node);
    if (hazard.tier !== highestHazard(run.nodes[index]).tier) {
      changes.unshift({ name: node.name, tier: hazard.tier, seconds: elapsed, reason: hazard.explanation });
    }
  });
  return { ...run, nodes, elapsed, changes };
}

function Evidence({ node }: { node: NodeData }) {
  const hazard = highestHazard(node);
  return (
    <section className="demo-evidence neo">
      <h2>{node.name} · {hazard.type} <Badge tier={hazard.tier} /></h2>
      <p>{hazard.explanation}</p>
      <ul>{hazard.contributors.map(signal => <li key={signal}>{signal}</li>)}</ul>
      <h3>Advisory model</h3>
      <MlPanel node={node} />
    </section>
  );
}

function SimulationLab() {
  const [run, setRun] = useState(() => start("idle"));
  const [detail, setDetail] = useState("");
  const [charts, setCharts] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setRun(tick), 1500);
    return () => window.clearInterval(timer);
  }, [run.started]);
  const selected = run.nodes.find(node => node.id === detail);
  const active = run.scenario !== "idle";
  return (
    <>
      <header><Brand /><span><FlaskConical size={16} /> Simulation only</span></header>
      <div className="demo-intro">
        <div>
          <h1>Sensor simulation</h1>
          <p>Synthetic readings stay in this tab. These alerts are for demonstration only.</p>
        </div>
        <div className="demo-controls">
          <button className="button primary" onClick={() => setRun(start("earthquake"))}><Activity size={16} /> Earthquake</button>
          <button className="button primary" onClick={() => setRun(start("flood"))}><Waves size={16} /> Flood</button>
          <button className="button secondary" onClick={() => setRun(start("idle"))}><RotateCcw size={15} /> Reset</button>
        </div>
      </div>
      <div className="demo-progress">
        <strong>{labels[run.scenario]}</strong>
        <progress max={45} value={active ? run.elapsed : 0} aria-label="Scenario progress" />
        <span>{active ? (run.elapsed === 45 ? "Holding peak" : run.elapsed + " / 45 s") : "Choose a 45 s scenario"}</span>
      </div>
      <nav aria-label="Display">
        <button aria-pressed={!charts} onClick={() => setCharts(false)}>Sensor nodes</button>
        <button aria-pressed={charts} onClick={() => setCharts(true)}>Live telemetry</button>
      </nav>
      {charts ? <LiveTelemetry nodes={run.nodes} simulated storageConnected={false} /> : (
        <div className="demo-grid">
          {run.nodes.map(node => <NodeCard key={node.id} node={node} simulated onSelect={setDetail} />)}
          <aside className="neo">
            <h2>Alert timeline</h2>
            <p>Each tier comes from sensor rules. The model gives a separate assessment.</p>
            <ol aria-live="polite">
              {run.changes.map(change => (
                <li key={change.name + change.seconds}>
                  <strong>+{change.seconds}s · {change.name}</strong> <Badge tier={change.tier} />
                  <p>{change.reason}</p>
                </li>
              ))}
            </ol>
            {!run.changes.length && <p>Waiting for the first tier change.</p>}
          </aside>
        </div>
      )}
      {selected && !charts && (
        <div className="modal-backdrop" onClick={() => setDetail("")}>
          <dialog open aria-label="Node evidence" onClick={e => e.stopPropagation()}>
            <button className="button secondary" onClick={() => setDetail("")}>Close</button>
            <Evidence node={selected} />
          </dialog>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById("demo")!).render(<SimulationLab />);
