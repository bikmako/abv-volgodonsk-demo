export const demoStudentId = "s-abv-0241";
export const demoInstructorId = "i-abv-014";
export const demoLessonId = "ВЖ-1042";

export function upgradeDemo(state, addDays, fresh) {
  if (state.version >= 2) return;
  const today = state.today;
  if (fresh) {
    for (const key of ["students", "instructors", "groups", "slots", "payments", "messages", "notices", "cancellations", "results", "reminded"]) state[key] = [];
    state.studied = {};
    state.settings.color = "#5140c6";
  }

  const instructors = [
    [demoInstructorId, "АК-014", "Алексей Орлов", "Kia Rio 218", "МКПП", "09:00", "18:00", "Северный"],
    ["i-abv-015", "АК-015", "Дарья Белова", "Hyundai Solaris 307", "АКПП", "09:00", "17:00", "Центральный"],
    ["i-abv-017", "АК-017", "Иван Мельников", "Lada Granta 412", "МКПП", "10:00", "18:00", "Северный"],
  ].map(([id, code, name, car, gearbox, start, end, branch]) => ({
    id, code, name, car, gearbox, branch, start, end, category: "B", days: [1, 2, 3, 4, 5], active: true,
    breakStart: "13:00", breakEnd: "14:00", place: branch === "Северный" ? "Площадка Северная" : "Центральная площадка",
    exceptions: [],
  }));
  state.instructors.unshift(...instructors);

  const groups = [
    ["В-24", demoInstructorId, "Пн, Ср · 18:30"],
    ["В-25", "i-abv-015", "Вт, Чт · 19:00"],
    ["В-23", "i-abv-017", "Сб · 11:00"],
  ].map(([name, teacher, schedule], index) => {
    const existing = state.groups.find((group) => group.name === name && !group.archived);
    if (existing) return existing;
    const group = {
      id: "g-abv-" + index, name, teacher, schedule,
      start: addDays(today, -13 - index), end: addDays(today, 76),
      archived: false, attendance: {},
    };
    state.groups.push(group);
    return group;
  });

  const pupils = [
    ["Мария Кузнецова", 0, 0, 480, 52000, 8000],
    ["Артём Соколов", 0, 1, 870, 68000, 0],
    ["Анна Смирнова", 1, 0, 360, 36000, 12000],
    ["Илья Волков", 2, 2, 1200, 60000, 0],
    ["София Морозова", 1, 1, 720, 68000, 0],
    ["Даниил Лебедев", 0, 0, 540, 48000, 0],
  ];
  const sampleStudents = pupils.map(([name, group, ins, used, paid, overdue], index) => {
    const code = String(241 + index).padStart(4, "0");
    const id = "s-abv-" + code;
    const fee = 68000;
    const paymentPlan = [
      { id: id + "-first", day: addDays(today, -24), amount: paid - 20000 },
      { id: id + "-second", day: addDays(today, -12), amount: 20000 },
    ];
    if (overdue) paymentPlan.push({ id: id + "-overdue", day: addDays(today, -4), amount: overdue });
    if (fee - paid - overdue > 0) paymentPlan.push({ id: id + "-next", day: addDays(today, 8), amount: fee - paid - overdue });
    const dates = [addDays(today, -24), addDays(today, -12)];
    for (const [part, amount] of [paid - 20000, 20000].entries()) {
      state.payments.push({ id: "abv-payment-" + code + "-" + part, code: index === 0 && part === 1 ? "П-2051" : "П-" + (2090 + index * 2 + part), day: dates[part], student: id, amount, type: "Договор", hours: 0, method: part ? "Карта" : "Перевод", history: [] });
    }
    for (let ordinal = 0, remaining = used; remaining > 0; ordinal++, remaining -= 90) {
      const actual = Math.min(90, remaining);
      state.slots.push({ id: "abv-history-" + code + "-" + ordinal, day: addDays(today, -2 - ordinal * 2), at: String(9 + index * 2).padStart(2, "0") + ":00", instructor: instructors[ins].id, student: id, status: "done", minutes: 90, actual, kind: "Город", place: instructors[ins].place, waiting: [] });
    }
    return {
      id, code: "АБВ-" + code, name, group: groups[group].id, instructor: instructors[ins].id,
      category: "B", hours: 24, fee, due: addDays(today, overdue ? -4 : 8),
      installment: 8000, planPaid: paid, paymentPlan, joined: addDays(today, -24),
      archived: false, note: "", phone: "+7 (000) 000-" + code.slice(0, 2) + "-" + code.slice(2),
    };
  });
  state.students.unshift(...sampleStudents);

  const makeSlot = (id, offset, at, minutes, ins, student = null) => ({
    id, day: addDays(today, offset), at, minutes, instructor: instructors[ins].id,
    student: student === null ? "" : sampleStudents[student].id,
    status: student === null ? "free" : "booked",
    kind: "Город", place: instructors[ins].place, waiting: [],
  });
  state.slots.push(
    makeSlot("abv-today-0900", 0, "09:00", 60, 0),
    makeSlot(demoLessonId, 0, "10:00", 90, 0, 0),
    makeSlot("abv-today-1130", 0, "11:30", 90, 0),
    makeSlot("ВЖ-1043", 0, "14:00", 90, 0, 5),
    makeSlot("ВЖ-1044", 0, "10:30", 90, 1, 1),
    makeSlot("ВЖ-1045", 0, "11:00", 90, 2, 3),
  );
  for (let offset = 1; offset <= 20; offset++) {
    const date = addDays(today, offset);
    if ([0, 6].includes(new Date(date + "T12:00").getDay())) continue;
    for (const [ins, times] of [["10:00","14:30","16:30"], ["09:00","11:00","15:00"], ["10:00","14:00","16:00"]].entries()) {
      for (const at of times) state.slots.push(makeSlot("abv-free-" + offset + "-" + ins + "-" + at, offset, at, 90, ins));
    }
  }
  if ([0, 6].includes(new Date(today + "T12:00").getDay())) {
    for (const person of instructors) person.exceptions.push({ day: today, start: person.start, end: person.end, breakStart: person.breakStart, breakEnd: person.breakEnd });
  }

  state.expenses = [
    { id: "abv-expense-1", day: addDays(today, -1), type: "Обслуживание", payee: "Автосервис Восток", amount: 12500, method: "Перевод" },
    { id: "abv-expense-2", day: addDays(today, -2), type: "Топливо", payee: "АЗС Северная", amount: 5400, method: "Карта" },
    { id: "abv-expense-3", day: addDays(today, -8), type: "Аренда", payee: "Учебная площадка", amount: 76600, method: "Перевод" },
  ];
  state.imports = [];
  state.version = 2;
}

export function upgradeAvailabilityDemo(state, addDays, fresh) {
  if (state.version >= 3) return;
  state.bookingHistory = [];
  for (const slot of state.slots.filter((entry) => ["booked", "started", "done"].includes(entry.status))) {
    const eventType = slot.status === "done" ? "done" : "booked";
    state.bookingHistory.push({
      id: "history-" + eventType + "-" + slot.id, type: eventType, day: slot.day, time: slot.at,
      minutes: slot.minutes, actual: slot.actual, lessonId: slot.code || slot.id, student: slot.student, instructor: slot.instructor,
    });
  }
  for (const entry of state.cancellations) {
    state.bookingHistory.push({
      id: "history-cancelled-" + entry.id, type: "cancelled", day: entry.day, time: entry.at,
      minutes: entry.minutes, lessonId: entry.lessonId, student: entry.student, instructor: entry.instructor,
    });
  }

  // A past lesson that can be completed immediately, while future windows remain bookable.
  if (fresh && !state.slots.some((slot) => slot.id === "ВЖ-1048") && state.students.some((student) => student.id === "s-abv-0243")) {
    const day = addDays(state.today, -1);
    const conflict = state.slots.some((slot) => slot.day === day &&
      (slot.instructor === demoInstructorId || slot.student === "s-abv-0243") &&
      slot.at < "17:30" && Number(slot.at.slice(0, 2)) * 60 + Number(slot.at.slice(3)) + slot.minutes > 960);
    if (!conflict) state.slots.push({
      id: "ВЖ-1048", day, at: "16:00", minutes: 90, instructor: demoInstructorId,
      student: "s-abv-0243", place: "Площадка Северная", kind: "Город", status: "started", waiting: [],
    });
  }

  if (fresh && !state.cancellations.length && state.students.some((student) => student.id === "s-abv-0246")) {
    const event = { id: "abv-cancelled-sample", lessonId: "ВЖ-1047", day: addDays(state.today, -2), at: "11:30", minutes: 90, student: "s-abv-0246", instructor: demoInstructorId };
    state.cancellations.push(event);
    state.bookingHistory.push({ ...event, type: "cancelled", time: event.at, id: "history-abv-cancelled-sample", at: undefined });
  }
  state.version = 3;
}
