import Modal from "../../../components/ui/modal";
import type { ReactNode } from "react";
export default function ProductModal({open,onClose,children}:{open:boolean;onClose:()=>void;children:ReactNode}) { return <Modal open={open} title="Product" onClose={onClose}>{children}</Modal>; }