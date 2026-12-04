"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { Camera, CameraOff } from "lucide-react";
export default function Scanner({onScan}) {
 const videoRef=useRef(null),readerRef=useRef(null),controlsRef=useRef(null),streamRef=useRef(null),mountedRef=useRef(true),busyRef=useRef(false),generationRef=useRef(0);
 const [active,setActive]=useState(false),[error,setError]=useState("");
 const releaseCamera=useCallback(()=>{
   generationRef.current+=1;
   try{controlsRef.current?.stop()}catch{}
   controlsRef.current=null;
   try{readerRef.current?.reset()}catch{}
   readerRef.current=null;
   const video=videoRef.current;
   const stream=streamRef.current||video?.srcObject;
   if(stream?.getTracks)stream.getTracks().forEach(track=>{try{track.stop()}catch{}});
   streamRef.current=null;
   if(video){try{video.pause()}catch{};video.srcObject=null;}
   busyRef.current=false;
   if(mountedRef.current)setActive(false);
 },[]);
 useEffect(()=>{mountedRef.current=true;const visibility=()=>{if(document.hidden)releaseCamera()};document.addEventListener("visibilitychange",visibility);return()=>{mountedRef.current=false;document.removeEventListener("visibilitychange",visibility);releaseCamera()}},[releaseCamera]);
 async function start(){setError("");if(!navigator.mediaDevices?.getUserMedia){setError("Camera access is unavailable. Use a USB/Bluetooth scanner or enter the barcode.");return}
  const generation=++generationRef.current;
  try{
   const reader=new BrowserMultiFormatReader();readerRef.current=reader;setActive(true);
   const controls=await reader.decodeFromVideoDevice(undefined,videoRef.current,(result)=>{if(result&&!busyRef.current){busyRef.current=true;const text=result.getText();releaseCamera();Promise.resolve(onScan?.(text)).catch(e=>{if(mountedRef.current)setError(e?.message||"Could not process scanned code")})}});
   if(!mountedRef.current||generation!==generationRef.current){try{controls.stop()}catch{};const stream=videoRef.current?.srcObject;if(stream?.getTracks)stream.getTracks().forEach(t=>t.stop());return;}
   controlsRef.current=controls;streamRef.current=videoRef.current?.srcObject||null;
  }catch(e){releaseCamera();if(mountedRef.current)setError(e?.message||"Camera unavailable. Check browser permission or use a hardware scanner.");}
 }
 return <div className="panel p-4"><div className="flex items-center justify-between gap-3"><div><b>Barcode / QR scanner</b><p className="text-xs muted mt-1">Camera scan or USB/Bluetooth scanner input</p></div><button type="button" className="btn btn-soft" onClick={active?releaseCamera:start}>{active?<><CameraOff size={16}/> Stop camera</>:<><Camera size={16}/> Start scan</>}</button></div>{active&&<video ref={videoRef} className="w-full mt-3 rounded-xl bg-black max-h-56 object-cover" muted playsInline autoPlay/>}{error&&<p role="alert" className="text-xs text-red-600 mt-2">{error}</p>}</div>
}
