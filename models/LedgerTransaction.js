import mongoose from "mongoose";
const LedgerSchema = new mongoose.Schema({ customer:{type:mongoose.Schema.Types.ObjectId,ref:"Customer",required:true,index:true}, type:{type:String,enum:["bill_due","payment","adjustment"],required:true}, amount:{type:Number,required:true,min:0.01}, balanceAfter:{type:Number,required:true}, bill:{type:mongoose.Schema.Types.ObjectId,ref:"Bill",default:null}, note:{type:String,default:""}, paymentMode:{type:String,enum:["cash","upi","other"],default:"other"}, clientMutationId:{type:String,index:true,sparse:true,unique:true} },{timestamps:true});
LedgerSchema.index({customer:1,createdAt:-1});
export default mongoose.models.LedgerTransaction || mongoose.model("LedgerTransaction",LedgerSchema);
