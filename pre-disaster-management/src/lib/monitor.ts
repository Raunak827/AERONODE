import { db } from "@/db";
import { hazardEvents } from "@/db/schema";
import { desc } from "drizzle-orm";
import { sampleNodes, simulation, type DataSource } from "./simulation";
import {
  HazardEvent,
  NodeData,
  Readings,
  Scenario,
  Snapshot,
  Source,
  highestHazard,
} from "./types";

type Packet = {
  nodeId: string;
  sensors: Readings;
  battery: number;
  timestamp: string;
  location?: { lat: number; lng: number };
  rssi?: number;
  snr?: number;
};
class Monitor {
  source: Source = "simulation";
  scenario: Scenario = "idle";
  started = 0;
  lastTick = 0;
  events: HazardEvent[] = [];
  nodes: NodeData[] = [];
  storageConnected = !!db;
  packets = new Map<string, Packet>();
  previous = new Map<string, string>();
  pending: Promise<Snapshot> | null = null;
  hardware: DataSource = {
    kind: "hardware",
    read: (id) => this.packets.get(id) ?? null,
  };
  setControl(source: Source, scenario: Scenario) {
    this.source = source;
    this.scenario = source === "hardware" ? "idle" : scenario;
    this.started = Date.now();
    this.lastTick = 0;
    this.nodes = [];
    this.previous.clear();
  }
  ingest(packet: Packet) {
    this.packets.set(packet.nodeId, packet);
  }
  setStorageConnected(connected: boolean) {
    this.storageConnected = connected;
  }
  async snapshot(): Promise<Snapshot> {
    if (this.pending) return this.pending;
    this.pending = this.update();
    try {
      return await this.pending;
    } finally {
      this.pending = null;
    }
  }
  async update(): Promise<Snapshot> {
    const now = Date.now();
    const progress =
      this.scenario === "idle" ? 0 : Math.min(100, (now - this.started) / 450);
    if (now - this.lastTick > 1500) {
      this.lastTick = now;
      const adapter = this.source === "simulation" ? simulation : this.hardware;
      this.nodes = sampleNodes(adapter, this.nodes, this.scenario, progress, now);
      for (const node of this.nodes) {
        if (!node.online) continue;
        for (const hazard of node.hazards) {
          const key = `${node.id}:${hazard.type}`;
          if (this.previous.get(key) === hazard.tier) continue;
          this.previous.set(key, hazard.tier);
          const event: HazardEvent = {
            id: crypto.randomUUID(),
            timestamp: new Date(now).toISOString(),
            nodeId: node.id,
            nodeName: node.name,
            hazard: hazard.type,
            tier: hazard.tier,
            score: hazard.score,
            contributors: hazard.contributors,
            explanation: hazard.explanation,
            location: node.location,
          };
          this.events = [event, ...this.events].slice(0, 200);
          if (db)
            try {
              await db
                .insert(hazardEvents)
                .values({ ...event, timestamp: new Date(event.timestamp) });
              this.storageConnected = true;
            } catch (error) {
              this.storageConnected = false;
              console.error(
                "Event persistence unavailable",
                error instanceof Error ? error.message : error,
              );
            }
        }
      }
    }
    return {
      type: "snapshot",
      source: this.source,
      timestamp: new Date(now).toISOString(),
      nodes: this.nodes,
      scenario: {
        name: this.scenario,
        progress: Math.round(progress),
        running: this.scenario !== "idle" && progress < 100,
      },
      events: this.events.slice(0, 30),
      storageConnected: this.storageConnected,
    };
  }
  async history() {
    if (!db) throw new Error("Supabase is not configured");
    const rows = await db
      .select()
      .from(hazardEvents)
      .orderBy(desc(hazardEvents.timestamp))
      .limit(500);
    return rows.map((r) => ({ ...r, timestamp: r.timestamp.toISOString() }));
  }
}
const globalMonitor = globalThis as typeof globalThis & {
  sentinelMonitor?: Monitor;
};
export const monitor = (globalMonitor.sentinelMonitor ??= new Monitor());
export { highestHazard };
