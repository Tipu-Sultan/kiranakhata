import crypto from "node:crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import { connectDB } from "@/lib/db";
import Bill from "@/models/Bill";
import Customer from "@/models/Customer";
import { ok, fail } from "@/lib/http";
import { round2 } from "@/lib/validators";
import { cleanText, UNITS } from "@/lib/validators";
export const runtime="nodejs";
const safeEqual=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y)};
export async function POST(req){let session;try{
 if(!process.env.RAZORPAY_KEY_SECRET||!process.env.RAZORPAY_KEY_ID)throw new Error("Razorpay is not configured");
 const body=await req.json();const {razorpay_order_id:orderId,razorpay_payment_id:paymentId,razorpay_signature:signature,payload}=body;
 if(!orderId||!paymentId||!signature||!payload)throw new Error("Payment verification details are incomplete");
 const expected=crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
 if(!safeEqual(expected,signature))throw new Error("Payment signature verification failed");
 const razorpay=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});
 const order=await razorpay.orders.fetch(orderId);let payment=await razorpay.payments.fetch(paymentId);
 if(order.id!==orderId||payment.order_id!==orderId||payment.currency!=="INR"||Number(payment.amount)!==Number(order.amount)||payment.method!=="upi")throw new Error("Razorpay UPI payment details do not match the order");
 if(payment.status==="authorized"){payment=await razorpay.payments.capture(paymentId,Number(payment.amount),"INR");}
 if(payment.status!=="captured")throw new Error("UPI payment has not been captured");
 const items=(payload.items||[]).map(x=>{const quantity=Number(x.quantity),rate=Number(x.rate),unit=UNITS.includes(x.unit)?x.unit:"pcs",name=cleanText(x.name);if(!name||!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(rate)||rate<0)throw new Error("Invalid bill item");return {productId:x.productId||null,name,quantity,unit,rate,subtotal:round2(quantity*rate)}});
 if(!items.length)throw new Error("Bill must contain at least one item");const total=round2(items.reduce((s,x)=>s+x.subtotal,0));if(Math.round(total*100)!==Number(order.amount))throw new Error("Bill total does not match Razorpay order amount");
 await connectDB();const existing=await Bill.findOne({razorpayOrderId:orderId});if(existing)return ok(existing);
 session=await mongoose.startSession();let created;
 await session.withTransaction(async()=>{let customer=null;if(payload.customer){customer=await Customer.findById(payload.customer).session(session);if(!customer)throw new Error("Customer not found");}
  const billNo=`K-${Date.now().toString().slice(-9)}`;[created]=await Bill.create([{billNo,customer:customer?customer._id:null,customerName:customer?.name||"Walk-in Customer",items,subtotal:total,total,paid:total,due:0,paymentMode:"upi",paymentStatus:"paid",paymentBreakdown:{cash:0,upi:total},razorpayOrderId:orderId,razorpayPaymentId:paymentId,clientMutationId:payload.clientMutationId||undefined}],{session});
 });return ok(created,201);
 }catch(e){return fail(e,400)}finally{if(session)await session.endSession()}}
