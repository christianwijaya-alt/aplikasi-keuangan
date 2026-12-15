import { Form } from "react-bootstrap";
import { formatQuantity, productLabel } from "../../utils/bookkeeping";

export default function RecordRow({
  type,
  item,
  customerName,
  canEdit,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const isOrder = type === "order";
  const label = isOrder ? "order" : "produksi";
  const quantity = formatQuantity(item.quantity);

  return (
    <div className="record-row" key={item.id}>
      <Form.Check
        type="checkbox"
        checked={item.is_complete}
        disabled={!canEdit}
        onChange={() => onToggleStatus(item)}
        aria-label={
          isOrder
            ? `Tandai order ${customerName} selesai`
            : `Tandai produksi ${quantity} selesai`
        }
      />
      <div className="record-copy">
        <strong>
          {isOrder
            ? customerName
            : `${quantity} · ${productLabel(item.product_type)}`}
        </strong>
        <span>
          {isOrder
            ? `${quantity} · ${productLabel(item.product_type)}`
            : item.is_complete
              ? "Selesai"
              : "Belum selesai"}
        </span>
        {canEdit && (
          <span className="record-actions">
            <button
              type="button"
              className="text-button"
              aria-label={`Edit ${label}`}
              onClick={() => onEdit(item)}
            >
              Edit
            </button>
            <button
              type="button"
              className="text-button text-button-danger"
              aria-label={`Hapus ${label}`}
              onClick={() => onDelete(item, label)}
            >
              Hapus
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
