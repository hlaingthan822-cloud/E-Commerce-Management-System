"use client";
import { useState, type ReactNode } from "react";
import HeaderBar from "./header-bar";
import SideMenu from "./side-menu";
export default function AppLayout({children}:{children:ReactNode}) {
 const [menuOpen,setMenuOpen]=useState(false);
 return <><HeaderBar onMenuClick={()=>setMenuOpen(true)}/><SideMenu open={menuOpen} onClose={()=>setMenuOpen(false)}/><main className="ml-0 mt-[70px] min-h-[calc(100vh-70px)] w-full p-4 sm:p-6 md:ml-64 md:w-[calc(100%-16rem)] md:p-8">{children}</main></>;
}