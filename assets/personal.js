import { React, ArrowLeft, CalendarDays, CarFront, ChevronLeft, ChevronRight, Clock3, Layers, MapPin, Plus, Settings2 } from "./runtime.js";
import { addDays, bookSlot, demoNow, formatDate, isUpcomingSlot, moveSlot, sortSlots, studentBalance, workingHours } from "./school.js?v=abv3-2";
import {
  el, useWorkspace, Button, Header, Subtitle, Card, Row, Field, Select, Segments, Empty, Notice, Pill, Form,
  datestr, upperFirst, range, statusPill, availableSlots, weekStart, WeekStrip, hasFuture, caption, hours, money, mono, values,
} from "./ui.js?v=abv3-2";

export function LessonCard({ slot, instructor, title, action, showStatus = false }) {
  return el(Card, { className: "abv-lesson-card" },
    el("div", { className: "abv-between" }, el("span", { className: "abv-mono accent" }, range(slot)), showStatus && statusPill(slot)),
    el("div", null, el("h2", null, title || instructor?.name || "Занятие"), instructor && el("p", { className: "abv-muted" }, [instructor.gearbox, instructor.car].filter(Boolean).join(" · "))),
    el("p", { className: "abv-meta" }, el(MapPin, { size: 17 }), slot.place),
    action,
  );
}

export function StudentHome() {
  const { s, me, go, open } = useWorkspace();
  const person = s.students.find((student) => student.id === me);
  const balance = studentBalance(s, me);
  const upcoming = sortSlots(s.slots.filter((slot) => slot.student === me && hasFuture(slot, s.today)))[0];
  const teacher = s.instructors.find((item) => item.id === upcoming?.instructor);
  return el("div", { className: "abv-personal abv-stack" },
    el(Header, { title: "Моё вождение", subtitle: "Категория " + person.category + " · " + person.name }),
    el(Subtitle, { action: upcoming && el("strong", { className: "accent abv-small" }, upcoming.day === s.today ? "Сегодня" : formatDate(upcoming.day)) }, "Ближайшее занятие"),
    upcoming
      ? el(LessonCard, { slot: upcoming, instructor: teacher, action: el(Button, { className: "abv-full", onClick: () => open("abvLesson", upcoming.id) }, "Управлять записью") })
      : el(Card, null, el(Empty, null, "Предстоящих занятий пока нет")),
    el(Button, { primary: true, className: "abv-full", onClick: () => go("book") }, "Записаться на вождение"),
    el(Card, { className: "abv-hour-card" }, el("h2", null, "Часы вождения"), el("div", { className: "abv-hour-pair" },
      el("div", null, el("strong", { className: "accent" }, hours(balance.leftMinutes)), el("small", null, "Осталось")),
      el("div", null, el("strong", null, hours(balance.usedMinutes)), el("small", null, "Пройдено")),
    )),
    el(Card, { className: "abv-between abv-fee-card" },
      el("div", null, el("small", null, "Остаток к оплате"), el("strong", null, money(balance.debt))),
      el("div", null, balance.overdue && el("small", { className: "bad" }, money(balance.overdueAmount) + " просрочено"),
        el(Button, { quiet: true, onClick: () => go("payments") }, "К оплатам", el(ChevronRight, { size: 15 }))),
    ),
  );
}

export function StudentLessons() {
  const { s, me, go, open } = useWorkspace();
  const items = sortSlots(s.slots.filter((slot) => slot.student === me));
  const future = items.filter((slot) => hasFuture(slot, s.today));
  const past = sortSlots([...items.filter((slot) => !hasFuture(slot, s.today)), ...s.cancellations.filter((item) => item.student === me).map((item) => ({ ...item, status: "cancelled" }))]).reverse();
  const teacher = (slot) => s.instructors.find((item) => item.id === slot.instructor)?.name ?? "Инструктор";
  return el("div", { className: "abv-personal abv-stack" },
    el(Header, { title: "Занятия", subtitle: "Предстоящие записи и история вождения" }),
    el(Subtitle, null, "Предстоящие"),
    el(Card, { className: "abv-list" }, future.length ? future.map((slot) => el(Row, { key: slot.id, icon: CarFront, title: formatDate(slot.day) + " · " + range(slot), detail: teacher(slot), onClick: () => open("abvLesson", slot.id) })) : el(Empty, null, "Предстоящих занятий пока нет")),
    el(Subtitle, null, "История"),
    el(Card, { className: "abv-list" }, past.length ? past.map((slot) => el(Row, {
      key: slot.id, title: formatDate(slot.day), detail: [slot.lessonId || slot.code || (slot.id.startsWith("ВЖ-") ? slot.id : ""), teacher(slot)].filter(Boolean).join(" · "),
      tail: slot.status === "done" ? el("strong", { className: "abv-mono good" }, hours(slot.actual ?? slot.minutes)) : statusPill(slot),
    })) : el(Empty)),
    el(Button, { primary: true, className: "abv-full", onClick: () => go("book") }, "Записаться на вождение"),
  );
}

export function StudentPayments() {
  const { s, me, open } = useWorkspace();
  const person = s.students.find((item) => item.id === me);
  const balance = studentBalance(s, me);
  const plan = balance.installments.filter((entry) => entry.left > 0);
  const pending = plan.length ? plan : balance.nextAmount ? [{ id: "next", day: balance.due, left: balance.nextAmount }] : [];
  const all = s.payments.filter((item) => item.student === me).sort((a, b) => b.day.localeCompare(a.day));
  return el("div", { className: "abv-personal abv-stack" },
    el(Header, { title: "Оплаты", subtitle: "Договор № " + (person.code || person.id) + " · Категория " + person.category }),
    el(Card, { className: "abv-between abv-fee-card" },
      el("div", null, el("small", null, "Остаток к оплате"), el("strong", null, money(balance.debt))),
      balance.overdue && el("strong", { className: "bad abv-small" }, money(balance.overdueAmount) + " просрочено")),
    el(Subtitle, null, "График взносов"),
    el(Card, { className: "abv-list" }, pending.length ? pending.map((entry) => el(Row, {
      key: entry.id, title: formatDate(entry.day), detail: entry.day < s.today ? "Просрочено" : "Предстоит",
      tail: el("strong", { className: (entry.day < s.today ? "bad " : "") + "abv-mono" }, money(entry.left)),
    })) : el(Empty, null, "Договор оплачен")),
    el(Subtitle, { action: el("small", null, money(balance.paid) + " оплачено") }, "История оплат"),
    el(Card, { className: "abv-list" }, all.length ? all.map((payment) => el(Row, {
      key: payment.id, title: formatDate(payment.day), detail: [payment.method, payment.code || payment.type].filter(Boolean).join(" · "),
      tail: mono(money(payment.amount)), onClick: () => open("abvReceipt", payment.id),
    })) : el(Empty, null, "Оплат пока нет")),
  );
}

export function StudentBooking() {
  const { s, me, arg, go, act } = useWorkspace();
  const original = s.slots.find((slot) => slot.id === arg && slot.student === me);
  const moving = Boolean(arg);
  const [step, setStep] = React.useState(0);
  const [teacher, setTeacher] = React.useState("");
  const [day, setDay] = React.useState("");
  const [selected, setSelected] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const options = availableSlots(s, me, "", original?.id);
  const optionsForTeacher = options.filter((slot) => slot.instructor === teacher);
  const dates = [...new Set(optionsForTeacher.map((slot) => slot.day))];
  const [week, setWeek] = React.useState(weekStart(s.today));
  const instructor = s.instructors.find((person) => person.id === teacher);
  const chosen = selected && s.slots.find((slot) => slot.id === selected.id && slot.status === "free");
  const names = ["Инструктор", "Дата", "Время", "Запись"];
  async function submit() {
    if (busy) return;
    if (moving && (!original || original.status !== "booked")) { setError("Исходная запись изменилась. Откройте список занятий заново."); return; }
    if (!chosen) { setStep(2); setError("Это время уже занято. Выберите другой интервал."); return; }
    setBusy(true);
    const ok = await act((state) => {
      if (moving) moveSlot(state, original.id, chosen.id, me);
      else bookSlot(state, chosen.id, me, me);
    }, moving ? "Занятие перенесено" : "Вы записаны на вождение", false);
    setBusy(false);
    if (ok) { setError(""); setStep(4); }
    else { setStep(2); setError("Проверьте доступность интервала и остаток часов перед повторной записью."); }
  }
  return el("div", { className: "abv-personal abv-booking abv-stack" },
    el(Button, { quiet: true, icon: ArrowLeft, className: "abv-back", onClick: () => {
      setError("");
      if (step === 0 || step === 4) go(moving ? "schedule" : "home");
      else setStep(step - 1);
    } }, step === 0 ? "К кабинету" : step === 4 ? "К занятиям" : "Назад"),
    el("ol", { className: "abv-progress", "aria-label": "Этапы записи" }, names.map((name, i) => el("li", {
      className: i <= step ? "on" : "", "aria-current": i === step ? "step" : undefined, key: name,
    }, name))),
    el(Header, { title: ["Выберите инструктора", "Выберите дату", "Выберите время", "Проверьте запись", moving ? "Занятие перенесено" : "Вы записаны"][step], subtitle: step === 0 ? "Свободные занятия на ближайшие дни" : instructor?.name }),
    moving && step === 0 && el(Notice, { tone: original ? "accent" : "warn" }, original ? "Текущая запись · " + formatDate(original.day) + ", " + range(original) : "Исходная запись уже недоступна для переноса."),
    error && el(Notice, { tone: "bad", role: "alert" }, error),
    step === 0 && el(Card, { className: "abv-list" }, s.instructors.filter((ins) => ins.active && options.some((slot) => slot.instructor === ins.id)).map((ins) => {
      const first = options.find((slot) => slot.instructor === ins.id);
      return el(Row, { key: ins.id, icon: CarFront, title: ins.name, detail: [ins.gearbox, ins.car, formatDate(first.day) + ", " + first.at].filter(Boolean).join(" · "), onClick: () => {
        setTeacher(ins.id); setWeek(weekStart(first.day)); setStep(1);
      } });
    }), !options.length && el(Empty, null, "Свободных окон пока нет")),
    step === 1 && el(React.Fragment, null,
      el("div", { className: "abv-between" }, el("h2", null, formatDate(week) + " — " + formatDate(addDays(week, 6))),
        el("div", { className: "abv-actions" },
          el(Button, { quiet: true, icon: ChevronLeft, "aria-label": "Предыдущая неделя", disabled: week <= weekStart(s.today), onClick: () => setWeek(addDays(week, -7)) }),
          el(Button, { quiet: true, icon: ChevronRight, "aria-label": "Следующая неделя", disabled: !dates.some((date) => date > addDays(week, 6)), onClick: () => setWeek(addDays(week, 7)) }))),
      el(WeekStrip, { start: week, selected: day, enabled: new Set(dates), onSelect: (date) => { setDay(date); setStep(2); } }),
      el(Card, { className: "abv-list" }, dates.filter((date) => date >= week && date <= addDays(week, 6)).map((date) => el(Row, {
        key: date, title: upperFirst(datestr(date)), detail: "Свободных окон: " + optionsForTeacher.filter((slot) => slot.day === date).length,
        onClick: () => { setDay(date); setStep(2); },
      }))),
    ),
    step === 2 && el(React.Fragment, null, el("h2", null, upperFirst(datestr(day))),
      el(Card, { className: "abv-stack" }, optionsForTeacher.filter((slot) => slot.day === day).map((slot) =>
        el(Button, { key: slot.id, className: "abv-full", onClick: () => { setSelected(slot); setError(""); setStep(3); } }, range(slot) + " · " + hours(slot.minutes))),
      !optionsForTeacher.some((slot) => slot.day === day) && el(Empty, null, "На эту дату больше нет свободных окон")),
    ),
    step >= 3 && selected && el(React.Fragment, null,
      el(LessonCard, { slot: selected, instructor }),
      el("div", { className: "abv-between abv-small" }, el("span", null, "Дата"), el("strong", null, upperFirst(datestr(selected.day)))),
      el(Notice, { tone: step === 4 ? "good" : "accent" }, step === 4 ? "Запись видна в вашем списке занятий" : "Часы спишутся после завершения занятия"),
    ),
    step === 0 && options.length > 0 && el(Notice, null, "Доступно часов · " + hours(studentBalance(s, me).leftMinutes)),
    step === 3 && el("div", { className: "abv-book-actions" },
      el(Button, { primary: true, className: "abv-full", disabled: busy, onClick: submit }, moving ? "Подтвердить перенос" : "Подтвердить запись")),
    step === 4 && el(Button, { primary: true, className: "abv-full", onClick: () => go("schedule") }, "Мои занятия"),
  );
}

export function InstructorCalendar() {
  const { s, me, open } = useWorkspace();
  const [view, setView] = React.useState("day");
  const [selected, setSelected] = React.useState(s.today);
  const [week, setWeek] = React.useState(weekStart(s.today));
  const ins = s.instructors.find((person) => person.id === me);
  const people = new Map(s.students.map((person) => [person.id, person]));
  const entries = sortSlots(s.slots.filter((slot) => slot.instructor === me));
  const today = entries.filter((slot) => slot.day === selected);
  const next = today.find((slot) => hasFuture(slot, s.today));
  const unfinished = entries.filter((slot) => slot.status === "started" && slot.day < selected);
  const time = demoNow(s).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

  return el("div", { className: "abv-personal abv-stack" },
    el(Header, { title: "Расписание", subtitle: view === "day"
      ? upperFirst(datestr(selected)) + (selected === s.today ? " · Демо " + time : "")
      : formatDate(week) + " — " + formatDate(addDays(week, 6)) }),
    el(Segments, { label: "Вид расписания", value: view, onChange: setView, options: [["day", selected === s.today ? "Сегодня" : "День"], ["week", "Неделя"]] }),
    view === "day" ? el(React.Fragment, null,
      el(WeekStrip, { start: week, selected, onSelect: setSelected }),
      el("div", { className: "abv-timeline", "aria-label": "Занятия на выбранный день" }, today.map((slot) => {
        const person = people.get(slot.student);
        const openWindow = slot.status === "free";
        const upcoming = isUpcomingSlot(s, slot);
        const title = person?.name || (openWindow ? upcoming ? "Свободно" : "Окно прошло" : slot.status === "break" ? "Перерыв" : "Закрыто");
        const detail = [
          range(slot),
          person?.phone,
          slot.status === "done" ? hours(slot.actual ?? slot.minutes) : !person && openWindow ? hours(slot.minutes) : [ins.gearbox, ins.car].filter(Boolean).join(" · "),
        ].filter(Boolean).join(" · ");
        const action = person ? () => open("abvLesson", slot.id)
          : upcoming && ["free", "blocked"].includes(slot.status) ? () => open("abvWindow", slot.id) : undefined;
        return el("div", { className: "abv-timeline-entry", key: slot.id }, mono(slot.at),
          el(Row, { title, detail, onClick: action, className: next?.id === slot.id ? "next" : "" }));
      }), !today.length && el(Empty, null, "На этот день занятий и открытых окон нет")),
    ) : el(React.Fragment, null,
      el("div", { className: "abv-between" },
        el(Button, { quiet: true, icon: ChevronLeft, "aria-label": "Предыдущая неделя", onClick: () => setWeek(addDays(week, -7)) }),
        el(Button, { quiet: true, onClick: () => setWeek(weekStart(s.today)) }, "Текущая неделя"),
        el(Button, { quiet: true, icon: ChevronRight, "aria-label": "Следующая неделя", onClick: () => setWeek(addDays(week, 7)) })),
      el(Card, { className: "abv-list" }, Array.from({ length: 7 }, (_, index) => {
        const day = addDays(week, index);
        const items = entries.filter((slot) => slot.day === day);
        const lessons = items.filter((slot) => slot.student).length;
        const free = items.filter((slot) => slot.status === "free" && isUpcomingSlot(s, slot)).length;
        return el(Row, { key: day, title: upperFirst(datestr(day)), detail: workingHours(ins, day) ? "Занятий: " + lessons + " · свободных окон: " + free : "Выходной",
          onClick: () => { setSelected(day); setView("day"); } });
      })),
    ),
    el("div", { className: "abv-availability-actions" },
      el(Button, { primary: true, icon: Plus, className: "abv-full", onClick: () => open("abvAvailability", undefined, view === "week" ? week : selected) }, "Добавить свободное время"),
      el(Button, { icon: Layers, className: "abv-full", onClick: () => open("abvCopyWindows", undefined, view === "week" ? week : selected) }, "Копировать расписание")),
    unfinished.length > 0 && el(React.Fragment, null, el(Subtitle, null, "Ожидают подтверждения"),
      el(Card, { className: "abv-list" }, unfinished.map((slot) => el(Row, {
        key: slot.id, title: people.get(slot.student)?.name || "Занятие", detail: formatDate(slot.day) + " · " + range(slot),
        onClick: () => open("abvLesson", slot.id),
      })))),
  );
}

export function InstructorHours() {
  const { s, me, role, arg, go, open } = useWorkspace();
  const teacher = s.instructors.find((person) => person.id === (role === "admin" ? arg : me));
  if (!teacher) return el(Card, null, el(Empty, null, "Выберите инструктора"));
  const names = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  return el("div", { className: "abv-personal abv-stack" },
    el(Header, { title: "Рабочее время", subtitle: role === "admin" ? teacher.name : "Повторяющийся график и разовые изменения",
      actions: role === "admin" && el(Button, { onClick: () => go("instructors") }, "К инструкторам") }),
    el(Card, { className: "abv-list" },
      el(Row, { title: [1, 2, 3, 4, 5, 6, 0].filter((day) => teacher.days.includes(day)).map((day) => names[day]).join(", "), tail: mono(teacher.start + "–" + teacher.end) }),
      teacher.breakStart && el(Row, { title: "Перерыв", tail: mono(teacher.breakStart + "–" + teacher.breakEnd) }),
      teacher.days.length < 7 && el(Row, { title: "Выходные", tail: [1, 2, 3, 4, 5, 6, 0].filter((day) => !teacher.days.includes(day)).map((day) => names[day]).join(", ") }),
    ),
    el(Card, { className: "abv-list" }, el(Row, { title: "Редактировать график", detail: "Рабочие дни, часы и перерывы", icon: Settings2, onClick: () => open("abvHours", teacher.id) }),
      el(Row, { title: "Добавить исключение", detail: "Открыть или закрыть конкретную дату", icon: CalendarDays, onClick: () => open("abvHours", teacher.id, "exception") })),
    (teacher.exceptions ?? []).length > 0 && el(React.Fragment, null, el(Subtitle, null, "Разовые изменения"), el(Card, { className: "abv-list" },
      teacher.exceptions.slice().sort((a, b) => a.day.localeCompare(b.day)).map((item) => el(Row, {
        key: item.day, title: upperFirst(datestr(item.day)), detail: item.closed ? "Запись закрыта" : item.start + "–" + item.end,
        onClick: () => open("abvHours", teacher.id, item.day),
      })))),
  );
}
