import type { ReactNode } from "react";
import Modal from "../../../components/ui/modal";
export default function OrderModal({open,onClose,children}:{open:boolean;onClose:()=>void;children:ReactNode}) { return <Modal open={open} title="Order" onClose={onClose}>{children}</Modal>; }