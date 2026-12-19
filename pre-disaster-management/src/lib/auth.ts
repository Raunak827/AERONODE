import { cookies } from "next/headers";

// The mock login only exists for the local prototype. A production build must
// reject even an old demo cookie unless explicitly started for a local test.
export function localDemoEnabled() {
  return process.env.NODE_ENV === "development" || process.env.SENTINEL_LOCAL_DEMO === "1";
}

export async function isOperator() {
  return localDemoEnabled() && (await cookies()).get("sentinel_operator")?.value === "demo-operator";
}
