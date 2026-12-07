import type { HTMLAttributes } from "react";
export default function Badge({ children, className="", ...props }: HTMLAttributes<HTMLSpanElement>) {
 return <span {...props} className={`inline-flex rounded-full bg-[#eee9f7] px-3 py-1 text-xs font-medium text-[#70558f] ${className}`}>{children}</span>;
}