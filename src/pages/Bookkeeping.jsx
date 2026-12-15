import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Button,
  Form,
  Modal,
  Spinner,
} from "react-bootstrap";
import { supabase } from "../lib/supabaseClient";
import "./Bookkeeping.css";

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatQuantity(quantity) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(Number(quantity));
}

function productLabel(isPremium) {
  return isPremium ? "Premium" : "Standar";
}

function getEditorForm(type, date, item) {
  if (type === "customer") {
    return { name: item?.name || "" };
  }

  if (type === "order") {
    return {
      customer_id: item?.customer_id ? String(item.customer_id) : "",
      date: item?.order_date || date,
      quantity: item?.quantity ?? "",
      product_type: item?.product_type ? "premium" : "standard",
      is_complete: item?.is_complete ?? false,
    };
  }

  return {
    date: item?.production_date || date,
    quantity: item?.quantity ?? "",
    product_type: item?.product_type ? "premium" : "standard",
    is_complete: item?.is_complete ?? false,
  };
}

export default function Bookkeeping() {
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [activeDay, setActiveDay] = useState(() => new Date().getDate());
  const activeDayRef = useRef(activeDay);
  const carouselRef = useRef(null);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productions, setProductions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [editor, setEditor] = useState(null);
  const [formData, setFormData] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showCustomers, setShowCustomers] = useState(false);
  const [customerError, setCustomerError] = useState("");
  const [accessResult, setAccessResult] = useState(null);

  const requestedAccessId = new URLSearchParams(window.location.search).get("id") || "";
  const hasValidRequestedId = /^\d{32}$/.test(requestedAccessId);
  const accessResultMatchesUrl = accessResult?.id === requestedAccessId;
  const accessChecking = hasValidRequestedId && !accessResultMatchesUrl;
  const accessError = accessResultMatchesUrl ? accessResult.error : "";
  const canEdit = accessResultMatchesUrl && accessResult.allowed;

  const monthStart = toDateKey(month);
  const monthEnd = toDateKey(
    new Date(month.getFullYear(), month.getMonth() + 1, 0),
  );
  const monthTitle = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(month);
  const todayKey = toDateKey(new Date());

  const calendarDays = useMemo(() => {
    const count = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0,
    ).getDate();
    return Array.from({ length: count }, (_, index) => index + 1);
  }, [month]);

  useEffect(() => {
    let active = true;

    if (!hasValidRequestedId) return undefined;
    supabase
      .rpc("validate_owner_access", { p_access_id: requestedAccessId })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAccessResult({
            id: requestedAccessId,
            allowed: false,
            error: `Gagal memeriksa akses: ${error.message}`,
          });
          return;
        }
        setAccessResult({
          id: requestedAccessId,
          allowed: data === true,
          error: "",
        });
      })
      .catch((error) => {
        if (!active) return;
        setAccessResult({
          id: requestedAccessId,
          allowed: false,
          error: `Gagal memeriksa akses: ${error.message || "Terjadi kesalahan."}`,
        });
      });

    return () => {
      active = false;
    };
  }, [hasValidRequestedId, requestedAccessId]);

  useEffect(() => {
    let active = true;

    async function loadBookkeeping() {
      setLoading(true);
      setLoadError("");
      setCustomers([]);
      setOrders([]);
      setProductions([]);

      try {
        const [customerResult, orderResult, productionResult] = await Promise.all([
          supabase.from("customers").select("id, name").order("name"),
          supabase
            .from("orders")
            .select("id, customer_id, order_date, quantity, product_type, is_complete")
            .gte("order_date", monthStart)
            .lte("order_date", monthEnd)
            .order("order_date"),
          supabase
            .from("productions")
            .select("id, production_date, quantity, product_type, is_complete")
            .gte("production_date", monthStart)
            .lte("production_date", monthEnd)
            .order("production_date"),
        ]);

        if (!active) return;

        const failures = [
          customerResult.error,
          orderResult.error,
          productionResult.error,
        ].filter(Boolean);

        if (failures.length > 0) {
          setLoadError(
            `Gagal memuat data: ${failures.map((error) => error.message).join("; ")}`,
          );
        } else {
          setCustomers(customerResult.data || []);
          setOrders(orderResult.data || []);
          setProductions(productionResult.data || []);
        }
      } catch (error) {
        if (active) {
          setLoadError(
            `Gagal memuat data: ${error.message || "Terjadi kesalahan."}`,
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBookkeeping();
    return () => {
      active = false;
    };
  }, [monthStart, monthEnd, reloadKey]);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (loading || !carousel) return;

    const targetDay = Math.max(
      1,
      Math.min(activeDayRef.current, calendarDays.length),
    );
    carousel.scrollTo({
      left: carousel.clientWidth * (targetDay - 1),
      behavior: "auto",
    });
  }, [monthStart, loading, calendarDays.length]);

  function changeMonth(offset) {
    const nextMonth = new Date(
      month.getFullYear(),
      month.getMonth() + offset,
      1,
    );
    const today = new Date();
    const isTodayMonth =
      nextMonth.getFullYear() === today.getFullYear() &&
      nextMonth.getMonth() === today.getMonth();
    const targetDay = isTodayMonth ? today.getDate() : 1;
    setMonth(nextMonth);
    activeDayRef.current = targetDay;
    setActiveDay(targetDay);
  }

  function scrollToDay(day, behavior = "smooth") {
    const carousel = carouselRef.current;
    const slide = carousel?.querySelector(`[data-day="${day}"]`);
    if (!carousel || !slide) return;

    const offset =
      slide.getBoundingClientRect().left -
      carousel.getBoundingClientRect().left;
    carousel.scrollTo({
      left: carousel.scrollLeft + offset,
      behavior,
    });
  }

  function navigateToDay(day) {
    const boundedDay = Math.max(1, Math.min(day, calendarDays.length));
    activeDayRef.current = boundedDay;
    setActiveDay(boundedDay);
    scrollToDay(boundedDay);
  }

  function handleCarouselScroll(event) {
    const carousel = event.currentTarget;
    if (!carousel.clientWidth) return;

    const day = Math.max(
      1,
      Math.min(
        calendarDays.length,
        Math.round(carousel.scrollLeft / carousel.clientWidth) + 1,
      ),
    );
    activeDayRef.current = day;
    setActiveDay((currentDay) => (currentDay === day ? currentDay : day));
  }

  function navigateToToday() {
    const today = new Date();
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    activeDayRef.current = today.getDate();
    setActiveDay(today.getDate());
    window.requestAnimationFrame(() => scrollToDay(today.getDate()));
  }

  function openEditor(type, date = toDateKey(new Date()), item = null) {
    if (type === "customer") {
      setShowCustomers(false);
      setCustomerError("");
    }
    setFormData(getEditorForm(type, date, item));
    setFormError("");
    setEditor({ type, item });
  }

  async function saveRecord(event) {
    event.preventDefault();
    if (!canEdit || !editor) return;

    setSaving(true);
    setFormError("");
    let entity;
    let values;

    if (editor.type === "customer") {
      entity = "customer";
      values = { name: formData.name.trim() };
    } else {
      const isPremium = formData.product_type === "premium";
      const quantity = Number(formData.quantity);
      if (!Number.isFinite(quantity) || quantity <= 0) {
        setFormError("Jumlah harus lebih besar dari 0.");
        setSaving(false);
        return;
      }

      if (editor.type === "order") {
        entity = "order";
        values = {
          customer_id: formData.customer_id,
          order_date: formData.date,
          quantity,
          product_type: isPremium,
          is_complete: Boolean(formData.is_complete),
        };
      } else {
        entity = "production";
        values = {
          production_date: formData.date,
          quantity,
          product_type: isPremium,
          is_complete: Boolean(formData.is_complete),
        };
      }
    }

    try {
      const { error } = await supabase.rpc("mutate_bookkeeping", {
        p_access_id: requestedAccessId,
        p_entity: entity,
        p_action: editor.item ? "update" : "create",
        p_id: editor.item?.id ?? null,
        p_data: values,
      });

      if (error) {
        setFormError(`Gagal menyimpan: ${error.message}`);
      } else {
        setEditor(null);
        setReloadKey((value) => value + 1);
      }
    } catch (error) {
      setFormError(`Gagal menyimpan: ${error.message || "Terjadi kesalahan."}`);
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(entity, item, label) {
    if (!canEdit) return;
    if (!window.confirm(`Hapus ${label} ini?`)) return;

    let error;
    try {
      ({ error } = await supabase.rpc("mutate_bookkeeping", {
        p_access_id: requestedAccessId,
        p_entity: entity,
        p_action: "delete",
        p_id: item.id,
        p_data: {},
      }));
    } catch (requestError) {
      const message = `Gagal menghapus ${label}: ${requestError.message || "Terjadi kesalahan."}`;
      if (entity === "customer") setCustomerError(message);
      else setLoadError(message);
      return;
    }
    if (error) {
      const message = `Gagal menghapus ${label}: ${error.message}`;
      if (entity === "customer") setCustomerError(message);
      else setLoadError(message);
      return;
    }
    setCustomerError("");
    setLoadError("");
    setReloadKey((value) => value + 1);
  }

  async function toggleStatus(table, item) {
    if (!canEdit) return;
    let error;
    try {
      ({ error } = await supabase.rpc("mutate_bookkeeping", {
        p_access_id: requestedAccessId,
        p_entity: table === "orders" ? "order" : "production",
        p_action: "status",
        p_id: item.id,
        p_data: { is_complete: !item.is_complete },
      }));
    } catch (requestError) {
      setLoadError(
        `Gagal memperbarui status: ${requestError.message || "Terjadi kesalahan."}`,
      );
      return;
    }

    if (error) {
      setLoadError(`Gagal memperbarui status: ${error.message}`);
      return;
    }
    setLoadError("");
    setReloadKey((value) => value + 1);
  }

  function getCustomerName(customerId) {
    return (
      customers.find((customer) => String(customer.id) === String(customerId))
        ?.name || "Pelanggan dihapus"
    );
  }

  function renderRecordActions(type, item) {
    if (!canEdit) return null;
    const entity = type === "order" ? "order" : "production";
    const label = type === "order" ? "order" : "produksi";

    return (
      <span className="record-actions">
        <button
          type="button"
          className="text-button"
          aria-label={`Edit ${label}`}
          onClick={() => openEditor(type, undefined, item)}
        >
          Edit
        </button>
        <button
          type="button"
          className="text-button text-button-danger"
          aria-label={`Hapus ${label}`}
          onClick={() => deleteRecord(entity, item, label)}
        >
          Hapus
        </button>
      </span>
    );
  }

  function renderOrder(order) {
    return (
      <div className="record-row" key={order.id}>
        <Form.Check
          type="checkbox"
          checked={order.is_complete}
          disabled={!canEdit}
          onChange={() => toggleStatus("orders", order)}
          aria-label={`Tandai order ${getCustomerName(order.customer_id)} selesai`}
        />
        <div className="record-copy">
          <strong>{getCustomerName(order.customer_id)}</strong>
          <span>
            {formatQuantity(order.quantity)} · {productLabel(order.product_type)}
          </span>
          {renderRecordActions("order", order)}
        </div>
      </div>
    );
  }

  function renderProduction(production) {
    return (
      <div className="record-row" key={production.id}>
        <Form.Check
          type="checkbox"
          checked={production.is_complete}
          disabled={!canEdit}
          onChange={() =>
            toggleStatus("productions", production)
          }
          aria-label={`Tandai produksi ${formatQuantity(production.quantity)} selesai`}
        />
        <div className="record-copy">
          <strong>
            {formatQuantity(production.quantity)} ·{" "}
            {productLabel(production.product_type)}
          </strong>
          <span>{production.is_complete ? "Selesai" : "Belum selesai"}</span>
          {renderRecordActions("production", production)}
        </div>
      </div>
    );
  }

  function renderEditorFields() {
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

  const editorTitle = editor
    ? `${editor.item ? "Edit" : "Tambah"} ${
        editor.type === "customer"
          ? "Pelanggan"
          : editor.type === "order"
            ? "Order"
            : "Produksi"
      }`
    : "";

  return (
    <main className="bookkeeping-app">
      <header className="app-header">
        <div>
          <p className="eyebrow">PEMBUKUAN HARIAN</p>
          <h1>Tahu Bakso Crown</h1>
          <p className="header-subtitle">Catatan order dan produksi</p>
        </div>
        <div className="header-actions">
          <Button
            variant="outline-primary"
            onClick={() => {
              setCustomerError("");
              setShowCustomers(true);
            }}
          >
            Pelanggan <span className="customer-count">{customers.length}</span>
          </Button>
          {canEdit && (
            <Button
              variant="primary"
              onClick={() => openEditor("customer")}
            >
              + Pelanggan baru
            </Button>
          )}
        </div>
      </header>

      {!canEdit && (
        <Alert
          variant={accessError ? "warning" : "info"}
          className="access-notice"
        >
          {accessChecking
            ? "Memeriksa akses pemilik..."
            : accessError ||
              (hasValidRequestedId
                ? "Mode baca saja. ID tidak sesuai atau akses pemilik belum dikonfigurasi."
                : "Mode baca saja. ID pemilik 32 digit dapat disertakan pada URL untuk mengubah data.")}
        </Alert>
      )}

      {loadError && (
        <Alert variant="danger" dismissible onClose={() => setLoadError("")}>
          {loadError}
        </Alert>
      )}

      <section className="calendar-toolbar" aria-label="Navigasi kalender">
        <div className="month-navigation">
          <Button
            variant="light"
            aria-label="Bulan sebelumnya"
            onClick={() => changeMonth(-1)}
          >
            ‹
          </Button>
          <h2>{monthTitle}</h2>
          <Button
            variant="light"
            aria-label="Bulan berikutnya"
            onClick={() => changeMonth(1)}
          >
            ›
          </Button>
        </div>
        <div className="carousel-navigation" aria-label="Navigasi tanggal">
          <Button
            variant="light"
            aria-label="Tanggal sebelumnya"
            disabled={activeDay <= 1}
            onClick={() => navigateToDay(activeDay - 1)}
          >
            ‹
          </Button>
          <span className="day-position">
            Tanggal {activeDay} dari {calendarDays.length}
          </span>
          <Button
            variant="light"
            aria-label="Tanggal berikutnya"
            disabled={activeDay >= calendarDays.length}
            onClick={() => navigateToDay(activeDay + 1)}
          >
            ›
          </Button>
        </div>
        <Button variant="outline-secondary" onClick={navigateToToday}>
          Hari ini
        </Button>
      </section>

      {loading ? (
        <div className="loading-state">
          <Spinner animation="border" role="status" />
          <span>Memuat pembukuan...</span>
        </div>
      ) : (
        <div
          className="calendar-scroll"
          role="region"
          aria-roledescription="carousel"
          aria-label={`Kalender ${monthTitle}`}
          tabIndex={0}
          ref={carouselRef}
          onScroll={handleCarouselScroll}
        >
          <div className="calendar-track">
            {calendarDays.map((day) => {
              const date = toDateKey(
                new Date(month.getFullYear(), month.getMonth(), day),
              );
              const dayOrders = orders.filter(
                (order) => order.order_date === date,
              );
              const dayProductions = productions.filter(
                (production) => production.production_date === date,
              );

              return (
                <article
                  className={`calendar-day${date === todayKey ? " is-today" : ""}`}
                  key={date}
                  data-day={day}
                  aria-roledescription="slide"
                  aria-label={`Tanggal ${day} dari ${calendarDays.length}`}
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
                          onClick={() => openEditor("order", date)}
                        >
                          + Tambah
                        </button>
                      )}
                    </div>
                    <div className="day-records">
                      {dayOrders.length ? (
                        dayOrders.map(renderOrder)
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
                          onClick={() => openEditor("production", date)}
                        >
                          + Tambah
                        </button>
                      )}
                    </div>
                    <div className="day-records">
                      {dayProductions.length ? (
                        dayProductions.map(renderProduction)
                      ) : (
                        <span className="empty-note">Belum ada produksi</span>
                      )}
                    </div>
                  </section>
                </article>
              );
            })}
          </div>
        </div>
      )}

      <Modal show={Boolean(editor)} onHide={() => setEditor(null)} centered>
        <Form onSubmit={saveRecord}>
          <Modal.Header closeButton>
            <Modal.Title>{editorTitle}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            {editor && renderEditorFields()}
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="light"
              onClick={() => setEditor(null)}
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

      <Modal
        show={showCustomers}
        onHide={() => setShowCustomers(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Daftar pelanggan</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {customerError && (
            <Alert
              variant="danger"
              dismissible
              onClose={() => setCustomerError("")}
            >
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
                        onClick={() => openEditor("customer", undefined, customer)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-button text-button-danger"
                        onClick={() =>
                          deleteRecord("customer", customer, "pelanggan")
                        }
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
            <Button
              variant="primary"
              onClick={() => openEditor("customer")}
            >
              + Pelanggan baru
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </main>
  );
}
