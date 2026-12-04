import {NextResponse} from "next/server";
// Offline writes use the same idempotent POST endpoints; this route is a connectivity check.
export async function POST(){return NextResponse.json({success:true,message:"Sync endpoint ready. Replay queued bills through /api/bills."})}
