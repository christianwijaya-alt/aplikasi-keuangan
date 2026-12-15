import { Alert, Button, Form, Modal } from "react-bootstrap";

export default function BookkeepingEditorModal({
  editor,
  customers,
  formData,
  setFormData,
  formError,
  saving,
  canEdit,
  onSubmit,
  onHide,
}) {
  const editorTitle = editor
    ? `${editor.item ? "Edit" : "Tambah"} ${
        editor.type === "customer"
          ? "Pelanggan"
          : editor.type === "order"
            ? "Order"
            : "Produksi"
      }`
    : "";

  function renderFields() {
    if (editor.type === "customer") {
      return (
        <Form.Group>
          <Form.Label>Nama pelanggan</Form.Label>
          <Form.Control
            autoFocus
            value={formData.name || ""}
            onChange={(event) =>
              setFormData({ ...formData, name: event.target.value })
            }
            maxLength={120}
            required
            placeholder="Contoh: Toko Berkah"
          />
        </Form.Group>
      );
    }

    return (
      <>
        {editor.type === "order" && (
          <Form.Group className="mb-3">
            <Form.Label>Pelanggan</Form.Label>
            <Form.Select
              value={formData.customer_id || ""}
              onChange={(event) =>
                setFormData({ ...formData, customer_id: event.target.value })
              }
              required
            >
              <option value="">Pilih pelanggan</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        )}
        <Form.Group className="mb-3">
          <Form.Label>Tanggal</Form.Label>
          <Form.Control
            type="date"
            value={formData.date || ""}
            onChange={(event) =>
              setFormData({ ...formData, date: event.target.value })
            }
            required
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Jumlah produk</Form.Label>
          <Form.Control
            type="number"
            min="0.01"
            step="any"
            value={formData.quantity}
            onChange={(event) =>
              setFormData({ ...formData, quantity: event.target.value })
            }
            required
            placeholder="Masukkan jumlah"
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Tipe produk</Form.Label>
          <Form.Select
            value={formData.product_type || "standard"}
            onChange={(event) =>
              setFormData({ ...formData, product_type: event.target.value })
            }
          >
            <option value="standard">Standar</option>
            <option value="premium">Premium</option>
          </Form.Select>
        </Form.Group>
        {editor.item && (
          <Form.Check
            type="switch"
            label="Sudah selesai"
            checked={Boolean(formData.is_complete)}
            onChange={(event) =>
              setFormData({ ...formData, is_complete: event.target.checked })
            }
          />
        )}
      </>
    );
  }

  return (
    <Modal show={Boolean(editor)} onHide={onHide} centered>
      <Form onSubmit={onSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{editorTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {formError && <Alert variant="danger">{formError}</Alert>}
          {editor && renderFields()}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="light"
            onClick={onHide}
            disabled={saving}
          >
            Batal
          </Button>
          <Button type="submit" disabled={saving || !canEdit}>
            {saving ? "Menyimpan..." : "Simpan"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
