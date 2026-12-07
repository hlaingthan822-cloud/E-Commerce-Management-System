"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Tag, Folder, ShoppingCart, Users, X } from "lucide-react";
const menu=[{name:"Dashboard",href:"/",icon:LayoutDashboard},{name:"Products",href:"/products",icon:Tag},{name:"Categories",href:"/categories",icon:Folder},{name:"Orders",href:"/orders",icon:ShoppingCart},{name:"Customers",href:"/customers",icon:Users}];
export default function SideMenu({open=false,onClose=()=>{}}:{open?:boolean;onClose?:()=>void}) {
 const pathname=usePathname();
 return <>
 {open && <button aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-40 bg-black/40 md:hidden"/>}
 <aside className={`${open?"translate-x-0":"-translate-x-full"} fixed bottom-0 left-0 top-[70px] z-50 w-64 border-r bg-white p-4 transition-transform md:translate-x-0`}>
 <div className="mb-3 flex justify-end md:hidden"><button onClick={onClose} aria-label="Close menu"><X/></button></div>
 <nav className="space-y-2">{menu.map(({name,href,icon:Icon})=>{const active=pathname===href || (href!=="/" && pathname.startsWith(href));return <Link key={href} href={href} onClick={onClose} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${active?"bg-[#eee9f7] text-[#70558f]":"text-gray-600 hover:bg-gray-50"}`}><Icon size={20}/>{name}</Link>})}</nav>
 </aside></>;
}