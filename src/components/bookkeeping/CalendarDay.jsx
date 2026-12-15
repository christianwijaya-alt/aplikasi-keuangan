import RecordRow from "./RecordRow";
import { toDateKey } from "../../utils/bookkeeping";

export default function CalendarDay({
  day,
  month,
  todayKey,
  calendarDayCount,
  orders,
  productions,
  customers,
  canEdit,
  onAddRecord,
  onToggleStatus,
  onEditRecord,
  onDeleteRecord,
}) {
  const date = toDateKey(new Date(month.getFullYear(), month.getMonth(), day));
  const dayOrders = orders.filter((order) => order.order_date === date);
  const dayProductions = productions.filter(
    (production) => production.production_date === date,
  );

  function getCustomerName(customerId) {
    return (
      customers.find((customer) => String(customer.id) === String(customerId))
        ?.name || "Pelanggan dihapus"
    );
  }

  return (
    <article
      className={`calendar-day${date === todayKey ? " is-today" : ""}`}
      data-day={day}
      aria-roledescription="slide"
      aria-label={`Tanggal ${day} dari ${calendarDayCount}`}
    >
      <div className="day-heading">
        <span className="day-number">{day}</span>
        {date === todayKey && <span className="today-label">Hari ini</span>}
      </div>
      <section className="day-section">
        <div className="section-heading">
          <h3>Order</h3>
          {canEdit && (
            <button
              type="button"
              className="add-link"
              onClick={() => onAddRecord("order", date)}
            >
              + Tambah
            </button>
          )}
        </div>
        <div className="day-records">
          {dayOrders.length ? (
            dayOrders.map((order) => (
              <RecordRow
                key={order.id}
                type="order"
                item={order}
                customerName={getCustomerName(order.customer_id)}
                canEdit={canEdit}
                onToggleStatus={() => onToggleStatus("orders", order)}
                onEdit={(item) => onEditRecord("order", item)}
                onDelete={(item, label) =>
                  onDeleteRecord("order", item, label)
                }
              />
            ))
          ) : (
            <span className="empty-note">Belum ada order</span>
          )}
        </div>
      </section>
      <section className="day-section production-section">
        <div className="section-heading">
          <h3>Produksi</h3>
          {canEdit && (
            <button
              type="button"
              className="add-link"
              onClick={() => onAddRecord("production", date)}
            >
              + Tambah
            </button>
          )}
        </div>
        <div className="day-records">
          {dayProductions.length ? (
            dayProductions.map((production) => (
              <RecordRow
                key={production.id}
                type="production"
                item={production}
                canEdit={canEdit}
                onToggleStatus={() => onToggleStatus("productions", production)}
                onEdit={(item) => onEditRecord("production", item)}
                onDelete={(item, label) =>
                  onDeleteRecord("production", item, label)
                }
              />
            ))
          ) : (
            <span className="empty-note">Belum ada produksi</span>
          )}
        </div>
      </section>
    </article>
  );
}
