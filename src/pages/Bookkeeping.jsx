import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Spinner } from "react-bootstrap";
import AccessNotice from "../components/bookkeeping/AccessNotice";
import BookkeepingEditorModal from "../components/bookkeeping/BookkeepingEditorModal";
import BookkeepingHeader from "../components/bookkeeping/BookkeepingHeader";
import CalendarToolbar from "../components/bookkeeping/CalendarToolbar";
import CalendarView from "../components/bookkeeping/CalendarView";
import CustomerListModal from "../components/bookkeeping/CustomerListModal";
import { useBookkeepingData } from "../hooks/useBookkeepingData";
import { useOwnerAccess } from "../hooks/useOwnerAccess";
import { mutateBookkeeping } from "../services/bookkeepingService";
import {
  getEditorForm,
  getSlidesPerView,
  toDateKey,
} from "../utils/bookkeeping";
import "./Bookkeeping.css";

export default function Bookkeeping() {
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [slidesPerView, setSlidesPerView] = useState(() =>
    getSlidesPerView(window.innerWidth),
  );
  const [activeDay, setActiveDay] = useState(() => new Date().getDate());
  const activeDayRef = useRef(activeDay);
  const carouselRef = useRef(null);
  const [editor, setEditor] = useState(null);
  const [formData, setFormData] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showCustomers, setShowCustomers] = useState(false);
  const [customerError, setCustomerError] = useState("");

  const {
    requestedAccessId,
    hasValidRequestedId,
    accessChecking,
    accessError,
    canEdit,
  } = useOwnerAccess();

  const monthStart = toDateKey(month);
  const monthEnd = toDateKey(
    new Date(month.getFullYear(), month.getMonth() + 1, 0),
  );
  const {
    customers,
    orders,
    productions,
    loading,
    loadError,
    setLoadError,
    reload,
  } = useBookkeepingData(monthStart, monthEnd);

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

  const calendarGridDays = useMemo(() => {
    const firstWeekday = new Date(
      month.getFullYear(),
      month.getMonth(),
      1,
    ).getDay();
    const days = [...Array(firstWeekday).fill(null), ...calendarDays];

    while (days.length % 7 !== 0) days.push(null);
    return days;
  }, [calendarDays, month]);

  const maxCarouselStartDay = Math.max(
    1,
    calendarDays.length - slidesPerView + 1,
  );
  const carouselStartDay = Math.min(activeDay, maxCarouselStartDay);
  const carouselEndDay = Math.min(
    calendarDays.length,
    carouselStartDay + slidesPerView - 1,
  );

  useEffect(() => {
    function updateSlidesPerView() {
      const nextSlidesPerView = getSlidesPerView(window.innerWidth);
      const maxStartDay = Math.max(
        1,
        calendarDays.length - nextSlidesPerView + 1,
      );
      const nextActiveDay = Math.min(activeDayRef.current, maxStartDay);

      activeDayRef.current = nextActiveDay;
      setSlidesPerView(nextSlidesPerView);
      setActiveDay((currentDay) =>
        currentDay === nextActiveDay ? currentDay : nextActiveDay,
      );
    }

    window.addEventListener("resize", updateSlidesPerView);
    return () => window.removeEventListener("resize", updateSlidesPerView);
  }, [calendarDays.length]);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (loading || !carousel || !carousel.clientWidth) return;

    const targetDay = Math.max(
      1,
      Math.min(activeDayRef.current, maxCarouselStartDay),
    );
    const targetSlide = carousel.querySelector(`[data-day="${targetDay}"]`);
    if (!targetSlide) return;

    const offset =
      targetSlide.getBoundingClientRect().left -
      carousel.getBoundingClientRect().left;
    carousel.scrollTo({
      left: carousel.scrollLeft + offset,
      behavior: "auto",
    });
  }, [monthStart, loading, maxCarouselStartDay, slidesPerView]);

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
    const nextMonthDays = new Date(
      nextMonth.getFullYear(),
      nextMonth.getMonth() + 1,
      0,
    ).getDate();
    const nextMonthMaxStart = Math.max(
      1,
      nextMonthDays - slidesPerView + 1,
    );
    const targetDay = isTodayMonth
      ? Math.min(today.getDate(), nextMonthMaxStart)
      : 1;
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
    const boundedDay = Math.max(1, Math.min(day, maxCarouselStartDay));
    activeDayRef.current = boundedDay;
    setActiveDay(boundedDay);
    scrollToDay(boundedDay);
  }

  function handleCarouselScroll(event) {
    const carousel = event.currentTarget;
    const track = carousel.querySelector(".calendar-track");
    const firstSlide = track?.querySelector(".calendar-day");
    if (!carousel.clientWidth || !track || !firstSlide) return;

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const slideStep = firstSlide.getBoundingClientRect().width + gap;
    if (!slideStep) return;

    const day = Math.max(
      1,
      Math.min(
        maxCarouselStartDay,
        Math.round(carousel.scrollLeft / slideStep) + 1,
      ),
    );
    activeDayRef.current = day;
    setActiveDay((currentDay) => (currentDay === day ? currentDay : day));
  }

  function navigateToToday() {
    const today = new Date();
    const todayMonthDays = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0,
    ).getDate();
    const todayMaxStartDay = Math.max(
      1,
      todayMonthDays - slidesPerView + 1,
    );
    const todayStartDay = Math.max(
      1,
      Math.min(today.getDate(), todayMaxStartDay),
    );
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    activeDayRef.current = todayStartDay;
    setActiveDay(todayStartDay);
    window.requestAnimationFrame(() => scrollToDay(todayStartDay));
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
      await mutateBookkeeping({
        accessId: requestedAccessId,
        entity,
        action: editor.item ? "update" : "create",
        id: editor.item?.id ?? null,
        data: values,
      });
      setEditor(null);
      reload();
    } catch (error) {
      setFormError(`Gagal menyimpan: ${error.message || "Terjadi kesalahan."}`);
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(entity, item, label) {
    if (!canEdit) return;
    if (!window.confirm(`Hapus ${label} ini?`)) return;

    try {
      await mutateBookkeeping({
        accessId: requestedAccessId,
        entity,
        action: "delete",
        id: item.id,
        data: {},
      });
    } catch (error) {
      const message = `Gagal menghapus ${label}: ${error.message || "Terjadi kesalahan."}`;
      if (entity === "customer") setCustomerError(message);
      else setLoadError(message);
      return;
    }

    setCustomerError("");
    setLoadError("");
    reload();
  }

  async function toggleStatus(table, item) {
    if (!canEdit) return;

    try {
      await mutateBookkeeping({
        accessId: requestedAccessId,
        entity: table === "orders" ? "order" : "production",
        action: "status",
        id: item.id,
        data: { is_complete: !item.is_complete },
      });
    } catch (error) {
      setLoadError(
        `Gagal memperbarui status: ${error.message || "Terjadi kesalahan."}`,
      );
      return;
    }

    setLoadError("");
    reload();
  }

  function showCustomerList() {
    setCustomerError("");
    setShowCustomers(true);
  }

  return (
    <main className="bookkeeping-app">
      <BookkeepingHeader
        customerCount={customers.length}
        canEdit={canEdit}
        onShowCustomers={showCustomerList}
        onAddCustomer={() => openEditor("customer")}
      />

      {!canEdit && (
        <AccessNotice
          accessChecking={accessChecking}
          accessError={accessError}
          hasValidRequestedId={hasValidRequestedId}
        />
      )}

      {loadError && (
        <Alert variant="danger" dismissible onClose={() => setLoadError("")}>
          {loadError}
        </Alert>
      )}

      <CalendarToolbar
        monthTitle={monthTitle}
        onChangeMonth={changeMonth}
        carouselStartDay={carouselStartDay}
        carouselEndDay={carouselEndDay}
        calendarDayCount={calendarDays.length}
        maxCarouselStartDay={maxCarouselStartDay}
        activeDay={activeDay}
        onNavigateToDay={navigateToDay}
        onNavigateToToday={navigateToToday}
      />

      {loading ? (
        <div className="loading-state">
          <Spinner animation="border" role="status" />
          <span>Memuat pembukuan...</span>
        </div>
      ) : (
        <CalendarView
          month={month}
          monthTitle={monthTitle}
          monthStart={monthStart}
          calendarDays={calendarDays}
          calendarGridDays={calendarGridDays}
          todayKey={todayKey}
          orders={orders}
          productions={productions}
          customers={customers}
          canEdit={canEdit}
          loading={loading}
          carouselRef={carouselRef}
          onCarouselScroll={handleCarouselScroll}
          onAddRecord={openEditor}
          onToggleStatus={toggleStatus}
          onEditRecord={(type, item) => openEditor(type, undefined, item)}
          onDeleteRecord={deleteRecord}
        />
      )}

      <BookkeepingEditorModal
        editor={editor}
        customers={customers}
        formData={formData}
        setFormData={setFormData}
        formError={formError}
        saving={saving}
        canEdit={canEdit}
        onSubmit={saveRecord}
        onHide={() => setEditor(null)}
      />

      <CustomerListModal
        show={showCustomers}
        customers={customers}
        canEdit={canEdit}
        customerError={customerError}
        onHide={() => setShowCustomers(false)}
        onClearError={() => setCustomerError("")}
        onAdd={() => openEditor("customer")}
        onEdit={(customer) => openEditor("customer", undefined, customer)}
        onDelete={(customer) =>
          deleteRecord("customer", customer, "pelanggan")
        }
      />
    </main>
  );
}
