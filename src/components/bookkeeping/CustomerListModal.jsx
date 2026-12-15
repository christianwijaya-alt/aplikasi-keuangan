import { Alert, Button, Modal } from "react-bootstrap";

export default function CustomerListModal({
  show,
  customers,
  canEdit,
  customerError,
  onHide,
  onClearError,
  onAdd,
  onEdit,
  onDelete,
}) {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Daftar pelanggan</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {customerError && (
          <Alert variant="danger" dismissible onClose={onClearError}>
            {customerError}
          </Alert>
        )}
        {customers.length === 0 ? (
          <p className="empty-note">Belum ada pelanggan.</p>
        ) : (
          <ul className="customer-list">
            {customers.map((customer) => (
              <li key={customer.id}>
                <span>{customer.name}</span>
                {canEdit && (
                  <span className="record-actions">
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => onEdit(customer)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-button text-button-danger"
                      onClick={() => onDelete(customer)}
                    >
                      Hapus
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Modal.Body>
      <Modal.Footer>
        {canEdit && (
          <Button variant="primary" onClick={onAdd}>
            + Pelanggan baru
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
}
