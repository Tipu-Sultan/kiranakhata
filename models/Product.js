import mongoose from "mongoose";
const ProductSchema = new mongoose.Schema({ name:{type:String,required:true,trim:true,index:true}, barcode:{type:String,trim:true,sparse:true,unique:true}, price:{type:Number,required:true,min:0}, unit:{type:String,enum:["kg","g","pcs","packet","litre","ml","dozen"],default:"pcs"}, stock:{type:Number,min:0,default:null}, lowStockAt:{type:Number,min:0,default:0}, active:{type:Boolean,default:true} },{timestamps:true});
ProductSchema.index({name:"text",barcode:1});
export default mongoose.models.Product || mongoose.model("Product",ProductSchema);
