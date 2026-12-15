import { Button } from "react-bootstrap";

export default function BookkeepingHeader({
  customerCount,
  canEdit,
  onShowCustomers,
  onAddCustomer,
}) {
  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">PEMBUKUAN HARIAN</p>
        <h1>Tahu Bakso Crown</h1>
        <p className="header-subtitle">Catatan order dan produksi</p>
      </div>
      <div className="header-actions">
        <Button variant="outline-primary" onClick={onShowCustomers}>
          Pelanggan <span className="customer-count">{customerCount}</span>
        </Button>
        {canEdit && (
          <Button variant="primary" onClick={onAddCustomer}>
            + Pelanggan baru
          </Button>
        )}
      </div>
    </header>
  );
}
