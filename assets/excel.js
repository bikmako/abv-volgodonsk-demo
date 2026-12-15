import {
  addDays, bookSlot, createSlot, formatMinutes, minutesOfDay, newId,
  recordPayment, requireRule, setHourOpening, studentBalance,
  validDay, clockTime, validateSlot,
} from "./school.js?v=abv3-2";

const field = (key, label, aliases = [], required = true) => ({ key, label, aliases, required });
export const excelTypes = {
  students: {
    name: "Ученики", detail: "Карточка, договор, телефон и учебная группа",
    fields: [
      field("code", "Номер договора", ["Договор", "Код"]),
      field("name", "Имя и фамилия", ["ФИО", "Ученик"]),
      field("phone", "Телефон"),
      field("group", "Группа", ["Код группы"]),
      field("instructor", "Код инструктора", ["Инструктор"], false),
      field("category", "Категория", [], false),
      field("fee", "Стоимость договора", ["Стоимость"], false),
      field("hours", "Часы по договору", ["Часы"], false),
    ],
  },
  instructors: {
    name: "Инструкторы", detail: "Код, категория и автомобиль инструктора",
    fields: [
      field("code", "Код инструктора", ["Код", "Инструктор"]),
      field("name", "Имя и фамилия", ["ФИО"]),
      field("category", "Категория"),
      field("car", "Автомобиль", ["Машина"]),
      field("gearbox", "Коробка передач", ["КПП"], false),
      field("start", "Начало смены", [], false),
      field("end", "Конец смены", [], false),
      field("branch", "Филиал", [], false),
    ],
  },
  payments: {
    name: "Оплаты", detail: "Код операции, сумма, дата, договор и способ оплаты",
    fields: [
      field("code", "Код платежа", ["Код операции", "Номер платежа"]),
      field("student", "Номер договора", ["Договор"]),
      field("day", "Дата платежа", ["Дата"]),
      field("amount", "Сумма", ["Сумма в рублях"]),
      field("method", "Способ оплаты", ["Способ"]),
    ],
  },
  hours: {
    name: "Оставшиеся часы", detail: "Начальный остаток для договора на выбранную дату",
    fields: [
      field("student", "Номер договора", ["Договор"]),
      field("minutes", "Остаток чч:мм", ["Остаток", "Оставшиеся часы"]),
      field("day", "Дата среза", ["На дату", "Дата"]),
    ],
  },
  schedule: {
    name: "Расписание", detail: "Будущие занятия, время и участники",
    fields: [
      field("code", "Код занятия", ["Занятие", "Код"]),
      field("student", "Номер договора", ["Договор"]),
      field("instructor", "Код инструктора", ["Инструктор"]),
      field("start", "Начало", ["Дата и время начала"]),
      field("end", "Окончание", ["Конец", "Дата и время конца"]),
      field("place", "Место встречи", ["Место"], false),
    ],
  },
};

const nameOf = (value) => String(value ?? "").trim();
const normalized = (value) => nameOf(value).toLocaleLowerCase("ru-RU").replace(/ё/g, "е").replace(/\s+/g, " ");
export const entityCode = (item) => item?.code || item?.id || "";
const num = (value) => Number(nameOf(value).replace(/[\s₽]/g, "").replace(",", "."));
const activeStudent = (state, code) => state.students.find((person) => normalized(entityCode(person)) === normalized(code) && !person.archived);
const activeInstructor = (state, code) => state.instructors.find((person) => normalized(entityCode(person)) === normalized(code) && person.active);
const supportedMethod = (value) => ["Наличные", "Карта", "Перевод"].find((item) => normalized(item) === normalized(value));

function sheetApi() {
  requireRule(globalThis.XLSX?.read, "Библиотека Excel не загрузилась. Обновите страницу.");
  return globalThis.XLSX;
}

export async function readWorkbook(file) {
  requireRule(file && /\.xlsx$/i.test(file.name) && file.size <= 10 * 1024 * 1024, "Выберите файл .xlsx размером до 10 МБ");
  const xlsx = sheetApi();
  let book;
  try {
    book = xlsx.read(await file.arrayBuffer(), { type: "array", sheetRows: 2002 });
  } catch {
    throw new Error("Не удалось прочитать книгу Excel");
  }
  requireRule(book.SheetNames.length, "В книге нет листов");
  return { name: file.name, size: file.size, book, date1904: Boolean(book.Workbook?.WBProps?.date1904) };
}

export function readSheet(workbook, name) {
  const sheet = workbook.book.Sheets[name];
  requireRule(sheet, "Выберите лист Excel");
  requireRule(!sheet["!fullref"] || sheetApi().utils.decode_range(sheet["!fullref"]).e.r < 2001, "На одном листе допускается до 2000 строк");
  const matrix = sheetApi().utils.sheet_to_json(sheet, { header: 1, defval: "", blankrows: true });
  const firstLine = sheet["!ref"] ? sheetApi().utils.decode_range(sheet["!ref"]).s.r : 0;
  const header = (matrix[0] ?? []).map(nameOf);
  requireRule(header.some(Boolean), "Первая строка должна содержать заголовки");
  requireRule(header.length <= 60, "Используйте до 60 столбцов в одном листе");
  const rows = matrix.slice(1).map((cells, index) => ({ number: firstLine + index + 2, cells })).filter((row) => row.cells.some((cell) => nameOf(cell)));
  requireRule(rows.length > 0 && rows.length <= 2000, "В листе должно быть от 1 до 2000 строк данных");
  return { header, rows, date1904: workbook.date1904 };
}

export function suggestion(type, header) {
  const used = new Set();
  return Object.fromEntries(excelTypes[type].fields.map((item) => {
    const aliases = [item.label, ...item.aliases].map(normalized);
    const index = header.findIndex((value, i) => !used.has(i) && aliases.includes(normalized(value)));
    if (index >= 0) used.add(index);
    return [item.key, index >= 0 ? String(index) : ""];
  }));
}

export function mappingError(type, sheet, map) {
  const fields = excelTypes[type].fields;
  const missing = fields.find((field) => field.required && !sheet.header[Number(map[field.key])] || field.required && map[field.key] === "");
  if (missing) return "Сопоставьте обязательное поле «" + missing.label + "»";
  const chosen = fields.map((item) => map[item.key]).filter((index) => index !== "" && index !== undefined);
  if (new Set(chosen).size !== chosen.length) return "Каждый столбец Excel можно использовать только один раз";
  return "";
}

function parseMoment(value, date1904) {
  if (typeof value === "number") {
    const rounded = Math.round(value * 1440) / 1440;
    const date = sheetApi().SSF.parse_date_code(rounded, { date1904 });
    if (!date) return {};
    return { day: [date.y, date.m, date.d].map((part, i) => String(part).padStart(i ? 2 : 4, "0")).join("-"), at: formatMinutes(date.H * 60 + date.M) };
  }
  const text = nameOf(value);
  const iso = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?$/.exec(text);
  if (iso) return { day: iso[1], at: iso[2] };
  const local = /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}:\d{2}))?$/.exec(text);
  return local ? { day: local[3] + "-" + local[2].padStart(2, "0") + "-" + local[1].padStart(2, "0"), at: local[4]?.padStart(5, "0") } : {};
}

function parseClock(value) {
  if (typeof value === "number" && value >= 0 && value < 1) return formatMinutes(Math.round(value * 1440));
  return nameOf(value);
}

function parseDuration(value) {
  if (typeof value === "number") return value < 1 ? Math.round(value * 1440) : Math.round(value * 60);
  const match = /^(\d{1,4}):([0-5]\d)$/.exec(nameOf(value));
  return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
}

function categoryOf(state, value) {
  const category = state.settings.categories.split(",").map((name) => name.trim()).find((name) => normalized(name) === normalized(value));
  requireRule(category, "Неизвестная категория");
  return category;
}

function importStudent(state, item) {
  const group = state.groups.find((entry) => !entry.archived && normalized(entry.name) === normalized(item.group));
  const instructor = nameOf(item.instructor) ? activeInstructor(state, item.instructor) : null;
  const hours = nameOf(item.hours) ? num(item.hours) : 24;
  const fee = nameOf(item.fee) ? num(item.fee) : 68000;
  requireRule(group, "Учебная группа не найдена");
  requireRule(!item.instructor || instructor, "Инструктор не найден");
  requireRule(nameOf(item.name).length >= 2 && nameOf(item.name).length <= 100, "Проверьте имя и фамилию");
  const phone = nameOf(item.phone);
  requireRule(/^\+?[\d\s()-]+$/.test(phone) && phone.replace(/\D/g, "").length >= 7 && phone.replace(/\D/g, "").length <= 15, "Укажите корректный телефон");
  requireRule(hours > 0 && hours <= 1000 && fee > 0 && fee <= 10000000, "Проверьте часы и стоимость договора");
  state.students.push({
    id: "s" + newId(), code: nameOf(item.code), name: nameOf(item.name), phone,
    group: group.id, instructor: instructor?.id ?? "", category: categoryOf(state, item.category || "B"),
    hours, fee, installment: Math.min(fee, 8000), due: addDays(state.today, 7),
    joined: state.today, planPaid: 0, note: "", archived: false,
  });
}

function importInstructor(state, item) {
  const start = item.start ? parseClock(item.start) : "09:00";
  const end = item.end ? parseClock(item.end) : "18:00";
  requireRule(nameOf(item.name).length >= 2 && nameOf(item.name).length <= 100, "Проверьте имя и фамилию");
  requireRule(clockTime(start) && clockTime(end) && start < end, "Проверьте рабочую смену");
  requireRule(!item.gearbox || ["МКПП", "АКПП"].includes(nameOf(item.gearbox).toUpperCase()), "Укажите МКПП или АКПП");
  const branch = nameOf(item.branch) || state.settings.branches.split(",")[0].trim();
  state.instructors.push({
    id: "i" + newId(), code: nameOf(item.code), name: nameOf(item.name),
    category: categoryOf(state, item.category), car: nameOf(item.car), gearbox: nameOf(item.gearbox).toUpperCase(),
    branch, start, end, days: [1, 2, 3, 4, 5], active: true, exceptions: [],
  });
}

function importBooking(state, item, date1904) {
  const student = activeStudent(state, item.student);
  const instructor = activeInstructor(state, item.instructor);
  const start = parseMoment(item.start, date1904);
  const end = parseMoment(item.end, date1904);
  requireRule(student, "Договор не найден");
  requireRule(instructor, "Инструктор не найден");
  requireRule(validDay(start.day) && start.day === end.day && clockTime(start.at) && clockTime(end.at) && end.at > start.at, "Начало и окончание должны быть в одном дне");
  const slot = {
    id: nameOf(item.code), code: nameOf(item.code), day: start.day, at: start.at,
    minutes: minutesOfDay(end.at) - minutesOfDay(start.at), instructor: instructor.id,
    student: student.id, status: "booked", kind: "Город",
    place: nameOf(item.place) || instructor.place || instructor.branch + " филиал", waiting: [],
  };
  const from = minutesOfDay(slot.at);
  const to = from + slot.minutes;
  const windows = state.slots.filter((other) =>
    other.status === "free" && other.instructor === slot.instructor && other.day === slot.day &&
    minutesOfDay(other.at) < to && minutesOfDay(other.at) + other.minutes > from
  );
  validateSlot(state, slot, windows.map((other) => other.id));
  const exactWindow = windows.find((other) => other.at === slot.at && other.minutes === slot.minutes);
  if (exactWindow) {
    Object.assign(exactWindow, { id: slot.id, code: slot.code, place: slot.place });
    bookSlot(state, slot.id, student.id, "admin");
    return;
  }
  for (const window of windows) {
    const first = minutesOfDay(window.at);
    const last = first + window.minutes;
    for (const [at, minutes] of [[window.at, from - first], [formatMinutes(to), last - to]]) {
      if (minutes >= 15) state.slots.push({ ...window, id: newId(), at, minutes, waiting: [] });
    }
  }
  state.slots = state.slots.filter((other) => !windows.includes(other));
  createSlot(state, slot);
}

function applyRow(state, type, item, date1904) {
  if (type === "students") return importStudent(state, item);
  if (type === "instructors") return importInstructor(state, item);
  if (type === "schedule") return importBooking(state, item, date1904);
  const student = activeStudent(state, item.student);
  requireRule(student, "Договор не найден");
  const { day } = parseMoment(item.day, date1904);
  if (type === "hours") return setHourOpening(state, student.id, parseDuration(item.minutes), day);
  const method = supportedMethod(item.method);
  requireRule(method, "Укажите наличные, карту или перевод");
  recordPayment(state, { id: newId(), code: nameOf(item.code), student: student.id, day, amount: num(item.amount), method, type: "Договор", hours: 0, history: [] });
}

function keyOf(type, item, date1904) {
  if (type !== "hours") return normalized(item.code);
  return normalized(item.student) + "/" + (parseMoment(item.day, date1904).day ?? nameOf(item.day));
}

function exists(state, type, key) {
  if (type === "hours") return state.students.some((student) => student.hourOpening && normalized(entityCode(student)) + "/" + student.hourOpening.day === key);
  const set = { students: state.students, instructors: state.instructors, payments: state.payments, schedule: [...state.slots, ...state.cancellations.map((item) => ({ id: item.lessonId }))] }[type];
  return set.some((item) => normalized(entityCode(item)) === key);
}

export function reviewWorkbook(state, type, sheet, map, corrections = {}) {
  const error = mappingError(type, sheet, map);
  if (error) throw new Error(error);
  const scratch = structuredClone(state);
  const fields = excelTypes[type].fields;
  const seen = new Set();
  return sheet.rows.map(({ number, cells }) => {
    const item = Object.fromEntries(fields.map((field) => [field.key, cells[Number(map[field.key])] ?? ""]).map(([key, value]) => [key, map[key] === "" ? "" : value]));
    Object.assign(item, corrections[number] || {});
    const key = keyOf(type, item, sheet.date1904);
    try {
      const blank = fields.find((field) => field.required && !nameOf(item[field.key]));
      requireRule(!blank, blank ? "Заполните поле «" + blank.label + "»" : "");
      requireRule(key.length <= 130, "Слишком длинный код записи");
      if (seen.has(key) || exists(state, type, key)) return { number, item, status: "duplicate", message: seen.has(key) ? "Повтор строки в файле" : "Запись уже существует" };
      applyRow(scratch, type, item, sheet.date1904);
      seen.add(key);
      return { number, item, status: "ready", message: "Готово" };
    } catch (problem) {
      return { number, item, status: "error", message: problem.message };
    }
  });
}

export function importWorkbook(state, type, workbook, sheet, map, corrections, preview) {
  const reviewed = reviewWorkbook(state, type, sheet, map, corrections);
  requireRule(reviewed.every((row, i) => row.status !== "error" && row.status === preview[i]?.status), "Данные изменились. Выполните проверку ещё раз.");
  const ready = reviewed.filter((row) => row.status === "ready");
  requireRule(ready.length, "В файле нет новых записей");
  for (const row of ready) applyRow(state, type, row.item, sheet.date1904);
  const result = {
    id: newId(), name: workbook.name, type, day: state.today, at: new Date().toISOString(),
    imported: ready.length, skipped: reviewed.length - ready.length,
  };
  state.imports.unshift(result);
  return result;
}

export function rowsForExport(state, type, filters = {}) {
  const groupStudents = state.students.filter((person) => !person.archived && (!filters.group || person.group === filters.group));
  const inside = (day) => (!filters.from || day >= filters.from) && (!filters.to || day <= filters.to);
  const personCode = (id) => entityCode(state.students.find((item) => item.id === id));
  const staffCode = (id) => entityCode(state.instructors.find((item) => item.id === id));
  const groups = new Map(state.groups.map((group) => [group.id, group.name]));
  if (type === "students") return groupStudents.map((person) => [entityCode(person), person.name, person.phone ?? "", groups.get(person.group) ?? "", staffCode(person.instructor), person.category, person.fee, person.hours]);
  if (type === "instructors") return state.instructors.map((person) => [entityCode(person), person.name, person.category || "B", person.car, person.gearbox ?? "", person.start, person.end, person.branch]);
  if (type === "payments") return state.payments.filter((entry) => inside(entry.day)).map((entry) => [entityCode(entry), personCode(entry.student), entry.day, entry.amount, entry.method || "Перевод"]);
  if (type === "hours") return groupStudents.map((person) => [entityCode(person), formatMinutes(Math.max(0, studentBalance(state, person.id).leftMinutes)), state.today]);
  return state.slots.filter((slot) => slot.student && ["booked", "started"].includes(slot.status) && slot.day >= state.today && inside(slot.day)).map((slot) => [
    entityCode(slot), personCode(slot.student), staffCode(slot.instructor), slot.day + " " + slot.at,
    slot.day + " " + formatMinutes(minutesOfDay(slot.at) + slot.minutes), slot.place,
  ]);
}

export function exportWorkbook(state, type, filters, template = false) {
  const xlsx = sheetApi();
  const definition = excelTypes[type];
  const book = xlsx.utils.book_new();
  const lines = template ? [] : rowsForExport(state, type, filters);
  const sheet = xlsx.utils.aoa_to_sheet([definition.fields.map((field) => field.label), ...lines]);
  sheet["!cols"] = definition.fields.map((field) => ({ wch: Math.max(19, field.label.length + 2) }));
  if (!template && lines.length) sheet["!autofilter"] = { ref: sheet["!ref"] };
  xlsx.utils.book_append_sheet(book, sheet, definition.name);
  xlsx.writeFile(book, (template ? "Шаблон_" : "АБВ_") + definition.name.replace(/\s/g, "_") + (template ? "" : "_" + state.today) + ".xlsx", { compression: true });
  return lines.length;
}
