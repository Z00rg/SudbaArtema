import { redis } from "@/lib/redis";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { date } = await req.json();
  await redis.set("chosen-date", date);
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const date = await redis.get<string>("chosen-date");
  return NextResponse.json({ date });
}
