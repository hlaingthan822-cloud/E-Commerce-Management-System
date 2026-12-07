import type { ReactNode } from "react";
import AppLayout from "../components/layout/app-layout";
import "./globals.css";
export const metadata={title:"ShopSphere Admin",description:"E-Commerce Management Dashboard"};
export default function RootLayout({children}:{children:ReactNode}) {
 return <html lang="en"><body className="bg-[#edf0f5] text-gray-900"><AppLayout>{children}</AppLayout></body></html>;
}
