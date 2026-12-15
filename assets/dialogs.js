import { React, CalendarClock, CalendarDays } from "./runtime.js";
import {
  addDays, bookSlot, cancelSlot, changeInstallment, demoNow, finishSlot, formatDate, isUpcomingSlot, moveSlot,
  newId, recordPayment, requireRule, reservedMinutes, setReleasePolicy, startSlot, studentBalance, updateWorkingHours, validDay,
} from "./school.js?v=abv3-2";
import {
  el, useWorkspace, Button, Card, Field, Select, Row, Form, Notice, Empty,
  availableSlots, hours, money, range, statusPill, values,
} from "./ui.js?v=abv3-2";
import { LessonCard } from "./personal.js?v=abv3-2";
import { AvailabilityDialog } from "./availability.js?v=abv3-2";

const methods = ["Наличные", "Карта", "Перевод"].map((method) => [method, method]);
const isOwnLesson = (role, me, slot) => role === "admin" || (role === "instructor" ? slot.instructor === me : slot.student === me);
const checkLesson = (state, id, role, me) => {
  const latest = state.slots.find((item) => item.id === id);
  requireRule(latest && isOwnLesson(role, me, latest), "Занятие недоступно");
  return latest;
};

function LessonDialog({ Sheet, slot, kind }) {
  const { s, role, me, act, open, close, go } = useWorkspace();
  const instructor = s.instructors.find((person) => person.id === slot.instructor);
  const student = s.students.find((person) => person.id === slot.student);
  if (!student || !isOwnLesson(role, me, slot)) return el(Sheet, { title: "Занятие недоступно" }, el(Empty));
  if (kind === "abvFinish") return el(Finish, { Sheet, slot, student });
  if (kind === "abvMove" && role === "admin") return el(Move, { Sheet, slot, student });
  if (kind === "abvCancel" && role !== "instructor") return el(Sheet, { title: "Отменить занятие" },
    el(LessonCard, { slot, instructor, title: student.name }),
    el("p", null, slot.closeOnCancel ? "Инструктор закрыл это время для повторной записи. Остаток часов не изменится." : "Окно снова станет доступно. Остаток часов не изменится."),
    el(Form, { submit: "Подтвердить отмену", onSave: () => act((state) => {
      checkLesson(state, slot.id, role, me);
      cancelSlot(state, slot.id, me);
    }, "Занятие отменено") }),
  );
  const balance = studentBalance(s, student.id);
  const canChange = role === "admin" || (role === "student" && isUpcomingSlot(s, slot) &&
    +new Date(slot.day + "T" + slot.at) - +demoNow(s) >= s.settings.cancelHours * 3600000);
  return el(Sheet, { title: "Занятие по вождению" },
    el("p", { className: "abv-muted" }, (slot.code || (slot.id.startsWith("ВЖ-") ? slot.id : "")) + " · " + formatDate(slot.day)),
    el(LessonCard, { slot, instructor, title: role === "student" ? instructor?.name : student.name, showStatus: true }),
    role !== "student" && student.phone && el("a", { className: "button abv-phone-link", href: "tel:" + student.phone.replace(/[^+\d]/g, "") }, "Позвонить · " + student.phone),
    el(Card, { className: "abv-list" }, el(Row, { title: "Доступно часов", tail: el("strong", null, hours(balance.leftMinutes)) })),
    slot.status === "done" && el(Notice, { tone: "good" }, "Списано " + hours(slot.actual ?? slot.minutes)),
    slot.status === "booked" && canChange && el(Card, { className: "abv-list" },
      el(Row, { icon: CalendarClock, title: "Перенести запись", detail: "Выбрать другое свободное время", onClick: () => role === "student" ? go("book", slot.id) : open("abvMove", slot.id) }),
      el(Row, { icon: CalendarDays, title: "Отменить запись", detail: "Освободить время в расписании", onClick: () => open("abvCancel", slot.id) })),
    slot.status === "booked" && role === "student" && !canChange &&
      el(Notice, null, "Срок самостоятельного переноса или отмены истёк. Свяжитесь с администратором."),
    slot.status === "booked" && role === "instructor" && el(React.Fragment, null,
      el(Notice, { tone: "warn" }, slot.closeOnCancel ? "Ученик уже записан. При отмене это время останется закрытым." : "Ученик уже записан. Изменить время может ученик или администратор."),
      isUpcomingSlot(s, slot) && el(Button, { onClick: () => act((state) => setReleasePolicy(state, slot.id, me, !slot.closeOnCancel),
        slot.closeOnCancel ? "Окошко откроется после отмены" : "Окошко останется закрытым после отмены", false) },
      slot.closeOnCancel ? "Открывать после отмены" : "Закрыть после отмены")),
    role !== "student" && (slot.status === "started" || (slot.status === "booked" && !isUpcomingSlot(s, slot))) &&
      el(Button, { primary: true, className: "abv-full", onClick: () => open("abvFinish", slot.id) }, "Завершить занятие"),
  );
}

function Finish({ Sheet, slot, student }) {
  const { s, role, me, act, open } = useWorkspace();
  const [actual, setActual] = React.useState(String(slot.minutes));
  const balance = studentBalance(s, student.id);
  const number = Number(actual);
  const maximum = Math.min(480, balance.leftMinutes - reservedMinutes(s, student.id, [slot.id]));
  const invalid = !Number.isInteger(number) || number <= 0 || number > maximum;
  return el(Sheet, { title: "Завершить занятие" },
    el("p", { className: "abv-muted" }, student.name + " · " + (slot.code || slot.id)),
    el(Card, { className: "abv-list" }, el(Row, { title: "Начало", tail: slot.at }), el(Row, { title: "Запланировано", tail: hours(slot.minutes) })),
    el(Form, { submit: "Завершить и списать", disabled: invalid, onSave: (form) => act((state) => {
      const current = checkLesson(state, slot.id, role, me);
      requireRule(role !== "student", "Завершение доступно инструктору");
      if (current.status === "booked") startSlot(state, current.id, me);
      finishSlot(state, current.id, number, values(form, "comment"), me);
    }, "Занятие завершено · списано " + hours(number)) },
    el(Field, { label: "Фактическая продолжительность, мин" },
      el("input", { type: "number", min: 1, max: 480, step: 1, required: true, value: actual, onChange: (event) => setActual(event.target.value) })),
    el("div", { className: "abv-actions" },
      el(Button, { primary: number === slot.minutes - 10, disabled: slot.minutes <= 10, onClick: () => setActual(String(slot.minutes - 10)) }, "−10 мин"),
      el(Button, { primary: number === slot.minutes, onClick: () => setActual(String(slot.minutes)) }, "По плану")),
    el(Card, { className: "abv-list" },
      el(Row, { title: "Будет списано", tail: el("strong", null, hours(number || 0)) }),
      el(Row, { title: "Остаток после занятия", tail: el("strong", { className: "accent" }, hours(balance.leftMinutes - (number || 0))) })),
    invalid && el(Notice, { tone: "bad" }, "Укажите от 1 минуты в пределах доступных часов."),
    el(Field, { label: "Комментарий" }, el("textarea", { name: "comment", rows: 2, maxLength: 300 })),
    ),
    el(Button, { quiet: true, onClick: () => open("abvLesson", slot.id) }, "К занятию"),
  );
}

function Move({ Sheet, slot, student }) {
  const { s, role, me, act } = useWorkspace();
  const available = availableSlots(s, student.id, role === "instructor" ? me : "", slot.id);
  const [id, setId] = React.useState("");
  const names = new Map(s.instructors.map((item) => [item.id, item.name]));
  return el(Sheet, { title: "Перенести занятие" },
    el("p", null, student.name + " · " + formatDate(slot.day) + ", " + range(slot)),
    available.length ? el(Form, { submit: "Подтвердить перенос", disabled: !id, onSave: () => act((state) => {
      checkLesson(state, slot.id, role, me);
      requireRule(role === "admin" || state.slots.find((item) => item.id === id)?.instructor === me, "Выберите своё свободное окно");
      moveSlot(state, slot.id, id, me);
    }, "Занятие перенесено") },
    el(Field, { label: "Новое время" }, el(Select, {
      value: id, onChange: (event) => setId(event.target.value),
      options: [["", "Выберите свободный интервал"], ...available.map((item) => [item.id, formatDate(item.day) + " · " + range(item) + " · " + names.get(item.instructor)])],
    })), el(Notice, null, "Текущее окно освободится после подтверждения."))
      : el(Empty, null, "Свободных интервалов нет"),
  );
}

function Assign({ Sheet }) {
  const { s, me, role, dialog, act, open } = useWorkspace();
  const [student, setStudent] = React.useState("");
  const [slotId, setSlotId] = React.useState(dialog.id || "");
  const available = availableSlots(s, student, role === "instructor" ? me : "");
  const target = available.find((item) => item.id === slotId);
  const picked = dialog.id && s.slots.find((item) => item.id === dialog.id);
  const balance = student ? studentBalance(s, student) : null;
  const day = dialog.arg || s.today;
  const ordered = [...available.filter((item) => item.day === day), ...available.filter((item) => item.day !== day)];
  const names = new Map(s.instructors.map((item) => [item.id, item.name]));
  return el(Sheet, { title: "Быстрая запись" },
    picked && el(Notice, null, "Свободный интервал · " + formatDate(picked.day) + ", " + range(picked)),
    el(Form, { submit: "Записать ученика", disabled: !student || !target, onSave: () => act((state) => {
      requireRule(role === "admin" || state.slots.find((item) => item.id === slotId)?.instructor === me, "Выберите своё свободное окно");
      bookSlot(state, slotId, student, me);
    }, "Ученик записан") },
    el(Field, { label: "Ученик" }, el(Select, {
      value: student, onChange: (event) => setStudent(event.target.value),
      options: [["", "Выберите ученика"], ...s.students.filter((item) => !item.archived).map((item) => [item.id, item.name])],
    })),
    el(Field, { label: "Свободный интервал" }, el(Select, {
      value: target?.id ?? "", onChange: (event) => setSlotId(event.target.value),
      options: [["", "Выберите время"], ...ordered.map((item) => [item.id, formatDate(item.day) + " · " + range(item) + (role === "admin" ? " · " + names.get(item.instructor) : "")])],
    })),
    balance && el(Notice, null, "Доступно до занятия · " + hours(balance.leftMinutes)),
    ),
    el(Button, { quiet: true, onClick: () => open("newSlot", undefined, day) }, "Добавить интервал"),
  );
}

function WorkHours({ Sheet }) {
  const { s, me, role, dialog, act } = useWorkspace();
  const instructor = s.instructors.find((item) => item.id === dialog.id);
  const exception = Boolean(dialog.arg);
  const source = instructor?.exceptions?.find((item) => item.day === dialog.arg) || instructor;
  const [closed, setClosed] = React.useState(source?.closed ?? false);
  if (!instructor || (role !== "admin" && me !== instructor.id)) return el(Sheet, { title: "График недоступен" }, el(Empty));
  return el(Sheet, { title: exception ? "Исключение в графике" : "Редактировать график" },
    el("p", { className: "abv-muted" }, instructor.name),
    el(Form, { submit: "Сохранить график", onSave: (form) => act((state) => {
      updateWorkingHours(state, instructor.id, {
        ...(exception ? { closed } : { days: form.getAll("days").map(Number) }),
        start: values(form, "start"), end: values(form, "end"),
        breakStart: values(form, "breakStart"), breakEnd: values(form, "breakEnd"),
      }, exception ? values(form, "day") : "");
    }, "Рабочий график обновлён") },
    exception
      ? el(React.Fragment, null,
        el(Field, { label: "Дата" }, el("input", { type: "date", name: "day", min: s.today, required: true, readOnly: dialog.arg !== "exception", defaultValue: dialog.arg === "exception" ? addDays(s.today, 1) : dialog.arg })),
        el("label", { className: "check" }, el("input", { type: "checkbox", checked: closed, onChange: (event) => setClosed(event.target.checked) }), "Закрыть запись на этот день"))
      : el("fieldset", { className: "abv-days-edit" }, el("legend", null, "Рабочие дни"),
        [1, 2, 3, 4, 5, 6, 0].map((day) => el("label", { className: "check", key: day }, el("input", { type: "checkbox", name: "days", value: day, defaultChecked: instructor.days.includes(day) }), ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"][day]))),
    !closed && el(React.Fragment, null,
      el("div", { className: "abv-fields-pair" },
        el(Field, { label: "Начало смены" }, el("input", { type: "time", name: "start", required: true, defaultValue: source.start || instructor.start })),
        el(Field, { label: "Конец смены" }, el("input", { type: "time", name: "end", required: true, defaultValue: source.end || instructor.end }))),
      el("div", { className: "abv-fields-pair" },
        el(Field, { label: "Перерыв с" }, el("input", { type: "time", name: "breakStart", defaultValue: source.breakStart })),
        el(Field, { label: "Перерыв до" }, el("input", { type: "time", name: "breakEnd", defaultValue: source.breakEnd }))),
    ),
    el(Notice, null, "График сохраняется только без конфликтов с будущими занятиями."),
    ),
  );
}

function AcceptPayment({ Sheet }) {
  const { s, act, dialog } = useWorkspace();
  const [id, setId] = React.useState(dialog.id || s.students.find((item) => !item.archived && studentBalance(s, item.id).debt)?.id || "");
  const [kind, setKind] = React.useState("Договор");
  const student = s.students.find((person) => person.id === id);
  const balance = student ? studentBalance(s, id) : null;
  return el(Sheet, { title: "Принять оплату" }, el(Form, { submit: "Зачислить оплату", disabled: !id, onSave: (form) => act((state) => recordPayment(state, {
    id: newId(), student: id, day: values(form, "day"), amount: Number(values(form, "amount")),
    type: kind, hours: kind === "Договор" ? 0 : Number(values(form, "hours")), method: values(form, "method"), history: [],
  }), "Оплата зачислена") },
  el(Field, { label: "Ученик" }, el(Select, { value: id, onChange: (event) => setId(event.target.value), options: [["", "Выберите ученика"], ...s.students.filter((item) => !item.archived).map((item) => [item.id, item.name])] })),
  el(Field, { label: "Назначение" }, el(Select, { value: kind, onChange: (event) => setKind(event.target.value), options: [["Договор", "Договор"], ["Доп. занятия", "Дополнительные занятия"]] })),
  kind === "Договор" && balance && el(Notice, null, "По договору к оплате " + money(balance.debt) + (balance.overdue ? " · просрочено " + money(balance.overdueAmount) : "")),
  kind !== "Договор" && el(Field, { label: "Дополнительные часы" }, el("input", { type: "number", name: "hours", required: true, min: 0.25, step: 0.25, max: 100 })),
  el(Field, { label: "Сумма, ₽" }, el("input", { key: id + kind, type: "number", name: "amount", required: true, min: 0.01, max: kind === "Договор" && balance ? balance.debt : 10e6, step: 0.01, defaultValue: kind === "Договор" ? balance?.nextAmount || "" : "" })),
  el(Field, { label: "Способ оплаты" }, el(Select, { name: "method", defaultValue: "Карта", options: methods })),
  el(Field, { label: "Дата" }, el("input", { type: "date", max: s.today, name: "day", defaultValue: s.today, required: true })),
  ));
}

function Expense({ Sheet }) {
  const { s, act } = useWorkspace();
  return el(Sheet, { title: "Добавить расход" }, el(Form, { submit: "Сохранить расход", onSave: (form) => act((state) => {
    const day = values(form, "day");
    const amount = Number(values(form, "amount"));
    const payee = values(form, "payee");
    requireRule(validDay(day) && day <= state.today && amount > 0 && amount <= 1e7 && payee, "Проверьте дату, сумму и контрагента");
    state.expenses.unshift({ id: newId(), day, amount, payee, type: values(form, "type"), method: values(form, "method") });
  }, "Расход сохранён") },
  el(Field, { label: "Категория" }, el(Select, { name: "type", options: ["Топливо", "Обслуживание", "Аренда", "Прочее"].map((type) => [type, type]) })),
  el(Field, { label: "Сумма, ₽" }, el("input", { type: "number", required: true, min: 0.01, max: 10e6, step: 0.01, name: "amount" })),
  el(Field, { label: "Контрагент" }, el("input", { name: "payee", required: true, maxLength: 100 })),
  el(Field, { label: "Способ оплаты" }, el(Select, { name: "method", defaultValue: "Карта", options: methods })),
  el(Field, { label: "Дата" }, el("input", { type: "date", name: "day", max: s.today, defaultValue: s.today, required: true })),
  ));
}

function Installment({ Sheet }) {
  const { s, act, dialog } = useWorkspace();
  const balance = studentBalance(s, dialog.id);
  const editable = balance.installments.filter((entry) => !entry.paid);
  const choices = balance.installments.length ? editable : [{ id: "", day: balance.due, amount: balance.nextAmount }];
  const [chosen, setChosen] = React.useState(dialog.arg ?? choices[0]?.id ?? "");
  const item = choices.find((entry) => entry.id === chosen);
  return el(Sheet, { title: "График рассрочки" },
    !choices.length ? el(Empty, null, "Нет неоплаченных взносов для изменения") : el(Form, { submit: "Сохранить срок", onSave: (form) => act(
      (state) => changeInstallment(state, dialog.id, chosen, values(form, "day")), "Срок взноса обновлён",
    ) },
    el(Field, { label: "Взнос" }, el(Select, { value: chosen, onChange: (event) => setChosen(event.target.value), options: choices.map((entry) => [entry.id, formatDate(entry.day) + " · " + money(entry.amount)]) })),
    el(Field, { label: "Новый срок" }, el("input", { type: "date", key: chosen, name: "day", required: true, defaultValue: item?.day })),
    el(Notice, null, "Сумма договора и внесённые оплаты сохраняются.")),
  );
}

export function WorkspaceDialog({ Sheet }) {
  const { s, me, role, dialog } = useWorkspace();
  const kind = dialog.kind;
  if (["abvAvailability", "abvCopyWindows", "abvWindow", "abvDeleteWindow"].includes(kind)) return el(AvailabilityDialog, { Sheet });
  if (kind === "abvHours") return el(WorkHours, { Sheet });
  if (kind === "abvAssign") return role === "admin" && el(Assign, { Sheet });
  if (kind === "abvPay") return role === "admin" && el(AcceptPayment, { Sheet });
  if (kind === "abvExpense") return role === "admin" && el(Expense, { Sheet });
  if (kind === "abvInstallment") return role === "admin" && el(Installment, { Sheet });
  if (kind === "abvReceipt") {
    const payment = s.payments.find((item) => item.id === dialog.id && (role === "admin" || item.student === me));
    return el(Sheet, { title: "Платёж принят" }, payment ? el(Card, { className: "abv-list" },
      el(Row, { title: "Сумма", tail: money(payment.amount) }), el(Row, { title: "Дата", tail: formatDate(payment.day) }),
      el(Row, { title: "Способ оплаты", tail: payment.method || "—" }), el(Row, { title: "Документ", tail: payment.code || payment.type })) : el(Empty));
  }
  const slot = s.slots.find((item) => item.id === dialog.id);
  return slot ? el(LessonDialog, { Sheet, slot, kind }) : el(Sheet, { title: "Занятие недоступно" }, el(Empty));
}
