import type { ReactNode } from "react";
import Modal from "../../../components/ui/modal";
export default function CustomerModal({open,onClose,children}:{open:boolean;onClose:()=>void;children:ReactNode}) { return <Modal open={open} title="Customer" onClose={onClose}>{children}</Modal>; }