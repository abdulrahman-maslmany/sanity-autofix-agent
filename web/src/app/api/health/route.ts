import { NextResponse } from "next/server";
import { getHealthStatus } from "../../../lib/health.js";

export async function GET() {
  const data = getHealthStatus();
  return NextResponse.json(data, { status: 200 });
}
