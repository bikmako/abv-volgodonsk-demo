import { React, ChevronRight, Search } from "./runtime.js";
import { addDays, fitsHours, formatDate, formatMoney, isUpcomingSlot, minutesOfDay, reservedMinutes, slotEnd, slotLabels, sortSlots, studentBalance } from "./school.js?v=abv3-2";

export const el = React.createElement;
export const SchoolContext = React.createContext(null);
export const useWorkspace = () => React.useContext(SchoolContext);

export function Button({ children, primary, quiet, danger, icon, className = "", type = "button", ...attributes }) {
  return el("button", {
    ...attributes, type,
    className: ["button", primary && "primary", quiet && "quiet", danger && "danger", className].filter(Boolean).join(" "),
  }, icon && el(icon, { size: 17, "aria-hidden": true }), children);
}

export function Header({ title, subtitle, actions }) {
  return el("header", { className: "abv-page-head" },
    el("div", null, el("h1", null, title), subtitle && el("p", null, subtitle)),
    actions && el("div", { className: "abv-actions" }, actions),
  );
}

export function Subtitle({ children, action }) {
  return el("div", { className: "abv-subtitle" }, el("h2", null, children), action);
}

export function Card({ children, className = "", ...attributes }) {
  return el("section", { className: "abv-card " + className, ...attributes }, children);
}

export function Stat({ label, value, note, tone, action }) {
  const shape = action ? "button" : "section";
  return el(shape, { type: action ? "button" : undefined, onClick: action, className: "abv-card abv-stat" },
    el("small", null, label), el("strong", { className: tone || "" }, value), el("small", null, note),
  );
}

export function Segments({ options, value, onChange, label }) {
  return el("div", { className: "abv-segments", role: "group", "aria-label": label },
    options.map(([key, title]) => el("button", { key, type: "button", "aria-pressed": key === value, onClick: () => onChange(key) }, title)),
  );
}

export function Field({ label, children }) {
  return el("label", { className: "field abv-field" }, el("span", null, label), React.cloneElement(children, { "aria-label": label }));
}

export function Select({ label, options, ...props }) {
  return el("select", { "aria-label": label, ...props }, options.map(([value, name]) => el("option", { value, key: value }, name)));
}

export function SearchBox({ value, onChange, label = "Поиск" }) {
  return el("label", { className: "abv-search" }, el(Search, { size: 16, "aria-hidden": true }),
    el("input", { type: "search", placeholder: label, "aria-label": label, value, onChange: (event) => onChange(event.target.value) }),
  );
}

export function Row({ icon, title, detail, tail, onClick, className = "" }) {
  return el(onClick ? "button" : "div", {
    type: onClick ? "button" : undefined, onClick, className: "abv-row " + className,
  }, icon && el("span", { className: "abv-row-icon" }, el(icon, { size: 18 })),
  el("span", { className: "abv-row-label" }, el("strong", null, title), detail && el("small", null, detail)),
  tail,
  onClick && el(ChevronRight, { size: 16, className: "abv-row-arrow", "aria-hidden": true }));
}

export function Pill({ tone = "", children }) {
  return el("span", { className: "abv-pill " + tone }, children);
}

export function Empty({ children = "Пока нет записей" }) {
  return el("p", { className: "abv-empty" }, children);
}

export function Notice({ children, tone = "accent", role }) {
  return el("p", { className: "abv-notice " + tone, role }, children);
}

export function Table({ columns, rows, label, empty }) {
  return rows.length ? el("div", { className: "abv-table-wrap", tabIndex: 0, "aria-label": label },
    el("table", { className: "abv-table" },
      el("thead", null, el("tr", null, columns.map((entry, index) => el("th", { key: index, scope: "col" }, entry)))),
      el("tbody", null, rows.map(({ key, cells, tone }) => el("tr", { key, className: tone || "" },
        cells.map((cell, index) => el("td", { key: index }, cell)),
      ))),
    ),
  ) : el(Card, null, el(Empty, null, empty));
}

export function Form({ onSave, children, submit = "Сохранить", disabled }) {
  const [busy, setBusy] = React.useState(false);
  return el("form", { className: "abv-form", onSubmit: async (event) => {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    setBusy(true);
    try { await onSave(values); }
    finally { setBusy(false); }
  } }, children, el(Button, { primary: true, type: "submit", disabled: busy || disabled }, busy ? "Сохраняем…" : submit));
}

export const values = (form, key) => String(form.get(key) ?? "").trim();
export const money = (value) => formatMoney(value);
export const hours = (minutes) => {
  const rounded = Math.max(0, Math.round(minutes));
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return [h ? h + " ч" : "", m ? m + " мин" : ""].filter(Boolean).join(" ") || "0 ч";
};
export const mono = (value) => el("span", { className: "abv-mono" }, value);
export const datestr = (day) => formatDate(day, { weekday: "long", day: "numeric", month: "long" });
export const upperFirst = (value) => value[0].toLocaleUpperCase("ru-RU") + value.slice(1);
export const range = (slot) => slot.at + "–" + slotEnd(slot);
export const caption = (title, value) => el("span", { className: "abv-cell" }, el("strong", null, title), value && el("small", null, value));
export const hasFuture = (slot, today) => slot.day >= today && ["booked", "started"].includes(slot.status);
export const weekStart = (day) => addDays(day, -(new Date(day + "T12:00").getDay() + 6) % 7);

export function statusPill(slot) {
  return el(Pill, { tone: { booked: "accent", started: "accent", done: "good", missed: "bad", cancelled: "muted" }[slot.status] }, slot.status === "done" ? "Завершено" : slot.status === "cancelled" ? "Отменено" : slotLabels[slot.status]);
}

export function WeekStrip({ start, selected, onSelect, enabled }) {
  const names = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  return el("div", { className: "abv-week-strip", role: "group", "aria-label": "Дни недели" }, names.map((name, index) => {
    const day = addDays(start, index);
    return el("button", { type: "button", key: day, "aria-label": datestr(day), "aria-pressed": day === selected, disabled: enabled && !enabled.has(day), onClick: () => onSelect(day) }, el("small", null, name), el("strong", null, Number(day.slice(-2))));
  }));
}

export function availableSlots(school, studentId, instructorId = "", except = null) {
  const pupil = school.students.find((person) => person.id === studentId && !person.archived);
  if (studentId && !pupil) return [];
  const remaining = pupil ? studentBalance(school, studentId).leftMinutes - reservedMinutes(school, studentId, [except]) : Infinity;
  const instructors = new Map(school.instructors.filter((item) => item.active).map((item) => [item.id, item]));
  return sortSlots(school.slots.filter((candidate) => {
    const instructor = instructors.get(candidate.instructor);
    if (!instructor || candidate.status !== "free" || (instructorId && candidate.instructor !== instructorId) ||
      candidate.minutes > remaining || !isUpcomingSlot(school, candidate) || !fitsHours(instructor, candidate.day, candidate.at, candidate.minutes)) return false;
    if (!pupil) return true;
    const start = minutesOfDay(candidate.at);
    return !school.slots.some((slot) => slot.id !== except && slot.student === studentId &&
      slot.day === candidate.day && minutesOfDay(slot.at) < start + candidate.minutes && minutesOfDay(slot.at) + slot.minutes > start);
  }));
}
