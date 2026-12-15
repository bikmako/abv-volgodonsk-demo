import { React, Clock3 } from "./runtime.js";
import {
  addDays, availabilityPlan, clockTime, copyAvailability, formatDate, formatMinutes,
  isUpcomingSlot, minutesOfDay, publishAvailability, requireRule, updateAvailability, validDay, weekday, workingHours,
} from "./school.js?v=abv3-2";
import { el, useWorkspace, Button, Card, Field, Select, Segments, Row, Form, Notice, Pill, range, weekStart } from "./ui.js?v=abv3-2";

const days = [[1, "Пн"], [2, "Вт"], [3, "Ср"], [4, "Чт"], [5, "Пт"], [6, "Сб"], [0, "Вс"]];
const head = (day) => formatDate(day, { weekday: "short", day: "numeric", month: "short" });

function slotInputs({ at, length, setAt, setLength }) {
  return el("div", { className: "abv-fields-pair" },
    el(Field, { label: "Начало" }, el("input", { type: "time", required: true, value: at, onChange: (event) => setAt(event.target.value) })),
    el(Field, { label: "Продолжительность, мин" }, el("input", { type: "number", min: 15, max: 480, step: 1, inputMode: "numeric", value: length, required: true, onChange: (event) => setLength(event.target.value) })),
  );
}

function Preview({ plan }) {
  if (!plan.length) return null;
  const accepted = plan.filter((item) => !item.error);
  const skipped = plan.length - accepted.length;
  const preview = accepted.length ? accepted : plan;
  return el("div", { className: "abv-stack compact", "aria-live": "polite" },
    el(Notice, { tone: skipped ? "warn" : "good" }, "К публикации: " + accepted.length + (skipped ? " · пропустим " + skipped : "")),
    el(Card, { className: "abv-list" }, preview.slice(0, 5).map(({ slot, error }, index) => el(Row, {
      key: index, icon: Clock3, title: head(slot.day) + " · " + range(slot),
      detail: error || undefined, tail: error ? el(Pill, { tone: "warn" }, "Пропуск") : null,
    }))),
    accepted.length > 5 && el("p", { className: "abv-muted abv-small" }, "И ещё " + (accepted.length - 5) + " окон"),
    skipped > 0 && accepted.length > 0 && el("p", { className: "abv-muted abv-small" }, plan.find((item) => item.error).error),
  );
}

function weeklyDates(from, checked) {
  const end = addDays(weekStart(from), 6);
  const result = [];
  for (let day = from; day <= end; day = addDays(day, 1)) if (checked.includes(weekday(day))) result.push(day);
  return result;
}

function proposalDates(day, at, length, count, gap, mode, checked) {
  if (!validDay(day) || !clockTime(at) || !Number.isInteger(length) || length < 15 || length > 480 ||
      !Number.isInteger(count) || count < 1 || count > 12 || !Number.isInteger(gap) || gap < 0 || gap > 120) return [];
  const dates = mode === "week" ? weeklyDates(day, checked) : [day];
  return dates.flatMap((date) => Array.from({ length: count }, (_, n) => ({
    day: date, at: formatMinutes(minutesOfDay(at) + n * (length + gap)), minutes: length,
  })));
}

function usePlanner(s, teacher, proposals) {
  return React.useMemo(() => teacher && proposals.length ? availabilityPlan(s, teacher.id, proposals) : [], [s, teacher, proposals]);
}

function reportPublication({ promise, say, summary }) {
  return promise.then((ok) => {
    if (ok) say("Добавлено окон: " + summary().added + (summary().skipped ? " · пропущено: " + summary().skipped : ""));
    return ok;
  });
}

function AddWindows({ Sheet }) {
  const { s, me, role, dialog, act, say } = useWorkspace();
  const dayDefault = validDay(dialog.arg) && dialog.arg >= s.today ? dialog.arg : s.today;
  const [id, setId] = React.useState(role === "instructor" ? me : s.instructors.find((item) => item.active && item.id === dialog.id)?.id || s.instructors.find((item) => item.active)?.id || "");
  const teacher = s.instructors.find((item) => item.id === id);
  const [day, setDay] = React.useState(dayDefault);
  const [mode, setMode] = React.useState("one");
  const [at, setAt] = React.useState(teacher ? workingHours(teacher, dayDefault)?.start || teacher.start : "09:00");
  const [length, setLength] = React.useState(String(s.settings.duration));
  const [count, setCount] = React.useState("3");
  const [gap, setGap] = React.useState("0");
  const [checked, setChecked] = React.useState(teacher?.days ?? [1, 2, 3, 4, 5]);
  const proposals = React.useMemo(() => proposalDates(day, at, Number(length), mode === "one" ? 1 : Number(count), mode === "one" ? 0 : Number(gap), mode, checked), [day, at, length, count, gap, mode, checked]);
  const plan = usePlanner(s, teacher, proposals);
  const ready = plan.filter((item) => !item.error).length;
  return el(Sheet, { title: "Добавить свободное время" },
    el(Segments, { label: "Публикация окон", value: mode, onChange: setMode, options: [["one", "Одно окно"], ["day", "Несколько"], ["week", "На неделю"]] }),
    el(Form, { submit: ready ? "Опубликовать · " + ready : "Опубликовать", disabled: !ready, onSave: () => {
      let result;
      return reportPublication({ promise: act((state) => { result = publishAvailability(state, id, proposals, me, { skipConflicts: mode !== "one" }); }), say, summary: () => result });
    } },
    role === "admin" && el(Field, { label: "Инструктор" }, el(Select, {
      value: id, options: s.instructors.filter((item) => item.active).map((item) => [item.id, item.name]),
      onChange: (event) => {
        const next = s.instructors.find((item) => item.id === event.target.value);
        setId(next.id); setChecked(next.days); setAt(workingHours(next, day)?.start || next.start);
      },
    })),
    el(Field, { label: mode === "week" ? "Начать с даты" : "Дата" }, el("input", {
      type: "date", min: s.today, required: true, value: day, onChange: (event) => { setDay(event.target.value); },
    })),
    el(slotInputs, { at, length, setAt, setLength }),
    mode !== "one" && el("div", { className: "abv-fields-pair" },
      el(Field, { label: "Окон в день" }, el("input", { type: "number", min: 1, max: 12, value: count, inputMode: "numeric", required: true, onChange: (event) => setCount(event.target.value) })),
      el(Field, { label: "Пауза между окнами, мин" }, el("input", { type: "number", min: 0, max: 120, value: gap, inputMode: "numeric", required: true, onChange: (event) => setGap(event.target.value) })),
    ),
    mode === "week" && el("fieldset", { className: "abv-week-days" }, el("legend", null, "Дни этой недели"),
      days.map(([key, name]) => el("label", { key, className: "check" },
        el("input", { type: "checkbox", checked: checked.includes(key), onChange: (event) => setChecked((items) => event.target.checked ? [...items, key] : items.filter((item) => item !== key)) }), name))),
    !proposals.length && el(Notice, { tone: "warn" }, "Выберите дату, время, длительность и дни публикации."),
    el(Preview, { plan }),
    ));
}

function CopyWindows({ Sheet }) {
  const { s, me, role, dialog, act, say } = useWorkspace();
  const dayDefault = validDay(dialog.arg) ? dialog.arg : s.today;
  const [id, setId] = React.useState(role === "instructor" ? me : s.instructors.find((item) => item.active && item.id === dialog.id)?.id || s.instructors.find((item) => item.active)?.id || "");
  const teacher = s.instructors.find((item) => item.id === id);
  const [mode, setMode] = React.useState("week");
  const [source, setSource] = React.useState(dayDefault);
  const [target, setTarget] = React.useState(addDays(weekStart(dayDefault >= s.today ? dayDefault : s.today), 7));
  const from = mode === "week" && validDay(source) ? weekStart(source) : source;
  const to = mode === "week" && validDay(target) ? weekStart(target) : target;
  const period = mode === "week" ? 7 : 1;
  const proposals = React.useMemo(() => validDay(from) && validDay(to) && from !== to && teacher
    ? copyAvailability(s, teacher.id, from, to, period) : [], [s, teacher, from, to, period]);
  const plan = usePlanner(s, teacher, proposals);
  const ready = plan.filter((item) => !item.error).length;
  return el(Sheet, { title: "Копировать расписание" },
    el(Notice, null, "Копируются время и длительность. Записи учеников остаются на своих местах."),
    el(Segments, { label: "Период копирования", value: mode, onChange: setMode, options: [["day", "День"], ["week", "Неделя"]] }),
    el(Form, { submit: ready ? "Скопировать · " + ready : "Скопировать", disabled: !ready, onSave: () => {
      let result;
      return reportPublication({ promise: act((state) => {
        const currentPlan = copyAvailability(state, id, from, to, period);
        requireRule(JSON.stringify(currentPlan) === JSON.stringify(proposals), "Исходное расписание изменилось. Проверьте копирование ещё раз.");
        result = publishAvailability(state, id, currentPlan, me, { skipConflicts: true });
      }), say, summary: () => result });
    } },
    role === "admin" && el(Field, { label: "Инструктор" }, el(Select, { value: id, onChange: (event) => setId(event.target.value), options: s.instructors.filter((item) => item.active).map((item) => [item.id, item.name]) })),
    el("div", { className: "abv-fields-pair" },
      el(Field, { label: mode === "week" ? "Дата исходной недели" : "Исходная дата" }, el("input", { type: "date", required: true, value: source, onChange: (event) => setSource(event.target.value) })),
      el(Field, { label: mode === "week" ? "Дата целевой недели" : "Целевая дата" }, el("input", { type: "date", min: s.today, required: true, value: target, onChange: (event) => setTarget(event.target.value) }))),
    mode === "week" && validDay(from) && validDay(to) && el("p", { className: "abv-muted abv-small" },
      head(from) + " — " + head(addDays(from, 6)) + " → " + head(to) + " — " + head(addDays(to, 6))),
    !proposals.length && el(Notice, { tone: "warn" }, from === to ? "Выберите другой день или неделю." : "В исходном расписании нет окон для копирования."),
    el(Preview, { plan }),
  ));
}

function EditWindow({ Sheet }) {
  const { s, me, role, dialog, act, open } = useWorkspace();
  const slot = s.slots.find((item) => item.id === dialog.id);
  const [day, setDay] = React.useState(slot?.day || s.today);
  const [at, setAt] = React.useState(slot?.at || "09:00");
  const [length, setLength] = React.useState(String(slot?.minutes ?? 90));
  if (!slot || (role !== "admin" && slot.instructor !== me)) {
    return el(Sheet, { title: "Окошко недоступно" }, el(Notice, { tone: "warn" }, "Расписание изменилось. Откройте актуальный день."));
  }
  if (slot.student) {
    const student = s.students.find((person) => person.id === slot.student);
    return el(Sheet, { title: "Окошко уже занято" },
      el(Notice, { tone: "warn" }, "На это время уже записан ученик" + (student ? " · " + student.name : "") + "."),
      el(Button, { primary: true, onClick: () => open("abvLesson", slot.id) }, "Открыть занятие"));
  }
  const closed = slot.status === "blocked";
  return el(Sheet, { title: closed ? "Закрытое окошко" : "Изменить свободное окошко" },
    !isUpcomingSlot(s, slot) ? el(Notice, { tone: "warn" }, "Прошедшее окошко изменить нельзя.") : el(React.Fragment, null,
      el(Form, { submit: closed ? "Открыть для записи" : "Сохранить окошко", onSave: () => act(
        (state) => updateAvailability(state, slot.id, me, { day, at, minutes: Number(length) }),
        closed ? "Окошко открыто для записи" : "Свободное окошко обновлено",
      ) },
      el(Field, { label: "Дата" }, el("input", { type: "date", value: day, min: s.today, required: true, onChange: (event) => setDay(event.target.value) })),
      el(slotInputs, { at, length, setAt, setLength }),
      el(Notice, null, "Если ученик успел забронировать время, приложение предупредит и сохранит запись.")),
      el(Button, { quiet: true, danger: true, onClick: () => open("abvDeleteWindow", slot.id) }, "Удалить окошко")),
  );
}

function DeleteWindow({ Sheet }) {
  const { s, dialog, me, role, act } = useWorkspace();
  const slot = s.slots.find((item) => item.id === dialog.id);
  if (!slot || (role !== "admin" && slot.instructor !== me))
    return el(Sheet, { title: "Окошко недоступно" }, el(Notice, { tone: "warn" }, "Расписание изменилось."));
  return el(Sheet, { title: "Удалить окошко" },
    el(Notice, { tone: slot.student ? "warn" : "accent" }, slot.student ? "На это время уже записан ученик." : formatDate(slot.day) + " · " + range(slot)),
    !slot.student && el(Form, { submit: "Подтвердить удаление", onSave: () => act((state) => updateAvailability(state, slot.id, me, null), "Окошко удалено") }));
}

export function AvailabilityDialog({ Sheet }) {
  const { dialog, role } = useWorkspace();
  if (role === "student") return el(Sheet, { title: "Управление расписанием" }, el(Notice, null, "Свободное время выставляет инструктор."));
  const Dialog = { abvAvailability: AddWindows, abvCopyWindows: CopyWindows, abvWindow: EditWindow, abvDeleteWindow: DeleteWindow }[dialog.kind];
  return el(Dialog, { Sheet });
}
