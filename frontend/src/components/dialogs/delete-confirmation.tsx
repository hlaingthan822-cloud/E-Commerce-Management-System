import Modal from "../ui/modal";

type DeleteConfirmationProps = {
  open: boolean;
  itemName?: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteConfirmation({
  open,
  itemName = "this item",
  onCancel,
  onConfirm,
}: DeleteConfirmationProps) {
  return (
    <Modal open={open} title="Confirm deletion" onClose={onCancel}>
      <p className="text-sm text-gray-600">
        Are you sure you want to delete {itemName}? This action cannot be undone.
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-lg bg-[#8271a5] px-4 py-2 text-sm font-medium text-white hover:bg-[#70608f]"
        >
          Delete
        </button>
      </div>
    </Modal>
  );
}
