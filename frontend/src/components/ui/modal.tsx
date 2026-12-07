import type { ReactNode } from "react";
import { X } from "lucide-react";
export default function Modal({ open, title, onClose, children }: { open:boolean; title:string; onClose:()=>void; children:ReactNode }) {
 if (!open) return null;
 return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onMouseDown={e=>{if(e.target===e.currentTarget) onClose();}}>
  <section role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
   <header className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold">{title}</h2><button type="button" onClick={onClose} aria-label="Close"><X size={20}/></button></header>{children}
  </section>
 </div>;
}