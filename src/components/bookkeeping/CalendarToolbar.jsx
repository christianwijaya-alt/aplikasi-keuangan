import { Button } from "react-bootstrap";

export default function CalendarToolbar({
  monthTitle,
  onChangeMonth,
  carouselStartDay,
  carouselEndDay,
  calendarDayCount,
  maxCarouselStartDay,
  activeDay,
  onNavigateToDay,
  onNavigateToToday,
}) {
  return (
    <section className="calendar-toolbar" aria-label="Navigasi kalender">
      <div className="month-navigation">
        <Button
          variant="light"
          aria-label="Bulan sebelumnya"
          onClick={() => onChangeMonth(-1)}
        >
          ‹
        </Button>
        <h2>{monthTitle}</h2>
        <Button
          variant="light"
          aria-label="Bulan berikutnya"
          onClick={() => onChangeMonth(1)}
        >
          ›
        </Button>
      </div>
      <div className="carousel-navigation" aria-label="Navigasi tanggal">
        <Button
          variant="light"
          aria-label="Tanggal sebelumnya"
          disabled={carouselStartDay <= 1}
          onClick={() => onNavigateToDay(activeDay - 1)}
        >
          ‹
        </Button>
        <span className="day-position">
          Tanggal {carouselStartDay}
          {carouselEndDay > carouselStartDay && `–${carouselEndDay}`} dari{" "}
          {calendarDayCount}
        </span>
        <Button
          variant="light"
          aria-label="Tanggal berikutnya"
          disabled={carouselStartDay >= maxCarouselStartDay}
          onClick={() => onNavigateToDay(activeDay + 1)}
        >
          ›
        </Button>
      </div>
      <Button variant="outline-secondary" onClick={onNavigateToToday}>
        Hari ini
      </Button>
    </section>
  );
}
