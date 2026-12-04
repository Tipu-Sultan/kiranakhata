import "./globals.css";
import { PWARegister } from "@/components/PWARegister";
export const metadata={title:"Kirana Khata | Billing & Udhaar",description:"Kirana store billing, inventory and customer ledger",manifest:"/manifest.webmanifest",applicationName:"Kirana Khata",appleWebApp:{capable:true,statusBarStyle:"default",title:"Kirana Khata"},icons:{icon:"/icon.svg",apple:"/icon.svg"}};
export const viewport={themeColor:"#16794b",width:"device-width",initialScale:1,viewportFit:"cover"};
export default function RootLayout({children}){return <html lang="en"><body><PWARegister/>{children}</body></html>}
