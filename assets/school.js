import { ReactInterop } from "./runtime.js";
import { upgradeDemo } from "./demo.js";

const Mh = (c) => {
    let o;
    const h = new Set(),
      f = (y, N) => {
        const M = typeof y == "function" ? y(o) : y;
        if (!Object.is(M, o)) {
          const S = o;
          ((o =
            (N ?? (typeof M != "object" || M === null))
              ? M
              : Object.assign({}, o, M)),
            h.forEach((Y) => Y(o, S)));
        }
      },
      r = () => o,
      v = {
        setState: f,
        getState: r,
        getInitialState: () => p,
        subscribe: (y) => (h.add(y), () => h.delete(y)),
      },
      p = (o = c(f, r, v));
    return v;
  },
  by = (c) => (c ? Mh(c) : Mh),
  jy = (c) => c;

function xy(c, o = jy) {
  const h = ReactInterop.useSyncExternalStore(
    c.subscribe,
    ReactInterop.useCallback(() => o(c.getState()), [c, o]),
    ReactInterop.useCallback(() => o(c.getInitialState()), [c, o]),
  );
  return (ReactInterop.useDebugValue(h), h);
}

const Th = (c) => {
    const o = by(c),
      h = (f) => xy(o, f);
    return (Object.assign(h, o), h);
  },
  Sy = (c) => (c ? Th(c) : Th),
  newId = () => crypto.randomUUID();

function dateKey(c) {
  return [
    c.getFullYear(),
    String(c.getMonth() + 1).padStart(2, "0"),
    String(c.getDate()).padStart(2, "0"),
  ].join("-");
}

function addDays(c, o) {
  const h = new Date(c + "T12:00:00");
  return (h.setDate(h.getDate() + o), dateKey(h));
}

const weekday = (c) => new Date(c + "T12:00:00").getDay(),
  minutesOfDay = (c) => Number(c.slice(0, 2)) * 60 + Number(c.slice(3)),
  formatMinutes = (c) =>
    String(Math.floor(c / 60)).padStart(2, "0") +
    ":" +
    String(c % 60).padStart(2, "0"),
  formatMoney = (c) =>
    new Intl.NumberFormat("ru-RU", {
      maximumFractionDigits: 2,
    }).format(c) + " ₽",
  formatDate = (
    c,
    o = {
      day: "numeric",
      month: "long",
    },
  ) => new Date(c.slice(0, 10) + "T12:00:00").toLocaleDateString("ru-RU", o),
  initials = (c) =>
    c
      .split(" ")
      .map((o) => o[0])
      .slice(0, 2)
      .join(""),
  sortSlots = (c) =>
    c.slice().sort((o, h) => (o.day + o.at).localeCompare(h.day + h.at)),
  slotLabels = {
    free: "Свободно",
    booked: "Запланировано",
    started: "Идёт занятие",
    done: "Проведено",
    missed: "Пропуск",
    blocked: "Личное время",
    break: "Перерыв",
  },
  roleLabels = {
    admin: "Администратор",
    student: "Ученик",
    instructor: "Инструктор",
  };

function completedMinutes(state, studentId) {
  return state.slots
    .filter((slot) => slot.student === studentId && slot.status === "done")
    .reduce((sum, slot) => sum + (slot.actual ?? slot.minutes), 0);
}

function installmentRows(student, contractPaid) {
  let available = Math.round(contractPaid * 100);
  return (student.paymentPlan ?? [])
    .slice()
    .sort((a, b) => a.day.localeCompare(b.day))
    .map((item) => {
      const expected = Math.round(item.amount * 100);
      const paid = Math.min(expected, available);
      available -= paid;
      return { ...item, paid: paid / 100, left: (expected - paid) / 100 };
    });
}

function studentBalance(state, id) {
  const student = state.students.find((person) => person.id === id);
  const payments = state.payments.filter((payment) => payment.student === id);
  const extras = payments.filter((payment) => payment.type === "Доп. занятия");
  const paid = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const fee = student.fee + extras.reduce((sum, payment) => sum + payment.amount, 0);
  const totalMinutes = Math.round((student.hours + extras.reduce((sum, payment) => sum + payment.hours, 0)) * 60);
  const completed = completedMinutes(state, id);
  const opening = student.hourOpening;
  const leftMinutes = opening
    ? opening.minutes + (totalMinutes - opening.totalMinutes) - (completed - opening.completedMinutes)
    : totalMinutes - completed;
  const debt = Math.max(0, Math.round((fee - paid) * 100) / 100);
  const contractPaid = payments.filter((payment) => payment.type === "Договор").reduce((sum, payment) => sum + payment.amount, 0);
  const installments = installmentRows(student, contractPaid);
  const next = installments.find((item) => item.left > 0);
  const legacyPaid = Math.max(0, Math.round((contractPaid - (student.planPaid ?? contractPaid)) * 100));
  const legacyAmount = Math.max(1, Math.round(student.installment * 100));
  const due = installments.length
    ? next?.day ?? ""
    : addDays(student.due, Math.floor(legacyPaid / legacyAmount) * 30);
  const nextAmount = Math.min(debt, installments.length ? next?.left ?? 0 : (legacyAmount - legacyPaid % legacyAmount) / 100);
  const overdueAmount = installments.length
    ? Math.min(debt, installments.filter((item) => item.day < state.today).reduce((sum, item) => sum + item.left, 0))
    : due < state.today ? nextAmount : 0;
  return {
    paid, fee, debt, due, nextAmount, overdueAmount, installments,
    used: (totalMinutes - leftMinutes) / 60,
    usedMinutes: totalMinutes - leftMinutes,
    total: totalMinutes / 60,
    totalMinutes,
    left: leftMinutes / 60,
    leftMinutes,
    extra: totalMinutes / 60 - student.hours,
    overdue: overdueAmount > 0,
  };
}

function setHourOpening(state, id, minutes, day) {
  const student = activeStudent(state, id);
  const balance = studentBalance(state, id);
  requireRule(validDay(day) && day <= state.today, "Выберите текущую или прошлую дату остатка");
  requireRule(!student.hourOpening || day >= student.hourOpening.day, "Уже учтён более свежий остаток");
  const totalAtCut = Math.round((student.hours + state.payments.filter((payment) => payment.student === id && payment.type === "Доп. занятия" && payment.day <= day).reduce((sum, payment) => sum + payment.hours, 0)) * 60);
  requireRule(Number.isInteger(minutes) && minutes >= 0 && minutes <= totalAtCut, "Остаток должен быть в пределах часов договора");
  const completedAtCut = state.slots.filter((slot) => slot.student === id && slot.status === "done" && slot.day <= day).reduce((sum, slot) => sum + (slot.actual ?? slot.minutes), 0);
  const currentMinutes = minutes + balance.totalMinutes - totalAtCut - (completedMinutes(state, id) - completedAtCut);
  const reserved = state.slots.filter((slot) => slot.student === id && ["booked", "started"].includes(slot.status)).reduce((sum, slot) => sum + slot.minutes, 0);
  requireRule(currentMinutes >= reserved, "Остаток меньше уже забронированных минут или проведённых занятий");
  student.hourOpening = { day, minutes, totalMinutes: totalAtCut, completedMinutes: completedAtCut };
}

function changeInstallment(state, studentId, installmentId, day) {
  const student = activeStudent(state, studentId);
  requireRule(validDay(day), "Выберите корректную дату взноса");
  const balance = studentBalance(state, studentId);
  requireRule(balance.debt > 0, "Договор уже оплачен");
  if (balance.installments.length) {
    const item = balance.installments.find((entry) => entry.id === installmentId);
    requireRule(item?.paid === 0, "Изменить срок можно у неоплаченного взноса");
    const others = balance.installments.filter((entry) => entry.id !== installmentId);
    const previous = others.findLast((entry) => entry.day <= item.day);
    const following = others.find((entry) => entry.day > item.day);
    requireRule((!previous || day > previous.day) && (!following || day < following.day), "Срок должен оставаться между соседними взносами");
    student.paymentPlan.find((entry) => entry.id === installmentId).day = day;
  } else {
    student.due = day;
    student.planPaid = state.payments.filter((payment) => payment.student === studentId && payment.type === "Договор").reduce((sum, payment) => sum + payment.amount, 0);
  }
  addNotice(state, studentId, "Изменён срок взноса · " + formatDate(day));
}

function instructorLoad(c, o, h = c.today, f = addDays(h, 6)) {
  const r = c.slots.filter(
      (v) =>
        v.instructor === o &&
        v.day >= h &&
        v.day <= f &&
        !["blocked", "break"].includes(v.status),
    ),
    m = r.reduce((v, p) => v + p.minutes, 0),
    b = r.filter((v) => v.status === "free").reduce((v, p) => v + p.minutes, 0);
  return {
    percent: m ? Math.round(((m - b) * 100) / m) : 0,
    free: b / 60,
    all: m / 60,
  };
}

const timestamp = () => new Date().toISOString(),
  dailyRevenue = (c, o) =>
    c.payments.filter((h) => h.day === o).reduce((h, f) => h + f.amount, 0);

function demoNow(c) {
  return new Date(
    +new Date((c.anchor ?? c.today) + "T08:00") +
      (c.epoch ? Math.max(0, Date.now() - c.epoch) : 0),
  );
}

function requireRule(c, o) {
  if (!c) throw new Error(o);
}

function addNotice(c, o, h) {
  c.notices.unshift({
    id: newId(),
    to: o,
    body: h,
    read: !1,
    at: timestamp(),
  });
}

function activeStudent(c, o) {
  const h = c.students.find((f) => f.id === o && !f.archived);
  return (requireRule(h, "Выберите активного ученика"), h);
}

function validDay(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? "")) return false;
  const date = new Date(day + "T12:00:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === day;
}

function clockTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value ?? "");
}

function workingHours(instructor, day) {
  const override = instructor.exceptions?.find((item) => item.day === day);
  if (override) return override.closed ? null : override;
  return instructor.days.includes(weekday(day)) ? instructor : null;
}

function fitsHours(instructor, day, at, length) {
  const hours = workingHours(instructor, day);
  if (!hours) return false;
  const start = minutesOfDay(at);
  const end = start + length;
  return start >= minutesOfDay(hours.start) && end <= minutesOfDay(hours.end) &&
    (!hours.breakStart || end <= minutesOfDay(hours.breakStart) || start >= minutesOfDay(hours.breakEnd));
}

function validateSlot(state, slot, omit = []) {
  const instructor = state.instructors.find((person) => person.id === slot.instructor && person.active);
  requireRule(instructor, "Инструктор недоступен");
  requireRule(validDay(slot.day) && slot.day >= state.today, "Выберите сегодняшнюю или будущую дату");
  requireRule(clockTime(slot.at), "Укажите время начала");
  requireRule(Number.isInteger(slot.minutes) && slot.minutes >= 15 && slot.minutes <= 480, "Продолжительность — от 15 до 480 минут");
  requireRule(fitsHours(instructor, slot.day, slot.at, slot.minutes), "Время вне рабочего графика инструктора");
  const start = minutesOfDay(slot.at);
  const end = start + slot.minutes;
  const overlaps = state.slots.filter((other) =>
    !omit.includes(other.id) && other.day === slot.day &&
    minutesOfDay(other.at) < end && minutesOfDay(other.at) + other.minutes > start
  );
  requireRule(!overlaps.some((other) => other.instructor === slot.instructor), "У инструктора уже есть интервал в это время");
  if (slot.student) {
    activeStudent(state, slot.student);
    requireRule(!overlaps.some((other) => other.student === slot.student), "У ученика уже есть занятие в это время");
    const reserved = state.slots.filter((other) =>
      !omit.includes(other.id) && other.student === slot.student && ["booked", "started"].includes(other.status)
    ).reduce((sum, other) => sum + other.minutes, 0);
    requireRule(studentBalance(state, slot.student).leftMinutes >= reserved + slot.minutes, "Недостаточно свободных часов по договору");
  }
  requireRule(slot.place?.trim(), "Укажите место встречи");
}

function updateWorkingHours(state, id, range, day = "") {
  const instructor = state.instructors.find((person) => person.id === id);
  requireRule(instructor, "Инструктор не найден");
  requireRule(!day || (validDay(day) && day >= state.today), "Выберите сегодняшнюю или будущую дату");
  if (!range.closed) {
    requireRule(clockTime(range.start) && clockTime(range.end) && range.start < range.end, "Проверьте начало и конец смены");
    requireRule(
      (!range.breakStart && !range.breakEnd) ||
        (clockTime(range.breakStart) && clockTime(range.breakEnd) && range.breakStart >= range.start && range.breakStart < range.breakEnd && range.breakEnd <= range.end),
      "Перерыв должен быть внутри смены",
    );
  }
  if (day) {
    instructor.exceptions = [...(instructor.exceptions ?? []).filter((item) => item.day !== day), { ...range, day }];
  } else {
    requireRule(range.days?.length, "Выберите рабочие дни");
    Object.assign(instructor, range);
  }
  const inRange = (slot) => slot.instructor === id && slot.day >= state.today && (!day || slot.day === day);
  requireRule(!state.slots.some((slot) => inRange(slot) && ["booked", "started"].includes(slot.status) && !fitsHours(instructor, slot.day, slot.at, slot.minutes)), "Перенесите занятия, которые не входят в новую смену");
  state.slots = state.slots.filter((slot) => !inRange(slot) || slot.status !== "free" || fitsHours(instructor, slot.day, slot.at, slot.minutes));
  for (let offset = 0; offset < (day ? 1 : 21); offset++) {
    const date = day || addDays(state.today, offset);
    const hours = workingHours(instructor, date);
    if (!hours || !instructor.active) continue;
    const duration = state.settings.duration;
    const existing = state.slots.filter((slot) => slot.instructor === id && slot.day === date);
    for (let min = minutesOfDay(hours.start); min + duration <= minutesOfDay(hours.end); min += duration) {
      const at = formatMinutes(min);
      if (!fitsHours(instructor, date, at, duration) || existing.some((slot) => minutesOfDay(slot.at) < min + duration && minutesOfDay(slot.at) + slot.minutes > min)) continue;
      state.slots.push({ id: newId(), instructor: id, student: "", day: date, at, minutes: duration, status: "free", kind: "Город", place: instructor.place || instructor.branch + " филиал", waiting: [] });
    }
  }
}

function createSlot(c, o) {
  (requireRule(!c.slots.some((h) => h.id === o.id), "Интервал уже существует"),
    validateSlot(c, o),
    c.slots.push(o),
    o.student &&
      addNotice(c, o.student, "Назначено занятие " + o.day + " в " + o.at));
}

function bookSlot(c, o, h) {
  const f = c.slots.find((r) => r.id === o);
  (requireRule(f?.status === "free", "Интервал уже занят"),
    validateSlot(
      c,
      {
        ...f,
        student: h,
      },
      [o],
    ),
    (f.status = "booked"),
    (f.student = h),
    (f.waiting = (f.waiting ?? []).filter((r) => r !== h)),
    addNotice(c, f.instructor, "Новая запись на " + f.day + " в " + f.at),
    addNotice(c, h, "Запись подтверждена · " + f.day + " в " + f.at));
}

function releaseSlot(c, o) {
  ((o.status = "free"), (o.student = ""));
  delete o.actual;
  delete o.comment;
  for (const h of o.waiting ?? [])
    addNotice(c, h, "Освободилось место " + o.day + " в " + o.at);
  o.waiting = [];
}

function cancelSlot(c, o, h) {
  const f = c.slots.find((m) => m.id === o);
  (requireRule(
    f?.status === "booked",
    "Отменить можно запланированное занятие",
  ),
    c.students.some((student) => student.id === h) &&
      (requireRule(f.student === h, "Выберите своё занятие"),
      requireRule(
        new Date(f.day + "T" + f.at).getTime() - demoNow(c).getTime() >=
          c.settings.cancelHours * 36e5,
        "Истёк срок самостоятельной отмены. Напишите администратору",
      )));
  const r = "Отменено занятие " + f.day + " в " + f.at;
  for (const m of [f.instructor, f.student, "admin"]) addNotice(c, m, r);
  (c.cancellations.unshift({
    id: newId(),
    day: f.day,
    at: f.at,
    lessonId: f.id,
    minutes: f.minutes,
    student: f.student,
    instructor: f.instructor,
  }),
    releaseSlot(c, f));
}

function moveSlot(c, o, h, f) {
  const r = c.slots.find((p) => p.id === o),
    m = c.slots.find((p) => p.id === h);
  requireRule(
    r?.status === "booked" && m?.status === "free",
    "Выберите свободное время",
  );
  const b = r.student;
  (c.students.some((student) => student.id === f) &&
    (requireRule(r.student === f, "Выберите своё занятие"),
    requireRule(
      +new Date(r.day + "T" + r.at) - +demoNow(c) >=
        c.settings.cancelHours * 36e5,
      "Срок переноса истёк",
    )),
    validateSlot(
      c,
      {
        ...m,
        student: b,
      },
      [o, h],
    ));
  const v = new Set([r.instructor, m.instructor, b, "admin"]);
  releaseSlot(c, r);
  r.id = newId();
  m.id = o;
  bookSlot(c, o, b);
  for (const p of v)
    addNotice(c, p, "Занятие перенесено на " + m.day + " в " + m.at);
}

function startSlot(c, o) {
  const h = c.slots.find((f) => f.id === o);
  (requireRule(
    h?.status === "booked" && h.day <= c.today,
    "Начать можно сегодняшнее занятие",
  ),
    (h.status = "started"));
}

function finishSlot(c, o, h, f) {
  const r = c.slots.find((m) => m.id === o);
  (requireRule(r?.status === "started", "Занятие должно быть начато"),
    requireRule(
      Number.isInteger(h) &&
        h > 0 &&
        h <= 480 &&
        h <= studentBalance(c, r.student).leftMinutes,
      "Проверьте фактическую продолжительность и остаток часов",
    ),
    (r.status = "done"),
    (r.actual = h),
    (r.comment = f),
    addNotice(c, r.student, "Занятие завершено · " + h + " мин"));
}

function recordPayment(c, o) {
  (requireRule(
    !c.payments.some((h) => h.id === o.id),
    "Операция уже зарегистрирована",
  ),
    activeStudent(c, o.student),
    requireRule(
      validDay(o.day) && o.day <= c.today,
      "Проверьте дату платежа",
    ),
    requireRule(
      Number.isFinite(o.amount) && o.amount > 0 && o.amount <= 1e7,
      "Введите положительную сумму до 10 млн ₽",
    ),
    o.type === "Договор"
      ? requireRule(
          o.amount <= studentBalance(c, o.student).debt,
          "Сумма превышает задолженность",
        )
      : requireRule(
          Number.isFinite(o.hours) && o.hours > 0 && o.hours <= 100,
          "Укажите дополнительные часы",
        ),
    c.payments.unshift(o),
    addNotice(c, o.student, "Зарегистрирована оплата " + o.amount + " ₽"));
}

function correctPayment(c, o, h, f) {
  const r = c.payments.find((m) => m.id === o);
  (requireRule(
    r && Number.isFinite(h) && h > 0 && h <= 1e7 && f.trim(),
    "Укажите положительную сумму и причину",
  ),
    r.type === "Договор" &&
      requireRule(
        h <= r.amount + studentBalance(c, r.student).debt,
        "Сумма превышает задолженность",
      ),
    r.history.push({
      at: timestamp(),
      amount: r.amount,
      reason: f,
    }),
    (r.amount = h),
    addNotice(c, r.student, "Исправлена сумма оплаты: " + h + " ₽"));
}

function sendMessage(c, o, h, f) {
  (requireRule(
    f.trim() && f.length <= 2e3,
    "Введите сообщение до 2000 символов",
  ),
    c.messages.push({
      id: newId(),
      channel: o,
      author: h,
      body: f.trim(),
      at: timestamp(),
      read: [h],
    }));
  const r =
    o.startsWith("group:") || o.startsWith("talk:")
      ? [
          ...new Set([
            "admin",
            ...c.groups
              .filter((m) => m.id === o.split(":")[1])
              .map((m) => m.teacher),
            ...c.students
              .filter((m) => m.group === o.split(":")[1] && !m.archived)
              .map((m) => m.id),
          ]),
        ]
      : o === "school"
        ? c.students.filter((m) => !m.archived).map((m) => m.id)
        : o.split(":").slice(1);
  for (const m of r.filter((b) => b !== h))
    addNotice(c, m, "Новое сообщение: " + f.slice(0, 90));
}

function refreshReminders(c) {
  const o = (h, f, r) => {
    !c.reminded.includes(h) &&
      c.prefs[f] !== !1 &&
      (c.reminded.push(h), addNotice(c, f, r));
  };
  for (const h of c.slots.filter((f) => f.status === "booked")) {
    const f = (+new Date(h.day + "T" + h.at) - +demoNow(c)) / 36e5;
    for (const r of [24, 2])
      (r === 2 ? c.settings.r2 : c.settings.r24) &&
        f >= 0 &&
        f <= r &&
        !(r === 24 && c.settings.r2 && f <= 2) &&
        o(
          [h.id, h.student, r, h.day, h.at].join(":"),
          h.student,
          "Вождение " + formatDate(h.day) + " в " + h.at + " · " + h.place,
        );
  }
  for (const h of c.students.filter(
    (f) =>
      !f.archived &&
      studentBalance(c, f.id).due >= c.today &&
      studentBalance(c, f.id).due <= addDays(c.today, c.settings.payDays) &&
      studentBalance(c, f.id).debt > 0,
  ))
    o(
      h.id + studentBalance(c, h.id).due,
      h.id,
      "Плановый платёж " + studentBalance(c, h.id).due,
    );
}

function slotEnd(c) {
  return formatMinutes(minutesOfDay(c.at) + c.minutes);
}

function seedDemo(c = dateKey(new Date())) {
  const o = [
      "Алина Белова",
      "Илья Серов",
      "Дарья Соколова",
      "Егор Лапин",
      "Анна Ветрова",
      "Максим Орлов",
      "Полина Крылова",
      "Артём Рощин",
      "Мария Лукина",
      "Иван Белов",
      "Ольга Миронова",
      "Кирилл Озеров",
      "Вера Зорина",
      "Олег Мирный",
      "Яна Березина",
      "Денис Климов",
      "Елена Лесная",
      "Тимур Власов",
      "Нина Селина",
      "Лев Волков",
      "Софья Ясная",
      "Глеб Тихонов",
      "Лилия Павлова",
      "Марк Гусев",
      "Ксения Левина",
    ],
    h = {
      version: 1,
      today: c,
      anchor: c,
      epoch: Date.now(),
      students: [],
      slots: [],
      instructors: [],
      payments: [],
      messages: [],
      groups: [],
      results: [],
      studied: {
        s0: ["intro"],
      },
      notices: [],
      cancellations: [],
      reminded: [],
      prefs: {},
      settings: {
        name: "АБВ",
        logo: "",
        color: "#527dff",
        contact: "demo@example.invalid",
        categories: "B, A",
        duration: 90,
        cancelHours: 0,
        branches: "Центральный, Северный",
        r24: !0,
        r2: !0,
        payDays: 3,
      },
    };
  ((h.instructors = [
    "Андрей Морозов",
    "Елена Сафина",
    "Павел Котов",
    "Ольга Ларина",
    "Сергей Власов",
  ].map((f, r) => ({
    id: "i" + r,
    name: f,
    car: [
      "Kia Rio",
      "Hyundai Solaris",
      "Škoda Rapid",
      "Volkswagen Polo",
      "Lada Vesta",
    ][r],
    branch: r % 2 ? "Северный" : "Центральный",
    start: "08:00",
    end: "20:00",
    days: [0, 1, 2, 3, 4, 5, 6],
    active: !0,
  }))),
    (h.groups = ["В-24", "В-25", "В-26"].map((f, r) => ({
      id: "g" + r,
      name: f,
      teacher: "i" + r,
      start: addDays(c, -60 + r * 4),
      end: addDays(c, 36 + r * 7),
      schedule: ["Пн, Ср · 18:30", "Вт, Чт · 19:00", "Сб · 11:00"][r],
      archived: !1,
      attendance: {},
    }))),
    (h.students = o.map((f, r) => ({
      id: "s" + r,
      name: f,
      group: "g" + (r % 3),
      instructor: "i" + (r % 5),
      category: "B",
      hours: 56,
      fee: 48e3 + (r % 3) * 4e3,
      due: addDays(c, r % 7 === 0 ? -3 : 2 + (r % 13)),
      installment: 8e3,
      joined: addDays(c, -52 + r),
      archived: !1,
      note: "",
    }))));
  for (let f = -23; f <= 20; f++)
    for (let r = 0; r < 5; r++)
      for (let m = 0; m < 3; m++) {
        const b = (Math.abs(f + 27 + r * 3 + m * 2) % 5) * 5 + r,
          v = ["09:00", "12:00", "15:00"][m],
          p = f < 0,
          y = p
            ? !1
            : f === 0
              ? (m + r) % 4 === 2
              : (f * 2 + r + m * 3) % (3 + (r % 3)) === 0,
          N = p
            ? (f + r + m) % 23 === 0
              ? "missed"
              : "done"
            : y
              ? "free"
              : "booked",
          M = y ? "" : "s" + (f === 0 && r === 0 && m === 0 ? 0 : b);
        h.slots.push({
          id: "l" + [f, r, m].join("_"),
          day: addDays(c, f),
          at: v,
          instructor: "i" + r,
          student: M,
          status: N,
          minutes: 90,
          actual: N === "done" ? 90 : void 0,
          kind: m === 1 ? "Автодром" : "Город",
          place:
            r % 2
              ? "Северный филиал, вход № 1"
              : "Центральный филиал, парковка",
          waiting: [],
        });
      }
  for (const f of h.slots.filter(
    (r) => ["s23", "s24"].includes(r.student) && r.day >= addDays(c, -5),
  ))
    ((f.student = ""), (f.status = "free"), delete f.actual);
  for (const f of h.students) {
    let r = f.hours * 60;
    for (const m of h.slots.filter((b) => b.student === f.id))
      (m.status === "done" && (r -= m.actual),
        m.status === "booked" &&
          (r < m.minutes
            ? ((m.status = "free"), (m.student = ""))
            : (r -= m.minutes)));
  }
  return (
    h.students.forEach((f, r) => {
      const m = r % 4 === 1 ? f.fee : f.fee - (8e3 + (r % 4) * 2e3),
        b = [
          12500, 9e3, 16500, 8e3, 13500, 16e3, 6e3, 19500, 11500, 9e3, 10500,
        ][r % 11];
      ((f.planPaid = m),
        h.payments.push(
          {
            id: "pay" + r + "a",
            day: addDays(c, -45 + r),
            student: f.id,
            amount: m - b,
            type: "Договор",
            hours: 0,
            history: [],
          },
          {
            id: "pay" + r + "b",
            day: addDays(c, -((r * 7) % 25)),
            student: f.id,
            amount: b,
            type: "Договор",
            hours: 0,
            history: [],
          },
        ));
    }),
    (h.messages = [
      [
        "dm:s0:i0",
        "i0",
        "Алина, встречаемся у центрального входа. На занятии повторим парковку.",
      ],
      ["dm:s0:i0", "s0", "Спасибо, до встречи!"],
      [
        "dm:s0:admin",
        "admin",
        "Добрый день! Это автошкола «АБВ» в Волгодонске. Ваш график платежей уже доступен в профиле.",
      ],
      [
        "group:g0",
        "admin",
        "В среду разбираем дорожные знаки. Начало в 18:30.",
      ],
      ["school", "admin", "Учебные материалы доступны в разделе «Теория»."],
    ].map(([f, r, m], b) => ({
      id: "m" + b,
      channel: f,
      author: r,
      body: m,
      at: addDays(c, -1) + "T10:0" + b + ":00Z",
      read: [r],
    }))),
    (h.results = [
      {
        id: "r0",
        student: "s0",
        quiz: 0,
        score: 2,
        total: 3,
        at: addDays(c, -2) + "T12:00:00Z",
      },
    ]),
    (h.notices = [
      {
        id: "n0",
        to: "admin",
        body: "Открыта запись на практику на следующие три недели.",
        at: c + "T08:00:00Z",
        read: !1,
      },
    ]),
    (h.cancellations = [
      {
        id: "c0",
        student: "s4",
        instructor: "i4",
        day: addDays(c, -2),
        at: "17:00",
      },
    ]),
    refreshReminders(h),
    h
  );
}

const database = new Promise((c, o) => {
    const h = indexedDB.open("abv-volgodonsk-demo", 1);
    ((h.onupgradeneeded = () => h.result.createObjectStore("state")),
      (h.onsuccess = () => c(h.result)),
      (h.onerror = () => o(h.error)));
  }),
  updates =
    typeof BroadcastChannel > "u"
      ? null
      : new BroadcastChannel("abv-volgodonsk-sync");

async function updateState(c, o = !1) {
  const h = await database;
  return await new Promise((f, r) => {
    const m = h.transaction("state", "readwrite"),
      b = m.objectStore("state"),
      v = b.get("v1");
    let p, y;
    ((v.onsuccess = () => {
      try {
        const fresh = o || !v.result;
        ((p = fresh ? seedDemo() : v.result),
          (p.epoch ??= Date.now()),
          (p.anchor ??= p.today),
          (p.today = dateKey(demoNow(p))),
          upgradeDemo(p, addDays, fresh),
          c(p),
          refreshReminders(p),
          b.put(p, "v1"));
      } catch (N) {
        ((y = N), m.abort());
      }
    }),
      (m.oncomplete = () => f(p)),
      (m.onabort = () =>
        r(y ?? m.error ?? new Error("Не удалось сохранить изменения"))),
      (m.onerror = () => r(m.error)));
  });
}

const useSchool = Sy(() => ({
  data: null,
  error: "",
}));

async function saveSchool(c, o = !1) {
  const h = await updateState(c, o);
  (useSchool.setState({
    data: h,
  }),
    updates?.postMessage("update"));
}

async function refreshSchool() {
  try {
    useSchool.setState({
      data: await updateState(() => {}),
    });
  } catch {
    useSchool.setState({
      error:
        "Хранилище браузера недоступно. Разрешите локальное хранение и обновите страницу.",
    });
  }
}

updates &&
  (updates.onmessage = async () => {
    const o = (await database)
      .transaction("state")
      .objectStore("state")
      .get("v1");
    o.onsuccess = () => {
      o.result &&
        useSchool.setState({
          data: o.result,
        });
    };
  });

setInterval(() => {
  document.visibilityState === "visible" && refreshSchool();
}, 6e4);

document.addEventListener("visibilitychange", () => {
  document.visibilityState === "visible" && refreshSchool();
});

export {
  newId,
  addDays,
  weekday,
  minutesOfDay,
  formatMinutes,
  validDay,
  clockTime,
  formatMoney,
  formatDate,
  initials,
  sortSlots,
  slotLabels,
  roleLabels,
  studentBalance,
  setHourOpening,
  changeInstallment,
  workingHours,
  fitsHours,
  updateWorkingHours,
  instructorLoad,
  timestamp,
  dailyRevenue,
  demoNow,
  requireRule,
  addNotice,
  createSlot,
  validateSlot,
  bookSlot,
  cancelSlot,
  moveSlot,
  startSlot,
  finishSlot,
  recordPayment,
  correctPayment,
  sendMessage,
  slotEnd,
  useSchool,
  saveSchool,
  refreshSchool,
};
