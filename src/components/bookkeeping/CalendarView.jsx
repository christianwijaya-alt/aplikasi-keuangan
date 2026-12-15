import CalendarDay from "./CalendarDay";

export default function CalendarView({
  month,
  monthTitle,
  monthStart,
  calendarDays,
  calendarGridDays,
  todayKey,
  orders,
  productions,
  customers,
  canEdit,
  loading,
  carouselRef,
  onCarouselScroll,
  onAddRecord,
  onToggleStatus,
  onEditRecord,
  onDeleteRecord,
}) {
  function renderDay(day) {
    return (
      <CalendarDay
        key={`${monthStart}-${day}`}
        day={day}
        month={month}
        todayKey={todayKey}
        calendarDayCount={calendarDays.length}
        orders={orders}
        productions={productions}
        customers={customers}
        canEdit={canEdit}
        onAddRecord={onAddRecord}
        onToggleStatus={onToggleStatus}
        onEditRecord={onEditRecord}
        onDeleteRecord={onDeleteRecord}
      />
    );
  }

  return (
    <>
      {!loading && (
        <div
          className="calendar-scroll"
          role="region"
          aria-roledescription="carousel"
          aria-label={`Kalender ${monthTitle}`}
          tabIndex={0}
          ref={carouselRef}
          onScroll={onCarouselScroll}
        >
          <div className="calendar-track">{calendarDays.map(renderDay)}</div>
        </div>
      )}
      {!loading && (
        <div
          className="traditional-calendar"
          role="grid"
          aria-label={`Kalender ${monthTitle}`}
        >
          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((day) => (
            <div className="weekday-heading" role="columnheader" key={day}>
              {day}
            </div>
          ))}
          {calendarGridDays.map((day, index) =>
            day === null ? (
              <div
                className="calendar-empty"
                key={`empty-${monthStart}-${index}`}
              />
            ) : (
              renderDay(day)
            ),
          )}
        </div>
      )}
    </>
  );
}
