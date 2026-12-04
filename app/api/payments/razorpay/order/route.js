import Razorpay from "razorpay";
import { ok, fail } from "@/lib/http";
export const runtime = "nodejs";
export async function POST(req){
 try{
  if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET)throw new Error("Razorpay is not configured on the server");
  const {amount,receipt}=await req.json();const rupees=Number(amount);
  if(!Number.isFinite(rupees)||rupees<=0||rupees>1000000)throw new Error("Enter a valid payment amount");
  const razorpay=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});
  const order=await razorpay.orders.create({amount:Math.round(rupees*100),currency:"INR",receipt:String(receipt||`kk_${Date.now()}`).slice(0,40),notes:{app:"Kirana Khata"}});
  return ok({orderId:order.id,amount:order.amount,currency:order.currency,keyId:process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID||process.env.RAZORPAY_KEY_ID});
 }catch(e){return fail(e,400)}
}
