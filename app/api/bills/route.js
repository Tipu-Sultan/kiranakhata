import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { ok, fail } from "@/lib/http";
import { round2 } from "@/lib/validators";
import Bill from "@/models/Bill";
import Customer from "@/models/Customer";
import Ledger from "@/models/LedgerTransaction";
import { UNITS } from "@/lib/validators";

export async function GET(){
 try{await connectDB();const bills=await Bill.find().sort({createdAt:-1}).limit(100).populate("customer","name phone").lean();return ok(bills)}
 catch(error){return fail(error,500)}
}
export async function POST(req){
 let session;
 try{
  await connectDB();const body=await req.json();
  if(body.paymentMode==="upi")throw new Error("UPI bills must be saved through verified Razorpay checkout");
  if(body.clientMutationId){const existing=await Bill.findOne({clientMutationId:body.clientMutationId});if(existing)return ok(existing)}
  if(!Array.isArray(body.items)||!body.items.length)throw new Error("Bill must contain at least one item");
  const items=body.items.map(item=>{
   const quantity=Number(item.quantity),rate=Number(item.rate),name=String(item.name||"").trim();
   if(!name||!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(rate)||rate<0)throw new Error("Invalid bill line item");
   const unit=UNITS.includes(item.unit)?item.unit:"pcs";
   return {productId:item.productId||null,name:name.slice(0,160),quantity,unit,rate,subtotal:round2(quantity*rate)};
  });
  const total=round2(items.reduce((sum,item)=>sum+item.subtotal,0));
  const paymentMode=["cash","khata","partial"].includes(body.paymentMode)?body.paymentMode:"cash";
  const paid=round2(Number(body.paid??(paymentMode==="cash"?total:0)));
  if(!Number.isFinite(paid)||paid<0||paid>total)throw new Error("Invalid paid amount");
  if(paymentMode==="cash"&&paid!==total)throw new Error("Cash bills must be settled in full");
  if(paymentMode==="khata"&&paid!==0)throw new Error("Khata bills cannot include an unverified direct payment");
  if(paymentMode==="partial"&&paid>=total)throw new Error("Partial payment must leave a balance due");
  const due=round2(total-paid);
  if(due>0&&!body.customer)throw new Error("Select a customer to record Udhaar");
  session=await mongoose.startSession();let created;
  await session.withTransaction(async()=>{
   let customer=null;if(body.customer){customer=await Customer.findById(body.customer).session(session);if(!customer)throw new Error("Customer not found")}
   const billNo=`K-${Date.now().toString().slice(-9)}`;
   const paymentBreakdown={cash:paymentMode==="cash"?total:paymentMode==="partial"?paid:0,upi:0};
   [created]=await Bill.create([{billNo,customer:customer?customer._id:null,customerName:customer?.name||"Walk-in Customer",items,subtotal:total,total,paid,due,paymentMode,paymentStatus:"paid",paymentBreakdown,clientMutationId:body.clientMutationId||undefined}],{session});
   if(due>0){customer.balanceDue=round2(customer.balanceDue+due);await customer.save({session});await Ledger.create([{customer:customer._id,type:"bill_due",amount:due,balanceAfter:customer.balanceDue,bill:created._id,note:`Bill ${billNo}`,clientMutationId:body.clientMutationId?`${body.clientMutationId}-due`:undefined}],{session})}
  });
  return ok(created,201);
 }catch(error){return fail(error,error.code===11000?409:400)}finally{if(session)await session.endSession()}
}
