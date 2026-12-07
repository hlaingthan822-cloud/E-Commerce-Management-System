import type { ButtonHTMLAttributes } from "react";
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" };
export default function Button({ variant="primary", className="", ...props }: Props) {
 const styles = variant==="primary" ? "bg-[#8271a5] text-white hover:bg-[#70608f]" : variant==="danger" ? "bg-red-600 text-white hover:bg-red-700" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50";
 return <button {...props} className={`rounded-lg px-4 py-2 text-sm font-medium transition ${styles} ${className}`} />;
}