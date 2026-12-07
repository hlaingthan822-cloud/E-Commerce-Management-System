"use client";
import { Menu, UserCircle } from "lucide-react";
export default function HeaderBar({onMenuClick}:{onMenuClick:()=>void}) {
 return <header className="fixed top-0 z-30 flex h-[70px] w-full items-center justify-between border-b bg-white px-5 md:px-8">
 <div className="flex items-center gap-3"><button onClick={onMenuClick} className="rounded-lg p-2 hover:bg-gray-100 md:hidden" aria-label="Open menu"><Menu/></button><h1 className="text-2xl font-bold tracking-tight text-[#8271a5]">ShopSphere</h1></div>
 <div className="flex items-center gap-3"><span className="text-sm font-medium">My Shop</span><UserCircle size={32} className="text-[#aaa3bd]"/></div></header>;
}