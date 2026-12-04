import { NextResponse } from "next/server";
export function ok(data, status=200) { return NextResponse.json({ success:true, data }, { status }); }
export function fail(error, status=400) { return NextResponse.json({ success:false, error: error?.message || String(error) }, { status }); }
export async function bodyOf(req) { return await req.json(); }
export function num(v, field="value", min=0) { const n=Number(v); if (!Number.isFinite(n) || n<min) throw new Error(`${field} must be a valid number`); return n; }
