import { fuse } from "./fusion";
import { predict } from "./ml";
import {
  NodeData,
  Readings,
  Scenario,
  Source,
  Tier,
  tierRank,
} from "./types";

export interface DataSource {
  kind: Source;
  read(
    nodeId: string,
    progress: number,
    scenario: Scenario,
  ): { sensors: Readings; battery: number; timestamp: string; location?: { lat: number; lng: number } } | null;
}
const definitions = [
  {
    id: "node-1",
    name: "Node 01",
    subtitle: "Earthquake & vibration",
    location: {
      lat: 27.6058,
      lng: 77.5934,
      name: "Academic Block · GLA Mathura",
    },
    keys: ["acceleration", "shock", "sound"],
  },
  {
    id: "node-2",
    name: "Node 02",
    subtitle: "Flood & landslide context",
    location: { lat: 27.6038, lng: 77.5979, name: "Hostel Zone · GLA Mathura" },
    keys: ["moisture", "float", "rain", "temperature", "pressure", "pir"],
  },
];
const noise = (base: number, amount: number) =>
  Math.round((base + (Math.random() - 0.5) * amount) * 100) / 100;
export const simulation: DataSource = {
  kind: "simulation",
  read(id, progress, scenario) {
    const p = progress / 100;
    return {
      timestamp: new Date().toISOString(),
      battery: id === "node-1" ? 86 : 92,
      sensors:
        id === "node-1"
          ? {
              acceleration:
                scenario === "earthquake"
                  ? noise(0.025 + p * 1.1, 0.02)
                  : noise(0.025, 0.02),
              shock: scenario === "earthquake" && p > 0.48 ? 1 : 0,
              sound: scenario === "earthquake" && p > 0.78 ? 1 : 0,
            }
          : {
              moisture:
                scenario === "flood"
                  ? Math.min(94, noise(38 + p * 58, 1))
                  : noise(38, 1.4),
              float: scenario === "flood" && p > 0.5 ? 1 : 0,
              rain:
                scenario === "flood"
                  ? Math.min(98, noise(8 + p * 92, 2))
                  : noise(8, 2),
              temperature: noise(29.4 - p * 1.2, 0.3),
              pressure: noise(1008.6 - p * 2.4, 0.5),
              pir: Math.random() > 0.92 ? 1 : 0,
            },
    };
  },
};

/** Compute one snapshot without retaining session state or accessing storage. */
export function sampleNodes(
  adapter: DataSource,
  previous: NodeData[],
  scenario: Scenario,
  progress: number,
  now: number,
): NodeData[] {
  return definitions.map((def) => {
    const reading = adapter.read(def.id, progress, scenario);
    const online =
      !!reading &&
      now - new Date(reading.timestamp).getTime() < 12000 &&
      Object.values(reading.sensors).some((v) => v != null);
    const sensors: Readings = online
      ? reading!.sensors
      : Object.fromEntries(def.keys.map((k) => [k, null]));
    const prev = previous.find((n) => n.id === def.id);
    const hazards = fuse(def.id, sensors);
    const history = [
      ...(prev?.history ?? []),
      {
        time: now,
        sensors,
        score: Math.max(...hazards.map((h) => h.score)),
      },
    ].slice(-150);
    // Advisory only: the model reads the same window the UI charts, and never changes a tier or an event.
    const ml = online
      ? predict(
          def.id,
          history,
          hazards.reduce(
            (worst, h) =>
              tierRank[h.tier] > tierRank[worst] ? h.tier : worst,
            "Normal" as Tier,
          ),
        )
      : null;
    return {
      ...def,
      location:
        reading?.location
          ? { ...def.location, ...reading.location }
          : def.location,
      battery: reading?.battery ?? 0,
      lastSeen: reading?.timestamp ?? "",
      online,
      locationSource:
        reading?.location ? "gps" : "seed",
      sensors,
      hazards,
      ml,
      history,
    };
  });
}
