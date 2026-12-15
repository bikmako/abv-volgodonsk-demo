import { React, CalendarClock, CalendarDays, CarFront, ChevronLeft, ChevronRight, Clock3, FileText, Wallet } from "./runtime.js";
import {
  addDays, formatDate, formatMinutes, isUpcomingSlot, minutesOfDay, requireRule, sortSlots,
  studentBalance, workingHours,
} from "./school.js?v=abv3-2";
import { entityCode } from "./excel.js?v=abv3-2";
import {
  el, useWorkspace, Button, Header, Subtitle, Card, Row, Field, Select, SearchBox, Segments, Empty, Notice, Pill, Stat, Table, Form,
  datestr, upperFirst, range, statusPill, weekStart, hasFuture, caption, hours, money, mono, values,
} from "./ui.js?v=abv3-2";

const sum = (items, select) => items.reduce((total, item) => total + select(item), 0);
const namesOf = (items) => new Map(items.map((item) => [item.id, item.name]));
const dateField = (name, value, onChange, props = {}) => el(Field, { label: name }, el("input", { type: "date", value, onChange: (event) => onChange(event.target.value), ...props }));
const compare = (value) => String(value ?? "").toLocaleLowerCase("ru-RU").trim();

function debtStats(school) {
  return school.students.filter((item) => !item.archived).map((person) => ({ person, ...studentBalance(school, person.id) }));
}

export function AdminHome() {
  const { s, go, open } = useWorkspace();
  const debts = debtStats(s);
  const late = debts.filter((item) => item.overdue);
  const today = sortSlots(s.slots.filter((slot) => slot.day === s.today));
  const planned = today.filter((slot) => hasFuture(slot, s.today));
  const done = today.filter((slot) => slot.status === "done");
  const free = today.filter((slot) => slot.status === "free" && isUpcomingSlot(s, slot));
  const received = s.payments.filter((payment) => payment.day === s.today);
  const student = namesOf(s.students);
  const instructors = namesOf(s.instructors);
  const recent = s.imports.at(0);
  return el("div", { className: "abv-stack abv-desktop-page" },
    el(Header, { title: "Рабочий день", subtitle: upperFirst(datestr(s.today)), actions: [
      el(Button, { key: "calendar", onClick: () => go("schedule") }, "Общий календарь"),
      el(Button, { key: "payment", primary: true, onClick: () => open("abvPay") }, "Принять оплату"),
    ] }),
    el("div", { className: "abv-stats three" },
      el(Stat, { label: "Занятия сегодня", value: planned.length + done.length, note: planned.length + " впереди · " + done.length + " завершено", action: () => go("schedule") }),
      el(Stat, { label: "Поступления сегодня", value: money(sum(received, (entry) => entry.amount)), note: "Операций за день: " + received.length, action: () => go("finance") }),
      el(Stat, { label: "Просрочено", value: money(sum(late, (entry) => entry.overdueAmount)), tone: late.length ? "bad" : "", note: "Учеников с просрочкой: " + late.length, action: () => go("finance", "overdue") })),
    el("div", { className: "abv-dashboard-columns" },
      el("section", { className: "abv-stack compact" }, el(Subtitle, null, "Требуют внимания"),
        el(Card, { className: "abv-list" },
          el(Row, { icon: Clock3, className: late.length ? "alert" : "", title: late.length ? "Просроченные платежи" : "Просроченных платежей нет",
            detail: late.length ? late.slice(0, 2).map((entry) => entry.person.name).join(", ") + " · " + money(sum(late, (entry) => entry.overdueAmount)) : "График оплат актуален",
            onClick: () => go("finance", "overdue"), tail: el("span", { className: "accent abv-small task-label" }, "К долгам") }),
          el(Row, { icon: CalendarClock, title: free.length ? "Свободные окна сегодня" : "Проверить загрузку на неделю",
            detail: free.length ? "Доступно для записи: " + free.length : "У всех инструкторов", onClick: () => go("schedule"),
            tail: el("span", { className: "accent abv-small task-label" }, "К календарю") }),
          el(Row, { icon: FileText, title: recent ? "Последний импорт Excel" : "Импорт и экспорт Excel",
            detail: recent ? recent.name + " · записано " + recent.imported : "Ученики, оплаты, часы и расписание",
            onClick: () => go("excel", recent ? "history" : ""), tail: el("span", { className: "accent abv-small task-label" }, "К данным") }),
        )),
      el("section", { className: "abv-stack compact" }, el(Subtitle, { action: el(Button, { quiet: true, onClick: () => go("schedule") }, "Календарь") }, "Ближайшие занятия"),
        el(Card, { className: "abv-list" }, planned.length ? planned.slice(0, 3).map((slot) => el(Row, {
          key: slot.id, title: student.get(slot.student), detail: instructors.get(slot.instructor) + " · " + slot.place,
          icon: CarFront, tail: el("span", { className: "accent abv-mono" }, slot.at), onClick: () => open("abvLesson", slot.id),
        })) : el(Empty, null, "На сегодня записей больше нет"))),
    ),
    el(Subtitle, null, "Доступность инструкторов"),
    el(Table, { label: "Смены и свободные окна", columns: ["Инструктор", "Смена сегодня", "Автомобиль", "Окон свободно", ""],
      rows: s.instructors.filter((ins) => ins.active).slice(0, 5).map((ins) => {
        const shift = workingHours(ins, s.today);
        return { key: ins.id, cells: [ins.name, shift ? mono(shift.start + "–" + shift.end) : "Выходной", [ins.gearbox, ins.car].filter(Boolean).join(" · "),
          mono(free.filter((slot) => slot.instructor === ins.id).length), el(Button, { quiet: true, onClick: () => go("hours", ins.id) }, "Рабочее время")] };
      }) }),
  );
}

const calendarStatuses = [
  ["all", "Все статусы"], ["free", "Свободные"], ["booked", "Занятые"], ["done", "Завершённые"], ["cancelled", "Отменённые"],
];

function calendarMatch(state, slot, status) {
  if (status === "all") return true;
  if (status === "booked") return ["booked", "started"].includes(slot.status);
  if (status === "free") return slot.status === "free" && isUpcomingSlot(state, slot);
  return slot.status === status;
}

function CalendarHistory({ events, student, staffNames }) {
  const labels = { booked: ["Записано", "accent"], moved: ["Перенесено", "accent"], cancelled: ["Отменено", "bad"], done: ["Завершено", "good"] };
  const display = events.slice().sort((a, b) => (b.at || b.day + "T" + b.time).localeCompare(a.at || a.day + "T" + a.time));
  return el(Table, { label: "История записей и отмен", columns: ["Событие", "Ученик", "Инструктор", "Время занятия", "Инициатор"],
    empty: "Для выбранных условий событий нет",
    rows: display.map((entry) => {
      const [label, tone] = labels[entry.type];
      const previous = entry.previous && (formatDate(entry.previous.day) + " · " + entry.previous.time);
      return { key: entry.id, cells: [
        el(Pill, { tone }, label), student.get(entry.student) || "—", staffNames.get(entry.instructor) || "—",
        caption(formatDate(entry.day) + " · " + entry.time, previous ? "Ранее " + previous : entry.actual ? "По факту " + hours(entry.actual) : entry.minutes ? hours(entry.minutes) : ""),
        entry.actor === "admin" ? "Администратор" : entry.actor === entry.student ? "Ученик" : staffNames.get(entry.actor) || "—",
      ] };
    }),
  });
}

export function AdminCalendar() {
  const { s, open } = useWorkspace();
  const [day, setDay] = React.useState(s.today);
  const [view, setView] = React.useState("day");
  const [teacher, setTeacher] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const start = weekStart(day);
  const end = addDays(start, 6);
  const staff = s.instructors.filter((item) => !teacher || item.id === teacher);
  const student = namesOf(s.students);
  const staffNames = namesOf(s.instructors);
  const inPeriod = (date) => view === "day" ? date === day : date >= start && date <= end;
  const matchesTeacher = (item) => !teacher || item.instructor === teacher;
  const allEntries = sortSlots(s.slots.filter((item) => matchesTeacher(item) && inPeriod(item.day)));
  const entries = allEntries.filter((item) => calendarMatch(s, item, status));
  const cancelled = s.bookingHistory.filter((item) => matchesTeacher(item) && item.type === "cancelled" && inPeriod(item.day));
  const historical = s.bookingHistory.filter((item) => matchesTeacher(item) &&
    (status === "all" || (status === "booked" ? ["booked", "moved"].includes(item.type) : item.type === status)));
  const earliest = Math.min(9, ...entries.map((item) => Math.floor(minutesOfDay(item.at) / 60)));
  const latest = Math.max(17, ...entries.map((item) => Math.ceil((minutesOfDay(item.at) + item.minutes) / 60)));

  function cell(slot, week = false) {
    const canEdit = ["free", "blocked"].includes(slot.status) && isUpcomingSlot(s, slot);
    const canOpen = slot.student || canEdit;
    const label = student.get(slot.student) || ({ free: isUpcomingSlot(s, slot) ? "Свободно" : "Окно прошло", break: "Перерыв", blocked: "Закрыто" }[slot.status] ?? "Занятие");
    return el(canOpen ? "button" : "div", {
      type: canOpen ? "button" : undefined, key: slot.id, className: "abv-cal-event " + slot.status,
      onClick: canOpen ? () => open(slot.student ? "abvLesson" : "abvWindow", slot.id) : undefined,
      style: week ? undefined : {
        "--start": (minutesOfDay(slot.at) - earliest * 60) / 60, "--duration": slot.minutes / 60,
      },
      "aria-label": range(slot) + " · " + label,
    }, el("strong", null, label), el("small", null, range(slot) + (week ? " · " + staffNames.get(slot.instructor) : slot.student ? " · " + slot.place : "")));
  }

  function calendarView() {
    if (view === "week") return el("div", { className: "abv-calendar-wrap", tabIndex: 0, "aria-label": "Календарь на неделю" },
      el("div", { className: "abv-calendar-week" }, Array.from({ length: 7 }, (_, index) => {
        const date = addDays(start, index);
        const items = entries.filter((slot) => slot.day === date);
        return el("section", { key: date, className: "abv-cal-column" },
          el("h2", { className: "abv-cal-head" }, formatDate(date, { weekday: "short", day: "numeric", month: "short" })),
          el("div", { className: "abv-cal-week-items" }, items.length ? items.map((slot) => cell(slot, true)) : el(Empty, null, "Нет интервалов")));
      })),
    );
    return el("div", { className: "abv-calendar-wrap", tabIndex: 0, "aria-label": "Календарь инструкторов" },
      el("div", { className: "abv-calendar", style: { "--cols": staff.length, "--rows": latest - earliest } },
        el("div", { className: "abv-cal-column" },
          el("div", { className: "abv-cal-head" }, "Время"),
          Array.from({ length: latest - earliest }, (_, index) =>
            el("div", { className: "abv-cal-hour abv-mono", key: index }, formatMinutes((earliest + index) * 60)))),
        staff.map((item) => el("section", { key: item.id, className: "abv-cal-column" },
          el("h2", { className: "abv-cal-head" }, item.name),
          el("div", { className: "abv-cal-day" }, entries.filter((slot) => slot.instructor === item.id).map((slot) => cell(slot))),
        )),
      ),
    );
  }

  return el("div", { className: "abv-stack abv-desktop-page" },
    el(Header, { title: "Общий календарь",
      subtitle: (view === "day" ? upperFirst(datestr(day)) : view === "week" ? formatDate(start) + " — " + formatDate(end) : "История записей и отмен") +
        " · " + (teacher ? staffNames.get(teacher) : "все инструкторы"),
      actions: [
        el(Button, { key: "availability", primary: true, onClick: () => open("abvAvailability", teacher || undefined, day) }, "Добавить свободное время"),
        el(Button, { key: "correction", onClick: () => open("newSlot", undefined, day) }, "Создать занятие"),
      ] }),
    el("div", { className: "abv-filterbar" },
      el(Segments, { label: "Вид календаря", options: [["day", "День"], ["week", "Неделя"], ["history", "История"]], value: view,
        onChange: (next) => { setView(next); if (next === "history" && status === "free") setStatus("all"); } }),
      el(Select, { label: "Инструктор", options: [["", "Все инструкторы"], ...s.instructors.map((item) => [item.id, item.name])], value: teacher, onChange: (event) => setTeacher(event.target.value) }),
      el(Select, { label: "Статус занятия", value: status, options: view === "history" ? calendarStatuses.filter(([key]) => key !== "free") : calendarStatuses, onChange: (event) => setStatus(event.target.value) }),
      view !== "history" && el(React.Fragment, null,
        el("div", { className: "abv-actions" },
          el(Button, { quiet: true, icon: ChevronLeft, "aria-label": "Предыдущий период", onClick: () => setDay(addDays(day, view === "day" ? -1 : -7)) }),
          el(Button, { quiet: true, onClick: () => setDay(s.today) }, "Сегодня"),
          el(Button, { quiet: true, icon: ChevronRight, "aria-label": "Следующий период", onClick: () => setDay(addDays(day, view === "day" ? 1 : 7)) })),
        el("input", { type: "date", "aria-label": "Дата календаря", value: day, onChange: (event) => event.target.value && setDay(event.target.value) })),
    ),
    view === "history" ? el(CalendarHistory, { events: historical, student, staffNames })
      : status !== "cancelled" && calendarView(),
    view !== "history" && (status === "cancelled" || status === "all" && cancelled.length > 0) &&
      el(React.Fragment, null, el(Subtitle, null, "Отмены за период"), el(CalendarHistory, { events: cancelled, student, staffNames })),
    view !== "history" && status === "all" && el(React.Fragment, null,
      el(Subtitle, null, "Загрузка инструкторов"),
      el(Table, { label: "Загрузка инструкторов", columns: ["Инструктор", "Свободно", "Занято", "Завершено", "Загрузка"],
        rows: staff.map((ins) => {
          const slots = allEntries.filter((item) => item.instructor === ins.id);
          const free = slots.filter((item) => item.status === "free");
          const occupied = slots.filter((item) => ["booked", "started"].includes(item.status));
          const done = slots.filter((item) => item.status === "done");
          const taken = sum([...occupied, ...done], (item) => item.minutes);
          const available = sum(free, (item) => item.minutes);
          return { key: ins.id, cells: [ins.name, free.length, occupied.length, done.length, taken + available ? Math.round(taken / (taken + available) * 100) + "%" : "—"] };
        }) })),
  );
}

export function AdminStudents() {
  const { s, go, open } = useWorkspace();
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState("");
  const [teacher, setTeacher] = React.useState("");
  const [scope, setScope] = React.useState("active");
  const teachers = namesOf(s.instructors);
  const groups = namesOf(s.groups);
  const records = s.students.filter((person) =>
    (scope === "archive" ? person.archived : !person.archived) && (!group || person.group === group) &&
    (!teacher || person.instructor === teacher) &&
    [person.name, person.phone, entityCode(person)].some((value) => compare(value).includes(compare(query)))
  ).map((person) => ({ person, ...studentBalance(s, person.id) }));
  return el("div", { className: "abv-stack abv-desktop-page" },
    el(Header, { title: "Ученики", subtitle: "Договоры, часы вождения и расчёты", actions: [
      el(Button, { key: "export", onClick: () => go("excel", "export:students") }, "Экспорт Excel"),
      el(Button, { key: "add", primary: true, onClick: () => open("studentEdit") }, "Добавить ученика"),
    ] }),
    el("div", { className: "abv-filterbar" }, el(SearchBox, { label: "Имя, телефон или № договора", value: query, onChange: setQuery }),
      el(Select, { label: "Группа", value: group, onChange: (event) => setGroup(event.target.value), options: [["", "Все группы"], ...s.groups.map((item) => [item.id, item.name])] }),
      el(Select, { label: "Инструктор", value: teacher, onChange: (event) => setTeacher(event.target.value), options: [["", "Все инструкторы"], ...s.instructors.map((item) => [item.id, item.name])] }),
      el(Select, { label: "Статус ученика", value: scope, onChange: (event) => setScope(event.target.value), options: [["active", "Активные"], ["archive", "Архив"]] })),
    el(Card, { className: "abv-summary" }, el("strong", null, "Учеников: " + records.length), el("span", null, "Долг " + money(sum(records, (item) => item.debt))),
      el("strong", { className: "bad" }, "Просрочено " + money(sum(records, (item) => item.overdueAmount)))),
    el(Table, { label: "База учеников", columns: ["Ученик", "Группа", "Инструктор", "Часы пройдено / остаток", "Оплачено", "Долг", "Просрочка"],
      rows: records.map(({ person, paid, debt, overdueAmount, usedMinutes, leftMinutes }) => ({ key: person.id, cells: [
        el(Button, { quiet: true, className: "abv-table-link", onClick: () => go("student-card", person.id) }, caption(person.name, entityCode(person))),
        groups.get(person.group) ?? "—", teachers.get(person.instructor) ?? "—",
        mono(formatMinutes(Math.max(0, usedMinutes)) + " / " + formatMinutes(Math.max(0, leftMinutes))), mono(money(paid)), mono(money(debt)),
        overdueAmount ? el(Pill, { tone: "bad" }, money(overdueAmount)) : "—",
      ] })) }),
  );
}

export function AdminStudentCard() {
  const { s, arg, go, open } = useWorkspace();
  const [tab, setTab] = React.useState("lessons");
  const person = s.students.find((item) => item.id === arg);
  if (!person) return el(Card, null, el(Empty, null, "Ученик не найден"), el(Button, { onClick: () => go("students") }, "К ученикам"));
  const balance = studentBalance(s, person.id);
  const teachers = namesOf(s.instructors);
  const group = s.groups.find((item) => item.id === person.group);
  const lessons = sortSlots(s.slots.filter((item) => item.student === person.id)).reverse();
  const payments = s.payments.filter((item) => item.student === person.id).sort((a, b) => b.day.localeCompare(a.day));
  const plan = balance.installments.length ? balance.installments : balance.nextAmount ? [{ id: "", day: balance.due, amount: balance.nextAmount, left: balance.nextAmount }] : [];
  return el("div", { className: "abv-stack abv-desktop-page" },
    el(Header, { title: person.name, subtitle: "Договор № " + entityCode(person) + " · Категория " + person.category + (group ? " · Группа " + group.name : ""),
      actions: [el(Button, { key: "back", onClick: () => go("students") }, "К ученикам"),
        el(Button, { key: "edit", onClick: () => open("studentEdit", person.id) }, "Редактировать"),
        !person.archived && el(Button, { key: "pay", primary: true, onClick: () => open("abvPay", person.id) }, "Принять оплату")] }),
    el("div", { className: "abv-stats three" },
      el(Stat, { label: "Осталось часов вождения", value: hours(balance.leftMinutes), tone: "accent", note: "Пройдено " + hours(balance.usedMinutes) + " из " + hours(balance.totalMinutes) }),
      el(Stat, { label: "Оплачено по договору", value: money(balance.paid), note: "Стоимость " + money(balance.fee) }),
      el(Stat, { label: "Остаток к оплате", value: money(balance.debt), tone: balance.overdue ? "bad" : "", note: balance.overdue ? "Из них просрочено " + money(balance.overdueAmount) : "Просрочек нет" })),
    el("div", { className: "abv-between abv-filterbar" }, el(Segments, { label: "Карточка ученика", value: tab, onChange: setTab,
      options: [["lessons", "Занятия"], ["payments", "Оплаты"], ["contract", "Договор"]] }),
      person.phone && el("a", { className: "abv-small accent", href: "tel:" + person.phone.replace(/[^+\d]/g, "") }, person.phone)),
    tab === "lessons" && el(Table, { label: "Занятия ученика", columns: ["Дата", "Инструктор", "Занятие", "По плану", "Списано", "Статус"],
      rows: lessons.map((slot) => ({ key: slot.id, cells: [formatDate(slot.day), teachers.get(slot.instructor) ?? "—", caption(slot.code || (slot.id.startsWith("ВЖ-") ? slot.id : slot.at), slot.place),
        hours(slot.minutes), slot.status === "done" ? hours(slot.actual ?? slot.minutes) : "—", statusPill(slot)] })) }),
    tab === "payments" && el(React.Fragment, null,
      el(Subtitle, { action: balance.debt > 0 && el(Button, { onClick: () => open("abvInstallment", person.id) }, "График рассрочки") }, "Взносы по договору"),
      el(Table, { label: "Рассрочка", columns: ["Срок", "Сумма взноса", "Осталось", "Статус"],
        rows: plan.map((item) => ({ key: item.id || item.day, cells: [formatDate(item.day), mono(money(item.amount)), mono(money(item.left)),
          el(Pill, { tone: item.left === 0 ? "good" : item.day < s.today ? "bad" : "" }, item.left === 0 ? "Оплачен" : item.day < s.today ? "Просрочен" : "Предстоит")] })),
      }),
      el(Subtitle, null, "История оплат"),
      el(Table, { label: "Платежи ученика", columns: ["Дата", "Назначение", "Способ", "Сумма", ""], rows: payments.map((payment) => ({ key: payment.id, cells: [
        formatDate(payment.day), payment.type, payment.method || "—", mono(money(payment.amount)), el(Button, { quiet: true, onClick: () => open("correct", payment.id) }, "Исправить"),
      ] })) }),
    ),
    tab === "contract" && el(Card, { className: "abv-list" },
      el(Row, { title: "Номер договора", tail: entityCode(person) }), el(Row, { title: "Зачислен", tail: formatDate(person.joined) }),
      el(Row, { title: "Инструктор", tail: teachers.get(person.instructor) ?? "—" }), el(Row, { title: "Группа", tail: group?.name ?? "—" }),
      el(Row, { title: "Часы по договору", tail: hours(person.hours * 60) }),
      el(Row, { title: person.archived ? "Восстановить запись" : "Перенести в архив", onClick: () => open("archiveStudent", person.id) })),
  );
}

export function AdminInstructors() {
  const { s, go, open } = useWorkspace();
  const [query, setQuery] = React.useState("");
  return el("div", { className: "abv-stack abv-desktop-page" },
    el(Header, { title: "Инструкторы", subtitle: "Рабочее время, автомобили и назначенные занятия", actions: el(Button, { primary: true, onClick: () => open("instructorEdit") }, "Добавить инструктора") }),
    el("div", { className: "abv-filterbar" }, el(SearchBox, { label: "Найти инструктора", value: query, onChange: setQuery })),
    el(Table, { label: "Инструкторы", columns: ["Инструктор", "Автомобиль", "Категория", "График сегодня", "Активные ученики", ""],
      rows: s.instructors.filter((person) => compare(person.name + " " + entityCode(person)).includes(compare(query))).map((person) => {
        const shift = workingHours(person, s.today);
        return { key: person.id, cells: [
          el(Button, { quiet: true, className: "abv-table-link", onClick: () => open("instructor", person.id) }, caption(person.name, entityCode(person))),
          [person.gearbox, person.car].filter(Boolean).join(" · "), person.category || "B",
          person.active ? shift ? mono(shift.start + "–" + shift.end) : "Выходной" : "Запись закрыта",
          s.students.filter((student) => student.instructor === person.id && !student.archived).length,
          el(Button, { quiet: true, onClick: () => go("hours", person.id) }, "Рабочее время"),
        ] };
      }),
    }),
  );
}

export function AdminFinance() {
  const { s, arg, go, open } = useWorkspace();
  const [view, setView] = React.useState(arg === "overdue" ? "debt" : "overview");
  const [from, setFrom] = React.useState(addDays(s.today, -29));
  const [to, setTo] = React.useState(s.today);
  const [kind, setKind] = React.useState("all");
  const [onlyLate, setOnlyLate] = React.useState(arg === "overdue");
  const [query, setQuery] = React.useState("");
  const debts = debtStats(s);
  const late = debts.filter((item) => item.overdue);
  const inPeriod = (entry) => (!from || entry.day >= from) && (!to || entry.day <= to);
  const income = s.payments.filter(inPeriod);
  const expenses = s.expenses.filter(inPeriod);
  const incoming = sum(income, (item) => item.amount);
  const outgoing = sum(expenses, (item) => item.amount);
  const students = namesOf(s.students);
  const debt = sum(debts, (item) => item.debt);
  const overdue = sum(late, (item) => item.overdueAmount);
  const ledger = [
    ...(kind === "expense" ? [] : income.map((item) => ({ ...item, title: "Оплата · " + item.type, person: students.get(item.student), expense: false }))),
    ...(kind === "income" ? [] : expenses.map((item) => ({ ...item, title: "Расход · " + item.type, person: item.payee, expense: true }))),
  ].sort((a, b) => b.day.localeCompare(a.day));
  return el("div", { className: "abv-stack abv-desktop-page" },
    el(Header, { title: view === "debt" ? "Задолженность" : view === "ledger" ? "Финансовые операции" : "Финансы",
      subtitle: view === "debt" ? "По договорам на " + formatDate(s.today) : "Поступления и расходы автошколы",
      actions: [el(Button, { key: "expense", onClick: () => open("abvExpense") }, "Добавить расход"), el(Button, { key: "income", primary: true, onClick: () => open("abvPay") }, "Принять оплату")] }),
    el("div", { className: "abv-stats four" },
      el(Stat, { label: "Поступило", value: money(incoming), tone: "accent", note: "Фактические оплаты за период", action: () => { setKind("income"); setView("ledger"); } }),
      el(Stat, { label: "Расходы", value: money(outgoing), note: "Учтённые расходы за период", action: () => { setKind("expense"); setView("ledger"); } }),
      el(Stat, { label: "Задолженность", value: money(debt), note: "Остаток по договорам", action: () => { setOnlyLate(false); setView("debt"); } }),
      el(Stat, { label: "Просрочено", value: money(overdue), tone: overdue ? "bad" : "", note: "Учеников с просрочкой: " + late.length, action: () => { setOnlyLate(true); setView("debt"); } })),
    view !== "debt" && el(Card, { className: "abv-between abv-summary" }, el("strong", null, "Чистый поток за период"),
      el("strong", { className: incoming >= outgoing ? "good" : "bad" }, (incoming >= outgoing ? "+" : "") + money(incoming - outgoing))),
    el("div", { className: "abv-filterbar" }, el(Segments, { label: "Раздел финансов", value: view, onChange: (value) => { setView(value); setKind("all"); },
      options: [["overview", "Обзор"], ["ledger", "Операции"], ["debt", "Долги"]] }),
      view === "debt" ? el(React.Fragment, null,
        el(Select, { label: "Задолженность", value: onlyLate ? "late" : "all", onChange: (event) => setOnlyLate(event.target.value === "late"),
          options: [["all", "Все долги"], ["late", "Только просроченные"]] }),
        el(SearchBox, { label: "Имя ученика", value: query, onChange: setQuery }))
        : el(React.Fragment, null, dateField("С", from, setFrom), dateField("По", to, setTo),
          view === "ledger" && el(Select, { label: "Тип операции", value: kind, onChange: (event) => setKind(event.target.value), options: [["all", "Все операции"], ["income", "Поступления"], ["expense", "Расходы"]] }),
          el(Button, { onClick: () => go("excel", "export:payments") }, "Экспорт оплат")),
    ),
    view === "debt" ? el(Table, { label: "Задолженность учеников", columns: ["Ученик", "Срок оплаты", "Ближайший взнос", "Просрочено", "Весь долг", ""],
      rows: debts.filter((item) => item.debt && (!onlyLate || item.overdue) && compare(item.person.name).includes(compare(query))).map((item) => ({ key: item.person.id, cells: [
        caption(item.person.name, entityCode(item.person)), item.due ? formatDate(item.due) : "—", mono(money(item.nextAmount)),
        item.overdue ? el(Pill, { tone: "bad" }, money(item.overdueAmount)) : "—", mono(money(item.debt)),
        el(Button, { quiet: true, onClick: () => go("student-card", item.person.id) }, "Карточка"),
      ] })) })
      : el(Table, { label: "Финансовые операции", columns: ["Дата", "Операция", "Контрагент", "Способ", "Сумма", "Документ"],
        rows: (view === "overview" ? ledger.slice(0, 8) : ledger).map((entry) => ({ key: entry.id, cells: [
          formatDate(entry.day), entry.title, entry.person || "—", entry.method || "—",
          el(Pill, { tone: entry.expense ? "" : "good" }, (entry.expense ? "−" : "") + money(entry.amount)),
          entry.expense ? "—" : el(Button, { quiet: true, onClick: () => open("abvReceipt", entry.id) }, entry.code || "Детали"),
        ] })) }),
  );
}

export function AdminGroups() {
  const { s, go, open } = useWorkspace();
  const [query, setQuery] = React.useState("");
  const [archive, setArchive] = React.useState(false);
  const teachers = namesOf(s.instructors);
  return el("div", { className: "abv-stack abv-desktop-page" },
    el(Header, { title: "Учебные группы", subtitle: "Группы теории, преподаватели и состав", actions: el(Button, { primary: true, onClick: () => open("groupEdit") }, "Создать группу") }),
    el("div", { className: "abv-filterbar" }, el(SearchBox, { label: "Найти учебную группу", value: query, onChange: setQuery }),
      el(Select, { label: "Статус группы", value: archive ? "archive" : "", onChange: (event) => setArchive(event.target.value === "archive"), options: [["", "Активные"], ["archive", "Архив"]] })),
    el(Table, { label: "Учебные группы", columns: ["Группа", "Период", "Преподаватель теории", "Ученики", "Журнал"],
      rows: s.groups.filter((group) => Boolean(group.archived) === archive && compare(group.name).includes(compare(query))).map((group) => ({ key: group.id, cells: [
        el(Button, { quiet: true, onClick: () => open("group", group.id) }, group.name),
        formatDate(group.start) + " — " + formatDate(group.end), teachers.get(group.teacher) || "—",
        s.students.filter((person) => person.group === group.id && !person.archived).length,
        el(Button, { quiet: true, onClick: () => go("journal", group.id) }, "Журнал теории"),
      ] })) }),
  );
}

export function TheoryJournal() {
  const { s, arg, act, open, go } = useWorkspace();
  const [day, setDay] = React.useState(s.today);
  const group = s.groups.find((item) => item.id === arg);
  if (!group) return el(Card, null, el(Empty, null, "Группа не найдена"));
  const pupils = s.students.filter((person) => person.group === group.id && !person.archived);
  return el("div", { className: "abv-stack abv-desktop-page" },
    el(Header, { title: "Журнал теории", subtitle: group.name + " · " + group.schedule,
      actions: [el(Button, { key: "groups", onClick: () => go("groups") }, "Все группы"), el(Button, { key: "settings", onClick: () => open("groupEdit", group.id) }, "Настройки группы")] }),
    dateField("Дата занятия", day, (value) => value && setDay(value), { max: s.today }),
    el(Form, { key: day, submit: "Сохранить отметки", onSave: (form) => act((state) => {
      requireRule(day <= state.today, "Выберите прошедший день");
      const current = state.groups.find((item) => item.id === group.id);
      (current.attendance ??= {})[day] = form.getAll("present").map(String);
    }, "Посещаемость сохранена", false) },
    el(Table, { label: "Посещаемость теории", columns: ["Ученик", "Договор", "Присутствовал"],
      rows: pupils.map((person) => ({ key: person.id, cells: [person.name, entityCode(person), el("input", {
        type: "checkbox", name: "present", value: person.id, defaultChecked: group.attendance?.[day]?.includes(person.id), "aria-label": "Присутствовал: " + person.name,
      })] })) }),
    ),
  );
}
