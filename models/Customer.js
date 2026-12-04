import mongoose from "mongoose";
const CustomerSchema = new mongoose.Schema({ name:{type:String,required:true,trim:true,index:true}, phone:{type:String,trim:true,default:"",index:true}, address:{type:String,trim:true,default:""}, balanceDue:{type:Number,default:0} },{timestamps:true});
export default mongoose.models.Customer || mongoose.model("Customer",CustomerSchema);
