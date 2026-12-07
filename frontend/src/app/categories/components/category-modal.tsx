import type { ReactNode } from "react";
import Modal from "../../../components/ui/modal";
export default function CategoryModal({open,onClose,children}:{open:boolean;onClose:()=>void;children:ReactNode}) { return <Modal open={open} title="Category / Promotion" onClose={onClose}>{children}</Modal>; }