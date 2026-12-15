import {
  jsx,
  ReactDOM,
  React,
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  Bell,
  BookOpen,
  Building2,
  CalendarClock,
  CalendarDays,
  CarFront,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleUserRound,
  ClipboardCheck,
  Clock3,
  Coins,
  CreditCard,
  FileText,
  GraduationCap,
  Inbox,
  Layers,
  LayoutDashboard,
  MapPin,
  Megaphone,
  Menu,
  MessageCircle,
  MessagesSquare,
  Moon,
  NotebookPen,
  Palette,
  Pin,
  Plus,
  RotateCcw,
  Route,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sun,
  UserRound,
  UsersRound,
  Wallet,
  X,
} from "./runtime.js";
import {
  newId,
  addDays,
  weekday,
  minutesOfDay,
  formatMoney,
  formatDate,
  initials,
  sortSlots,
  slotLabels,
  roleLabels,
  studentBalance,
  instructorLoad,
  timestamp,
  dailyRevenue,
  demoNow,
  requireRule,
  addNotice,
  createSlot,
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
} from "./school.js?v=abv3-2";

import { SchoolContext, useWorkspace } from "./ui.js?v=abv3-2";
import {
  StudentHome, StudentLessons, StudentPayments, StudentBooking, InstructorCalendar, InstructorHours,
} from "./personal.js?v=abv3-2";
import {
  AdminHome as Workday, AdminCalendar, AdminStudents, AdminStudentCard,
  AdminInstructors, AdminFinance, AdminGroups, TheoryJournal,
} from "./admin.js?v=abv3-2";
import { WorkspaceDialog } from "./dialogs.js?v=abv3-2";
import { ExcelWorkspace } from "./workbook.js?v=abv3-2";
import { demoStudentId, demoInstructorId } from "./demo.js?v=abv3-2";

const el = React.createElement;
const useSchoolContext = useWorkspace;

function Button({
  children: c,
  onClick: o,
  primary: h = !1,
  icon: f,
  disabled: r = !1,
  type: m = "button",
}) {
  return jsx.jsxs("button", {
    type: m,
    className: "button " + (h ? "primary" : ""),
    onClick: o,
    disabled: r,
    children: [
      f &&
        jsx.jsx(f, {
          size: 16,
        }),
      c,
    ],
  });
}

function IconButton({ icon: c, label: o, onClick: h }) {
  return jsx.jsx("button", {
    className: "icon-btn",
    title: o,
    "aria-label": o,
    onClick: h,
    children: jsx.jsx(c, {
      size: 18,
    }),
  });
}

function PageHead({ title: c, sub: o, children: h }) {
  return jsx.jsxs("div", {
    className: "page-head",
    children: [
      jsx.jsxs("div", {
        children: [
          jsx.jsx("h1", {
            children: c,
          }),
          o &&
            jsx.jsx("p", {
              children: o,
            }),
        ],
      }),
      h &&
        jsx.jsx("div", {
          className: "actions",
          children: h,
        }),
    ],
  });
}

function Panel({ title: c, icon: o, tools: h, children: f, cls: r = "" }) {
  return jsx.jsxs("section", {
    className: "panel " + r,
    children: [
      jsx.jsxs("div", {
        className: "panel-title",
        children: [
          jsx.jsxs("h2", {
            children: [
              o &&
                jsx.jsx(o, {
                  size: 18,
                }),
              " ",
              c,
            ],
          }),
          h,
        ],
      }),
      f,
    ],
  });
}

function TextButton({ children: c, onClick: o }) {
  return jsx.jsxs("button", {
    className: "text-btn",
    onClick: o,
    children: [
      c,
      jsx.jsx(ArrowUpRight, {
        size: 14,
      }),
    ],
  });
}

function Avatar({ name: c, id: o = "", large: h = !1 }) {
  const f = (Number(o.replace(/\D/g, "")) || 0) % 5;
  return jsx.jsx("span", {
    "aria-hidden": "true",
    className: "avatar t" + f + (h ? " large" : ""),
    children: initials(c),
  });
}

function Empty({ children: c = "Записей пока нет" }) {
  return jsx.jsxs("div", {
    className: "empty",
    children: [
      jsx.jsx(Inbox, {
        size: 22,
      }),
      jsx.jsx("span", {
        children: c,
      }),
    ],
  });
}

function SlotStatus({ slot: c }) {
  return jsx.jsxs("span", {
    className: "status " + c.status,
    children: [jsx.jsx("i", {}), slotLabels[c.status]],
  });
}

function Tabs({ values: c, value: o, set: h }) {
  return jsx.jsx("div", {
    className: "tabs",
    children: c.map((f) =>
      jsx.jsx(
        "button",
        {
          className: f === o ? "selected" : "",
          "aria-pressed": f === o,
          onClick: () => h(f),
          children: f,
        },
        f,
      ),
    ),
  });
}

function Field({ label: c, children: o }) {
  return jsx.jsxs("label", {
    className: "field",
    children: [
      jsx.jsx("span", {
        children: c,
      }),
      React.isValidElement(o)
        ? React.cloneElement(o, {
            "aria-label": c,
          })
        : o,
    ],
  });
}

function ListRow({ title: c, detail: o, icon: h, onClick: f, tail: r }) {
  const m = jsx.jsxs(jsx.Fragment, {
    children: [
      h &&
        jsx.jsx("span", {
          className: "row-icon",
          children: jsx.jsx(h, {
            size: 18,
          }),
        }),
      jsx.jsxs("span", {
        className: "row-main",
        children: [
          jsx.jsx("strong", {
            children: c,
          }),
          o &&
            jsx.jsx("small", {
              children: o,
            }),
        ],
      }),
      r,
      f &&
        jsx.jsx(ChevronRight, {
          size: 16,
          className: "muted",
        }),
    ],
  });
  return f
    ? jsx.jsx("button", {
        className: "list-row",
        onClick: f,
        children: m,
      })
    : jsx.jsx("div", {
        className: "list-row",
        children: m,
      });
}

function Details({ items: c }) {
  return jsx.jsx("dl", {
    children: c.map(([o, h]) =>
      jsx.jsxs(
        "div",
        {
          children: [
            jsx.jsx("dt", {
              children: o,
            }),
            jsx.jsx("dd", {
              children: h,
            }),
          ],
        },
        o,
      ),
    ),
  });
}

function Select({ value: c, set: o, options: h, label: f }) {
  return jsx.jsxs("span", {
    className: "select-wrap",
    children: [
      jsx.jsx("select", {
        "aria-label": f,
        value: c,
        onChange: (r) => o(r.target.value),
        children: h.map(([r, m]) =>
          jsx.jsx(
            "option",
            {
              value: r,
              children: m,
            },
            r,
          ),
        ),
      }),
      jsx.jsx(ChevronDown, {
        size: 13,
      }),
    ],
  });
}

function Sheet({ title: c, children: o }) {
  const { close: h } = useSchoolContext(),
    f = React.useRef(null),
    [r, m] = React.useState("");
  return (
    React.useEffect(() => {
      const b = (v) => m(v.detail);
      return (
        window.addEventListener("pd-feedback", b),
        () => window.removeEventListener("pd-feedback", b)
      );
    }, []),
    React.useEffect(() => {
      const b = f.current;
      b.showModal();
      const v = document.body.style.overflow;
      return (
        (document.body.style.overflow = "hidden"),
        () => {
          (b.close(), (document.body.style.overflow = v));
        }
      );
    }, []),
    jsx.jsx("dialog", {
      ref: f,
      "aria-label": c,
      onCancel: (b) => {
        (b.preventDefault(), h());
      },
      onClick: (b) => {
        b.target === f.current && h();
      },
      children: jsx.jsxs("div", {
        className: "dialog-inner",
        children: [
          jsx.jsxs("div", {
            className: "modal-head",
            children: [
              jsx.jsx("h2", {
                children: c,
              }),
              jsx.jsx(IconButton, {
                icon: X,
                label: "Закрыть",
                onClick: h,
              }),
            ],
          }),
          o,
          r &&
            jsx.jsx("div", {
              role: "status",
              className: "feedback-line",
              children: r,
            }),
        ],
      }),
    })
  );
}

function SaveForm({ children: c, onSave: o, submit: h = "Сохранить" }) {
  const [f, r] = React.useState(!1),
    m = async (b) => {
      if ((b.preventDefault(), !f)) {
        r(!0);
        try {
          await o(new FormData(b.currentTarget));
        } finally {
          r(!1);
        }
      }
    };
  return jsx.jsxs("form", {
    onSubmit: m,
    children: [
      jsx.jsx("div", {
        className: "fields",
        children: c,
      }),
      jsx.jsx("div", {
        className: "form-end",
        children: jsx.jsx(Button, {
          primary: !0,
          type: "submit",
          disabled: f,
          children: h,
        }),
      }),
    ],
  });
}

const formText = (c, o) => String(c.get(o) ?? "").trim(),
  formNumber = (c, o) => Number(formText(c, o));

function SlotList({ items, showDate = true }) {
  const { s: school, role, open } = useSchoolContext();
  if (!items.length) return el(Empty, null, "На выбранные даты занятий нет");
  return el(
    "div",
    { className: "slot-list" },
    items.map((slot) => {
      const instructor = school.instructors.find(
        (person) => person.id === slot.instructor,
      );
      const student = school.students.find(
        (person) => person.id === slot.student,
      );
      const name =
        role === "student"
          ? instructor?.name
          : (student?.name ?? slotLabels[slot.status]);
      const date = showDate
        ? formatDate(slot.day, { day: "numeric", month: "short" })
        : "";
      const detail = [
        date,
        slot.kind,
        role !== "student" && role !== "instructor" ? instructor?.name : "",
      ]
        .filter(Boolean)
        .join(" · ");
      return el(
        "button",
        {
          type: "button",
          className: "slot-row",
          onClick: () => open("slot", slot.id),
          key: slot.id,
        },
        el(
          "span",
          { className: "time" },
          el("b", null, slot.at),
          el("small", null, slot.minutes + " мин"),
        ),
        el(
          "span",
          { className: "row-main" },
          el("strong", null, name),
          el("small", null, detail),
        ),
        el(SlotStatus, { slot }),
        el(ChevronRight, { size: 14 }),
      );
    }),
  );
}

function DemoDate() {
  const { s: c } = useSchoolContext();
  return jsx.jsxs("span", {
    className: "date-label",
    children: [
      jsx.jsx(CalendarDays, {
        size: 14,
      }),
      formatDate(c.today, {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).replace(/^./, (c) => c.toUpperCase()),
    ],
  });
}

function Metric({ name, value, detail, onClick }) {
  return el(
    "button",
    { type: "button", className: "brief-metric", onClick },
    el("strong", null, value),
    el("span", null, name),
    detail && el("small", null, detail),
  );
}

function RevenueChart({ days, setDays }) {
  const { s: school } = useSchoolContext();
  const [marked, setMarked] = React.useState(null);
  const dates = Array.from({ length: days }, (_, index) =>
    addDays(school.today, index - days + 1),
  );
  const current = dates.map((date) => dailyRevenue(school, date));
  const previous = dates.map((date) =>
    dailyRevenue(school, addDays(date, -days)),
  );
  const total = current.reduce((sum, value) => sum + value, 0);
  const baseline = previous.reduce((sum, value) => sum + value, 0);
  const maximum = Math.max(1, ...current, ...previous);
  const delta = baseline
    ? Math.round(((total - baseline) / baseline) * 100)
    : null;
  const active = marked ?? current.indexOf(Math.max(...current));
  const entries = current.map((value, index) => ({
    date: dates[index],
    current: value,
    previous: previous[index],
  }));
  return el(
    Panel,
    {
      title: "Динамика поступлений",
      cls: "revenue-panel",
      tools: el(Select, {
        label: "Период поступлений",
        value: String(days),
        set: (value) => {
          setDays(Number(value));
          setMarked(null);
        },
        options: [
          ["7", "7 дней"],
          ["14", "14 дней"],
          ["30", "30 дней"],
        ],
      }),
    },
    el(
      "div",
      { className: "chart-total" },
      el("strong", null, formatMoney(total)),
      delta !== null &&
        el(
          "span",
          { className: "delta" + (delta < 0 ? " negative" : "") },
          (delta > 0 ? "+" : "") + delta + "%",
        ),
      delta !== null && el("small", null, "к прошлому периоду"),
    ),
    el(
      "div",
      { className: "revenue-chart" },
      el(
        "div",
        {
          className: "revenue-bars",
          role: "img",
          "aria-label": "Дневные поступления за " + days + " дней",
        },
        entries.map((entry, index) =>
          el(
            "div",
            {
              className: "revenue-pair" + (index === active ? " marked" : ""),
              key: entry.date,
              onPointerEnter: (event) => {
                if (event.pointerType === "mouse") setMarked(index);
              },
              onClick: () => setMarked(index),
            },
            el("i", {
              className: "previous",
              style: { height: (entry.previous / maximum) * 100 + "%" },
            }),
            el("i", {
              className: "current",
              style: { height: (entry.current / maximum) * 100 + "%" },
            }),
          ),
        ),
      ),
      el(
        "div",
        { className: "revenue-axis" },
        ...(days === 7
          ? dates
          : [dates[0], dates[Math.floor(dates.length / 2)], dates.at(-1)]
        ).map((date) =>
          el(
            "span",
            { key: date },
            formatDate(date, { day: "numeric", month: "short" }).replace(
              ".",
              "",
            ),
          ),
        ),
      ),
    ),
    el(
      "div",
      { className: "revenue-legend" },
      el("span", null, el("i", { className: "current" }), "Текущий"),
      el("span", null, el("i", { className: "previous" }), "Предыдущий"),
    ),
    el(
      "div",
      { className: "revenue-day" },
      el(Select, {
        label: "День поступлений",
        value: dates[active],
        set: (date) => setMarked(dates.indexOf(date)),
        options: dates.map((date) => [
          date,
          formatDate(date, { day: "numeric", month: "short" }),
        ]),
      }),
      el("b", null, formatMoney(current[active])),
      el("small", null, "до этого: " + formatMoney(previous[active])),
    ),
  );
}

function AdminHome() {
  const { s: school, go, open } = useSchoolContext();
  const [days, setDays] = React.useState(7);
  const students = school.students.filter((student) => !student.archived);
  const lessons = sortSlots(
    school.slots.filter((slot) => slot.day === school.today && slot.student),
  );
  const free = school.slots.filter(
    (slot) => slot.day === school.today && slot.status === "free",
  );
  const balances = students.map((student) =>
    studentBalance(school, student.id),
  );
  const debt = balances.reduce((sum, balance) => sum + balance.debt, 0);
  const overdue = balances.filter((balance) => balance.overdue).length;
  const revenue = school.payments
    .filter(
      (payment) =>
        payment.day > addDays(school.today, -days) &&
        payment.day <= school.today,
    )
    .reduce((sum, payment) => sum + payment.amount, 0);
  const withoutLesson = students.filter(
    (student) =>
      !school.slots.some(
        (slot) =>
          slot.student === student.id &&
          slot.day >= school.today &&
          ["booked", "started"].includes(slot.status),
      ),
  ).length;
  return el(
    React.Fragment,
    null,
    el(
      "div",
      { className: "overview-heading" },
      el(DemoDate),
      el(
        PageHead,
        { title: "Обзор автошколы" },
        el(
          Button,
          { primary: true, onClick: () => open("newSlot") },
          "Создать занятие",
        ),
        el(Button, { onClick: () => open("payment") }, "Принять оплату"),
      ),
    ),
    el(
      "div",
      { className: "owner-overview" },
      el(
        Panel,
        { title: "Сегодня", cls: "today-summary" },
        el(
          "div",
          { className: "brief-grid" },
          el(Metric, {
            name: "Занятия",
            value: String(lessons.length),
            detail:
              "Проведено: " + lessons.filter((s) => s.status === "done").length,
            onClick: () => go("schedule"),
          }),
          el(Metric, {
            name: "Активные ученики",
            value: String(students.length),
            detail:
              school.groups.filter((group) => !group.archived).length +
              " учебные группы",
            onClick: () => go("students"),
          }),
          el(Metric, {
            name: "Поступления · " + days + " дней",
            value: formatMoney(revenue),
            onClick: () => go("finance"),
          }),
          el(Metric, {
            name: "Задолженность",
            value: formatMoney(debt),
            onClick: () => go("finance", "debts"),
          }),
        ),
      ),
      el(
        Panel,
        { title: "Требуют внимания", cls: "attention-panel" },
        el(ListRow, {
          icon: CreditCard,
          title: "Просроченные платежи",
          tail: el("b", null, overdue),
          onClick: () => go("finance", "overdue"),
        }),
        el(ListRow, {
          icon: CalendarClock,
          title: "Свободные окна сегодня",
          tail: el("b", null, free.length),
          onClick: () => go("schedule", "free"),
        }),
        el(ListRow, {
          icon: CalendarDays,
          title: "Отмены занятий",
          tail: el("b", null, school.cancellations.length),
          onClick: () => open("cancellations"),
        }),
        el(ListRow, {
          icon: UsersRound,
          title: "Без предстоящей записи",
          tail: el("b", null, withoutLesson),
          onClick: () => go("students", "quiet"),
        }),
      ),
      el(
        Panel,
        {
          title: "Загрузка инструкторов",
          tools: el(TextButton, { onClick: () => go("instructors") }, "Все"),
        },
        el(
          "div",
          { className: "loads" },
          school.instructors
            .filter((instructor) => instructor.active)
            .slice(0, 5)
            .map((instructor) => {
              const { percent } = instructorLoad(school, instructor.id);
              return el(
                "button",
                {
                  key: instructor.id,
                  onClick: () => open("instructor", instructor.id),
                },
                el(Avatar, { name: instructor.name, id: instructor.id }),
                el(
                  "span",
                  null,
                  el("strong", null, instructor.name),
                  el(Progress, { value: percent, label: "Загрузка" }),
                ),
                el("b", null, percent + "%"),
              );
            }),
        ),
      ),
      el(
        Panel,
        {
          title: "Расписание на сегодня",
          tools: el(TextButton, { onClick: () => go("schedule") }, "Календарь"),
        },
        el(SlotList, { items: lessons.slice(0, 4) }),
      ),
      el(RevenueChart, { days, setDays }),
    ),
  );
}

function Progress({ value, label }) {
  const percent = Math.max(0, Math.min(100, value || 0));
  return el(
    "div",
    {
      className: "track thick",
      role: "progressbar",
      "aria-label": label,
      "aria-valuenow": Math.round(percent),
    },
    el("i", { style: { width: percent + "%" } }),
  );
}

function SectionTitle({ title, action, onClick }) {
  return el(
    "div",
    { className: "section-title" },
    el("h2", null, title),
    action && el(TextButton, { onClick }, action),
  );
}

function PersonalHome() {
  const { s: school, me, role, go, open } = useSchoolContext();
  const isStudent = role === "student";
  const user = (isStudent ? school.students : school.instructors).find(
    (person) => person.id === me,
  );
  const slots = sortSlots(
    school.slots.filter(
      (slot) => (isStudent ? slot.student : slot.instructor) === me,
    ),
  );
  const next = slots.find(
    (slot) =>
      slot.day >= school.today && ["booked", "started"].includes(slot.status),
  );
  const balance = isStudent ? studentBalance(school, me) : null;
  const today = slots.filter(
    (slot) => slot.day === school.today && slot.student,
  );
  const openings = slots.filter(
    (slot) => slot.day === school.today && slot.status === "free",
  ).length;
  const notices = school.notices
    .filter((notice) => notice.to === me)
    .slice(0, 3);
  const partner =
    next &&
    (isStudent ? school.instructors : school.students).find(
      (person) => person.id === (isStudent ? next.instructor : next.student),
    );
  return el(
    "div",
    { className: "personal-home" },
    el("h1", null, isStudent ? "Моё обучение" : "Мой рабочий день"),
    el(
      "div",
      { className: "person-heading" },
      el(Avatar, { name: user.name, id: me, large: true }),
      el(
        "div",
        null,
        el("h2", null, user.name),
        el("small", null, isStudent ? "Категория " + user.category : user.car),
      ),
    ),
    el(
      "section",
      { className: "lesson-feature" },
      el(
        "div",
        { className: "lesson-feature-heading" },
        el("h2", null, "Ближайшее занятие"),
        el(CalendarDays, { size: 18 }),
      ),
      next
        ? el(
            React.Fragment,
            null,
            el(
              "div",
              { className: "lesson-time" },
              el("strong", null, next.at),
              el(
                "small",
                null,
                formatDate(next.day) + " · " + next.minutes + " мин",
              ),
            ),
            el(
              "div",
              { className: "lesson-fact" },
              el(MapPin, { size: 16 }),
              next.place,
            ),
            el(
              "div",
              { className: "lesson-fact" },
              el(UserRound, { size: 16 }),
              partner?.name,
            ),
            el(
              Button,
              { onClick: () => open("slot", next.id) },
              "Открыть занятие",
            ),
          )
        : el(Empty, null, "Предстоящих занятий нет"),
    ),
    el(
      Button,
      {
        primary: true,
        onClick: () => (isStudent ? go("schedule", "free") : open("newSlot")),
      },
      isStudent ? "Записаться на вождение" : "Добавить интервал",
    ),
    isStudent
      ? el(
          "section",
          { className: "home-progress" },
          el(SectionTitle, {
            title: "Практика вождения",
            action: "История",
            onClick: () => go("profile", "hours"),
          }),
          el(
            "div",
            { className: "lesson-balance" },
            el("strong", null, balance.used + " из " + balance.total + " ч"),
            el("small", null, "Осталось " + balance.left + " ч"),
          ),
          el(Progress, {
            value: (balance.used / balance.total) * 100,
            label: "Часы практики",
          }),
        )
      : el(
          "section",
          null,
          el(SectionTitle, {
            title: "Сегодня в расписании",
            action: "Календарь",
            onClick: () => go("schedule"),
          }),
          el(
            "p",
            { className: "day-summary" },
            el("b", null, today.length + " занятия"),
            el("small", null, "Свободно: " + openings),
          ),
          el(SlotList, { items: today, showDate: false }),
        ),
    el(
      "section",
      null,
      el(SectionTitle, {
        title: "Уведомления",
        action: "Все",
        onClick: () => open("notices"),
      }),
      notices.length
        ? notices.map((notice) =>
            el(ListRow, {
              key: notice.id,
              title: notice.body.split(" · ")[0],
              detail: notice.body.split(" · ").slice(1).join(" · "),
              icon: Bell,
              onClick: () => open("notices"),
            }),
          )
        : el(Empty, null, "Новых уведомлений нет"),
    ),
  );
}

const lessonKinds = ["Город", "Автодром", "Контрольное вождение"];

function Schedule() {
  const { s: school, role, me, arg, open } = useSchoolContext();
  const [view, setView] = React.useState("Неделя");
  const [day, setDay] = React.useState(school.today);
  const [instructor, setInstructor] = React.useState("");
  const [group, setGroup] = React.useState("");
  const [kind, setKind] = React.useState("");
  const [status, setStatus] = React.useState(
    arg === "free" ? "Свободные" : "Все",
  );
  const [filters, setFilters] = React.useState(false);
  const student = role === "student";
  const admin = role === "admin";
  const month = view === "Месяц";
  const pivot = month ? day.slice(0, 7) + "-01" : day;
  const first = addDays(pivot, -((weekday(pivot) + 6) % 7));
  const dates = Array.from({ length: month ? 42 : 7 }, (_, index) =>
    addDays(first, index),
  );
  const slots = sortSlots(
    school.slots.filter(
      (slot) =>
        (role !== "instructor" || slot.instructor === me) &&
        (!instructor || slot.instructor === instructor) &&
        (!group ||
          school.students.find((person) => person.id === slot.student)
            ?.group === group) &&
        (!kind || slot.kind === kind) &&
        (status !== "Свободные" || slot.status === "free") &&
        (status !== "Мои" || slot.student === me) &&
        (status !== "История" ||
          ((!student || slot.student === me) &&
            ["done", "missed"].includes(slot.status))) &&
        (!student || !["blocked", "break"].includes(slot.status)),
    ),
  );
  const occupiedDates = new Set(slots.map((slot) => slot.day));
  const dailySlots = slots.filter((slot) =>
    status === "История" ? slot.day <= school.today : slot.day === day,
  );
  const visibleFilters =
    Number(!!instructor) +
    Number(!!group) +
    Number(!!kind) +
    Number(status !== "Все");
  const step = (direction) => {
    if (!month) {
      setDay(addDays(day, direction * (view === "Неделя" ? 7 : 1)));
      return;
    }
    const nextMonth = new Date(pivot + "T12:00:00");
    nextMonth.setMonth(nextMonth.getMonth() + direction);
    setDay(
      nextMonth.getFullYear() +
        "-" +
        String(nextMonth.getMonth() + 1).padStart(2, "0") +
        "-01",
    );
  };
  return el(
    "div",
    { className: "schedule-screen" },
    el("h1", null, "Расписание"),
    el(
      "div",
      { className: "calendar-controls" },
      el(Select, {
        label: "Вид календаря",
        value: view,
        set: setView,
        options: ["День", "Неделя", "Месяц"].map((value) => [value, value]),
      }),
      el(
        "button",
        {
          type: "button",
          className: "button",
          onClick: () => setFilters(!filters),
          "aria-expanded": filters,
          "aria-controls": "schedule-filters",
        },
        "Фильтры" + (visibleFilters ? " · " + visibleFilters : ""),
      ),
    ),
    el(
      "div",
      {
        id: "schedule-filters",
        className: "filterbar schedule-filters",
        hidden: !filters,
      },
      role !== "instructor" &&
        el(Select, {
          label: "Инструктор",
          value: instructor,
          set: setInstructor,
          options: [
            ["", "Все инструкторы"],
            ...school.instructors.map((person) => [person.id, person.name]),
          ],
        }),
      admin &&
        el(Select, {
          label: "Группа",
          value: group,
          set: setGroup,
          options: [
            ["", "Все группы"],
            ...school.groups.map((item) => [item.id, item.name]),
          ],
        }),
      el(Select, {
        label: "Тип занятия",
        value: kind,
        set: setKind,
        options: [
          ["", "Все типы"],
          ...lessonKinds.map((value) => [value, value]),
        ],
      }),
      el(Select, {
        label: "Показать интервалы",
        value: status,
        set: setStatus,
        options: [
          "Все",
          "Свободные",
          ...(student ? ["Мои"] : []),
          "История",
        ].map((value) => [value, value]),
      }),
      el("input", {
        "aria-label": "Выбрать дату",
        type: "date",
        value: day,
        onChange: (event) => event.target.value && setDay(event.target.value),
      }),
    ),
    el(
      "div",
      { className: "calendar-period" },
      el(IconButton, {
        icon: ChevronLeft,
        label: "Предыдущий период",
        onClick: () => step(-1),
      }),
      el(
        "h2",
        null,
        formatDate(day, { month: "long", year: "numeric" }).replace(
          /\s*г\.$/,
          "",
        ),
      ),
      el(IconButton, {
        icon: ChevronRight,
        label: "Следующий период",
        onClick: () => step(1),
      }),
    ),
    view !== "День" &&
      el(
        "div",
        {
          className: "date-grid" + (month ? " month" : ""),
          "aria-label": "Даты",
        },
        dates.map((date) =>
          el(
            "button",
            {
              type: "button",
              key: date,
              onClick: () => setDay(date),
              "aria-label": formatDate(date, {
                weekday: "long",
                day: "numeric",
                month: "long",
              }),
              "aria-pressed": day === date,
              className:
                (day === date ? "chosen " : "") +
                (date === school.today ? "today" : ""),
            },
            el("small", null, formatDate(date, { weekday: "short" })),
            el("b", null, Number(date.slice(8))),
            el("i", { className: occupiedDates.has(date) ? "" : "no-slots" }),
          ),
        ),
      ),
    !student &&
      el(
        Button,
        { primary: true, onClick: () => open("newSlot", undefined, day) },
        admin ? "Создать занятие" : "Добавить интервал",
      ),
    el(
      "section",
      { className: "agenda" },
      el(SectionTitle, {
        title:
          status === "История"
            ? "История занятий"
            : formatDate(day, {
                weekday: "long",
                day: "numeric",
                month: "long",
              }).replace(/^./, (char) => char.toUpperCase()),
        action: "Сегодня",
        onClick: () => setDay(school.today),
      }),
      admin && status !== "История"
        ? el(
            React.Fragment,
            null,
            el(
              "div",
              { className: "staff-calendar" },
              school.instructors
                .filter((person) => !instructor || person.id === instructor)
                .map((person) =>
                  el(
                    "section",
                    { key: person.id },
                    el("h3", null, person.name),
                    dailySlots.some((slot) => slot.instructor === person.id)
                      ? dailySlots
                          .filter((slot) => slot.instructor === person.id)
                          .map((slot) =>
                            el(
                              "button",
                              {
                                className: "cal-event " + slot.status,
                                key: slot.id,
                                type: "button",
                                onClick: () => open("slot", slot.id),
                              },
                              el("b", null, slot.at + " – " + slotEnd(slot)),
                              el(
                                "span",
                                null,
                                school.students.find(
                                  (student) => student.id === slot.student,
                                )?.name ?? slotLabels[slot.status],
                              ),
                              el("small", null, slot.kind),
                            ),
                          )
                      : el("small", null, "Нет интервалов"),
                  ),
                ),
            ),
            el(
              "div",
              { className: "mobile-calendar" },
              el(SlotList, { items: dailySlots, showDate: false }),
            ),
          )
        : el(SlotList, {
            items: status === "История" ? dailySlots.reverse() : dailySlots,
            showDate: status === "История",
          }),
    ),
  );
}

function LessonDialog() {
  const {
      s: c,
      dialog: o,
      role: h,
      me: f,
      open: r,
      act: m,
    } = useSchoolContext(),
    b = c.slots.find((_) => _.id === o?.id),
    v = c.instructors.find((_) => _.id === b.instructor),
    p = c.students.find((_) => _.id === b.student),
    y = h === "admin" || (h === "instructor" && f === b.instructor),
    N = f === b.student,
    [M, S] = React.useState(""),
    Y = sortSlots(
      c.slots.filter(
        (_) =>
          _.status === "free" &&
          _.day >= c.today &&
          (h !== "instructor" || _.instructor === f),
      ),
    );
  return jsx.jsxs(Sheet, {
    title:
      o?.kind === "move"
        ? "Перенести занятие"
        : o?.kind === "finish"
          ? "Завершить занятие"
          : "Карточка занятия",
    children: [
      jsx.jsxs("div", {
        className: "lesson-hero",
        children: [
          jsx.jsx("span", {
            className: "metric-icon blue",
            children: jsx.jsx(CalendarDays, {
              size: 21,
            }),
          }),
          jsx.jsxs("div", {
            children: [
              jsx.jsxs("h3", {
                children: [formatDate(b.day), " · ", b.at, " – ", slotEnd(b)],
              }),
              jsx.jsxs("span", {
                children: [b.kind, " · ", b.minutes, " мин"],
              }),
            ],
          }),
        ],
      }),
      jsx.jsx(Details, {
        items: [
          [
            "Статус",
            jsx.jsx(SlotStatus, {
              slot: b,
            }),
          ],
          ["Инструктор", v.name],
          ["Автомобиль", v.car],
          ["Место встречи", b.place],
          ...(p && (y || N) ? [["Ученик", p.name]] : []),
          ...(b.actual ? [["Фактически", b.actual + " мин"]] : []),
          ...(b.comment ? [["Комментарий", b.comment]] : []),
        ],
      }),
      o?.kind === "move"
        ? jsx.jsx(SaveForm, {
            submit: "Подтвердить перенос",
            onSave: () =>
              m((_) => moveSlot(_, b.id, M, f), "Занятие перенесено"),
            children: jsx.jsx(Field, {
              label: "Новое время",
              children: jsx.jsxs("select", {
                required: !0,
                value: M,
                onChange: (_) => S(_.target.value),
                children: [
                  jsx.jsx("option", {
                    value: "",
                    children: "Выберите свободный интервал",
                  }),
                  Y.map((_) =>
                    jsx.jsxs(
                      "option",
                      {
                        value: _.id,
                        children: [
                          formatDate(_.day),
                          " · ",
                          _.at,
                          " ·",
                          " ",
                          c.instructors.find((q) => q.id === _.instructor)
                            ?.name,
                        ],
                      },
                      _.id,
                    ),
                  ),
                ],
              }),
            }),
          })
        : o?.kind === "finish"
          ? jsx.jsxs(SaveForm, {
              submit: "Завершить и учесть часы",
              onSave: (_) =>
                m(
                  (q) =>
                    finishSlot(
                      q,
                      b.id,
                      formNumber(_, "minutes"),
                      formText(_, "comment"),
                    ),
                  "Занятие завершено, часы учтены",
                ),
              children: [
                jsx.jsx(Field, {
                  label: "Фактическая продолжительность, мин",
                  children: jsx.jsx("input", {
                    name: "minutes",
                    type: "number",
                    min: "1",
                    max: "480",
                    defaultValue: b.minutes,
                    required: !0,
                  }),
                }),
                jsx.jsx(Field, {
                  label: "Комментарий",
                  children: jsx.jsx("textarea", {
                    name: "comment",
                    maxLength: 1e3,
                  }),
                }),
              ],
            })
          : jsx.jsxs("div", {
              className: "modal-actions",
              children: [
                b.status === "free" &&
                  h === "student" &&
                  jsx.jsx(Button, {
                    primary: !0,
                    onClick: () =>
                      m((_) => bookSlot(_, b.id, f, f), "Вы записаны на вождение"),
                    children: "Подтвердить запись",
                  }),
                b.status === "free" &&
                  y &&
                  jsx.jsx(Button, {
                    primary: !0,
                    onClick: () => r("assign", b.id),
                    children: "Записать ученика",
                  }),
                b.status === "booked" &&
                  (y || N) &&
                  jsx.jsxs(jsx.Fragment, {
                    children: [
                      jsx.jsx(Button, {
                        onClick: () => r("move", b.id),
                        children: "Перенести",
                      }),
                      jsx.jsx(Button, {
                        onClick: () => r("cancel", b.id),
                        children: "Отменить занятие",
                      }),
                    ],
                  }),
                y &&
                  b.status === "booked" &&
                  b.day <= c.today &&
                  jsx.jsxs(jsx.Fragment, {
                    children: [
                      jsx.jsx(Button, {
                        primary: !0,
                        onClick: () =>
                          m((_) => startSlot(_, b.id), "Занятие начато", !1),
                        children: "Начать занятие",
                      }),
                      jsx.jsx(Button, {
                        onClick: () => r("missed", b.id),
                        children: "Отметить пропуск",
                      }),
                    ],
                  }),
                y &&
                  b.status === "started" &&
                  jsx.jsx(Button, {
                    primary: !0,
                    onClick: () => r("finish", b.id),
                    children: "Завершить занятие",
                  }),
                y &&
                  ["break", "blocked", "free"].includes(b.status) &&
                  jsx.jsx(Button, {
                    onClick: () => r("removeSlot", b.id),
                    children: "Убрать интервал",
                  }),
                h === "student" &&
                  !N &&
                  b.status === "booked" &&
                  jsx.jsx(Button, {
                    onClick: () =>
                      m(
                        (_) => {
                          const q = _.slots.find((w) => w.id === b.id);
                          (requireRule(
                            q.status === "booked",
                            "Расписание изменилось",
                          ),
                            (q.waiting = q.waiting.includes(f)
                              ? q.waiting.filter((w) => w !== f)
                              : [...q.waiting, f]));
                        },
                        b.waiting.includes(f)
                          ? "Вы вышли из листа ожидания"
                          : "Вы в листе ожидания",
                      ),
                    children: b.waiting.includes(f)
                      ? "Выйти из листа ожидания"
                      : "В лист ожидания",
                  }),
              ],
            }),
    ],
  });
}

function ConfirmScheduleAction() {
  const { s: c, dialog: o, me: h, act: f } = useSchoolContext(),
    r = o.id,
    m = o.kind,
    b = m === "assign",
    v = b
      ? "Записать ученика"
      : m === "cancel"
        ? "Подтвердить отмену"
        : m === "missed"
          ? "Подтвердить пропуск"
          : "Убрать интервал";
  return jsx.jsx(Sheet, {
    title: v,
    children: jsx.jsx(SaveForm, {
      submit: v,
      onSave: (p) =>
        f((y) => {
          const N = y.slots.find((M) => M.id === r);
          b
            ? bookSlot(y, r, formText(p, "student"), h)
            : m === "cancel"
              ? cancelSlot(y, r, h)
              : m === "missed"
                ? (requireRule(
                    N.status === "booked" && N.day <= y.today,
                    "Проверьте статус занятия",
                  ),
                  (N.status = "missed"),
                  addNotice(y, N.student, "Отмечен пропуск занятия " + N.day))
                : (requireRule(
                    ["break", "blocked", "free"].includes(N.status),
                    "Интервал уже занят",
                  ),
                  (y.slots = y.slots.filter((M) => M.id !== r)));
        }, "Расписание обновлено"),
      children: b
        ? jsx.jsx(Field, {
            label: "Ученик",
            children: jsx.jsx("select", {
              required: !0,
              name: "student",
              children: c.students
                .filter((p) => !p.archived)
                .map((p) =>
                  jsx.jsx(
                    "option",
                    {
                      value: p.id,
                      children: p.name,
                    },
                    p.id,
                  ),
                ),
            }),
          })
        : jsx.jsx("p", {
            children:
              m === "cancel"
                ? "Время снова станет доступно для записи. Участники получат уведомление."
                : m === "missed"
                  ? "Пропуск сохранится в истории. Часы вождения останутся на балансе."
                  : "Интервал будет удалён из расписания.",
          }),
    }),
  });
}

function CreateSlot() {
  const { s: c, role: o, me: h, dialog: f, act: r } = useSchoolContext(),
    [m, b] = React.useState("free");
  return jsx.jsx(Sheet, {
    title: o === "admin" ? "Создать занятие" : "Добавить интервал",
    children: jsx.jsxs(SaveForm, {
      submit: "Создать интервал",
      onSave: (v) =>
        r(
          (p) =>
            createSlot(p, {
              id: newId(),
              day: formText(v, "day"),
              at: formText(v, "at"),
              minutes: formNumber(v, "minutes"),
              instructor: o === "instructor" ? h : formText(v, "ins"),
              student: m === "booked" ? formText(v, "student") : "",
              status: m,
              kind: formText(v, "kind"),
              place: formText(v, "place"),
              waiting: [],
            }),
          "Интервал создан",
        ),
      children: [
        jsx.jsx(Field, {
          label: "Назначение",
          children: jsx.jsx("select", {
            value: m,
            onChange: (v) => b(v.target.value),
            children: ["free", "booked", "blocked", "break"].map((v) =>
              jsx.jsx(
                "option",
                {
                  value: v,
                  children:
                    v === "booked" ? "Занятие с учеником" : slotLabels[v],
                },
                v,
              ),
            ),
          }),
        }),
        o === "admin" &&
          jsx.jsx(Field, {
            label: "Инструктор",
            children: jsx.jsx("select", {
              name: "ins",
              children: c.instructors
                .filter((v) => v.active)
                .map((v) =>
                  jsx.jsx(
                    "option",
                    {
                      value: v.id,
                      children: v.name,
                    },
                    v.id,
                  ),
                ),
            }),
          }),
        m === "booked" &&
          jsx.jsx(Field, {
            label: "Ученик",
            children: jsx.jsx("select", {
              name: "student",
              children: c.students
                .filter((v) => !v.archived)
                .map((v) =>
                  jsx.jsx(
                    "option",
                    {
                      value: v.id,
                      children: v.name,
                    },
                    v.id,
                  ),
                ),
            }),
          }),
        jsx.jsxs("div", {
          className: "field-pair",
          children: [
            jsx.jsx(Field, {
              label: "Дата",
              children: jsx.jsx("input", {
                type: "date",
                required: !0,
                min: c.today,
                name: "day",
                defaultValue: f?.arg ?? c.today,
              }),
            }),
            jsx.jsx(Field, {
              label: "Начало",
              children: jsx.jsx("input", {
                type: "time",
                required: !0,
                name: "at",
                defaultValue: "17:00",
              }),
            }),
          ],
        }),
        jsx.jsx(Field, {
          label: "Продолжительность, мин",
          children: jsx.jsx("input", {
            type: "number",
            name: "minutes",
            required: !0,
            min: "15",
            max: "480",
            defaultValue: c.settings.duration,
          }),
        }),
        jsx.jsx(Field, {
          label: "Тип занятия",
          children: jsx.jsx("select", {
            name: "kind",
            children: lessonKinds.map((v) =>
              jsx.jsx(
                "option",
                {
                  children: v,
                },
                v,
              ),
            ),
          }),
        }),
        jsx.jsx(Field, {
          label: "Место встречи",
          children: jsx.jsx("input", {
            required: !0,
            name: "place",
            defaultValue:
              c.settings.branches.split(",")[0] + " филиал, парковка",
          }),
        }),
      ],
    }),
  });
}

function People() {
  const { s: school, role, me, page, arg, open } = useSchoolContext();
  const instructorDirectory = page === "instructors";
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState("");
  const [state, setState] = React.useState(
    arg === "quiet" ? "quiet" : "active",
  );
  const matches = (person) =>
    person.name.toLowerCase().includes(query.trim().toLowerCase());
  const people = instructorDirectory
    ? school.instructors.filter(matches)
    : school.students.filter(
        (person) =>
          (role === "admin" || person.instructor === me) &&
          matches(person) &&
          (!group || person.group === group) &&
          (state === "archive" ? person.archived : !person.archived) &&
          (state !== "quiet" ||
            !school.slots.some(
              (slot) =>
                slot.student === person.id &&
                slot.day >= school.today &&
                slot.status === "booked",
            )),
      );
  return el(
    "div",
    { className: "people-screen" },
    el(
      PageHead,
      { title: instructorDirectory ? "Инструкторы" : "Ученики" },
      role === "admin" &&
        el(
          Button,
          {
            primary: true,
            onClick: () =>
              open(instructorDirectory ? "instructorEdit" : "studentEdit"),
          },
          instructorDirectory ? "Добавить инструктора" : "Добавить ученика",
        ),
    ),
    el(
      "div",
      { className: "people-filters" },
      el(
        "label",
        { className: "search" },
        el(Search, { size: 19 }),
        el("input", {
          type: "search",
          "aria-label": "Поиск по имени",
          placeholder: "Поиск по имени",
          value: query,
          onChange: (event) => setQuery(event.target.value),
        }),
      ),
      !instructorDirectory &&
        el(
          "div",
          { className: "filterbar" },
          el(Select, {
            label: "Учебная группа",
            value: group,
            set: setGroup,
            options: [
              ["", "Все группы"],
              ...school.groups.map((item) => [item.id, item.name]),
            ],
          }),
          el(Select, {
            label: "Статус ученика",
            value: state,
            set: setState,
            options: [
              ["active", "Активные"],
              ["quiet", "Без записи"],
              ["archive", "Архив"],
            ],
          }),
        ),
    ),
    people.length
      ? el(
          "div",
          { className: "people-list" },
          people.map((person) => {
            const balance = instructorDirectory
              ? null
              : studentBalance(school, person.id);
            const groupName = school.groups.find(
              (item) => item.id === person.group,
            )?.name;
            const detail = instructorDirectory
              ? [person.car, person.branch].filter(Boolean).join(" · ")
              : [groupName, balance.used + " / " + balance.total + " ч"]
                  .filter(Boolean)
                  .join(" · ");
            const value = instructorDirectory
              ? person.active
                ? instructorLoad(school, person.id).percent + "%"
                : "Запись закрыта"
              : role === "admin"
                ? formatMoney(balance.debt)
                : balance.left + " ч";
            const valueLabel = instructorDirectory
              ? "Загрузка"
              : role === "admin"
                ? "Долг"
                : "Остаток";
            return el(
              "button",
              {
                type: "button",
                className: "person-row",
                key: person.id,
                onClick: () =>
                  open(
                    instructorDirectory ? "instructor" : "student",
                    person.id,
                  ),
              },
              el(Avatar, { id: person.id, name: person.name }),
              el(
                "span",
                { className: "row-main" },
                el("strong", null, person.name),
                el("small", null, detail),
              ),
              el(
                "span",
                {
                  className: "person-value",
                  "aria-label": valueLabel + ": " + value,
                },
                el("strong", null, value),
                el("small", null, valueLabel),
              ),
              el(ChevronRight, { size: 15 }),
            );
          }),
        )
      : el(Empty, null, "Ничего не найдено"),
  );
}

function StudentDetails() {
  const { s: c, dialog: o, role: h, open: f, act: r } = useSchoolContext(),
    m = c.students.find((M) => M.id === o?.id),
    b = studentBalance(c, m.id),
    [v, p] = React.useState("Профиль"),
    y = sortSlots(c.slots.filter((M) => M.student === m.id)),
    N = y.find((M) => M.day >= c.today && M.status === "booked");
  return jsx.jsxs(Sheet, {
    title: m.name,
    children: [
      jsx.jsx(Tabs, {
        values: [
          "Профиль",
          "Практика",
          ...(h === "admin" ? ["Оплаты"] : []),
          "Заметки",
        ],
        value: v,
        set: p,
      }),
      v === "Профиль"
        ? jsx.jsxs(jsx.Fragment, {
            children: [
              jsx.jsx(Details, {
                items: [
                  ["Группа", c.groups.find((M) => M.id === m.group)?.name],
                  [
                    "Инструктор",
                    c.instructors.find((M) => M.id === m.instructor)?.name,
                  ],
                  ["Категория", m.category],
                  ["Практика", b.used + " из " + b.total + " ч"],
                  ["Осталось", b.left + " ч"],
                  [
                    "Следующее занятие",
                    N ? formatDate(N.day) + " · " + N.at : "Пока нет записи",
                  ],
                  ["Состояние", m.archived ? "В архиве" : "Обучается"],
                ],
              }),
              h === "admin" &&
                jsx.jsxs("div", {
                  className: "actions",
                  children: [
                    jsx.jsx(Button, {
                      primary: !0,
                      onClick: () => f("studentEdit", m.id),
                      children: "Редактировать",
                    }),
                    jsx.jsx(Button, {
                      onClick: () => f("archiveStudent", m.id),
                      children: m.archived ? "Восстановить" : "В архив",
                    }),
                  ],
                }),
            ],
          })
        : v === "Практика"
          ? jsx.jsx(SlotList, {
              items: y
                .filter((M) => ["done", "missed"].includes(M.status))
                .reverse(),
            })
          : v === "Оплаты"
            ? jsx.jsxs(jsx.Fragment, {
                children: [
                  jsx.jsx(Details, {
                    items: [
                      ["Договор", formatMoney(b.fee)],
                      ["Оплачено", formatMoney(b.paid)],
                      ["Осталось", formatMoney(b.debt)],
                    ],
                  }),
                  c.payments
                    .filter((M) => M.student === m.id)
                    .map((M) =>
                      jsx.jsx(
                        ListRow,
                        {
                          title: formatMoney(M.amount),
                          detail: formatDate(M.day) + " · " + M.type,
                        },
                        M.id,
                      ),
                    ),
                ],
              })
            : jsx.jsx(SaveForm, {
                onSave: (M) =>
                  r((S) => {
                    S.students.find((Y) => Y.id === m.id).note = formText(
                      M,
                      "note",
                    );
                  }, "Заметка сохранена"),
                children: jsx.jsx(Field, {
                  label: "Заметка инструктора",
                  children: jsx.jsx("textarea", {
                    name: "note",
                    maxLength: 1500,
                    defaultValue: m.note,
                  }),
                }),
              }),
    ],
  });
}

function EditStudent() {
  const { s: c, dialog: o, act: h } = useSchoolContext(),
    f = c.students.find((r) => r.id === o?.id);
  return jsx.jsx(Sheet, {
    title: f ? "Редактировать ученика" : "Добавить ученика",
    children: jsx.jsxs(SaveForm, {
      onSave: (r) =>
        h((m) => {
          const b = {
            id: f?.id ?? "s" + newId(),
            code: formText(r, "code") || f?.code || "",
            phone: formText(r, "phone"),
            name: formText(r, "name"),
            instructor: formText(r, "instructor"),
            group: formText(r, "group"),
            category: formText(r, "category"),
            hours: formNumber(r, "hours"),
            fee: formNumber(r, "fee"),
            due: formText(r, "due"),
            installment: formNumber(r, "installment"),
            planPaid: f?.planPaid ?? 0,
            joined: f?.joined ?? m.today,
            archived: f?.archived ?? !1,
            note: f?.note ?? "",
          };
          if (
            (requireRule(b.name.length >= 2, "Введите имя ученика"),
            requireRule(!b.code || !m.students.some((student) => student.id !== b.id && (student.code || student.id).toLowerCase() === b.code.toLowerCase()), "Номер договора уже используется"),
            requireRule(
              m.instructors.some((v) => v.id === b.instructor && v.active) &&
                m.groups.some((v) => v.id === b.group && !v.archived),
              "Выберите действующую группу и инструктора",
            ),
            f)
          ) {
            const current = m.students.find((student) => student.id === f.id);
            const v = studentBalance(m, f.id),
              p = m.slots
                .filter(
                  (y) =>
                    y.student === f.id &&
                    ["booked", "started"].includes(y.status) &&
                    y.day >= m.today,
                )
                .reduce((y, N) => y + N.minutes / 60, 0);
            (requireRule(
              b.hours + v.extra >= v.used + p,
              "Недостаточно часов для учтённых и забронированных занятий",
            ),
              requireRule(
                b.fee >=
                  m.payments
                    .filter((y) => y.student === f.id && y.type === "Договор")
                    .reduce((y, N) => y + N.amount, 0),
                "Стоимость ниже внесённых оплат",
              ),
              requireRule(!current.paymentPlan?.length || b.fee === current.fee, "Стоимость договора с действующим графиком рассрочки нельзя изменить из этой формы"),
              Object.assign(current, b));
          } else m.students.push(b);
        }, "Данные ученика сохранены"),
      children: [
        jsx.jsx(Field, {
          label: "Имя и фамилия",
          children: jsx.jsx("input", {
            name: "name",
            required: !0,
            maxLength: 70,
            defaultValue: f?.name,
          }),
        }),
        el("div", { className: "field-pair" },
          el(Field, { label: "Номер договора" }, el("input", { name: "code", defaultValue: f?.code, maxLength: 40 })),
          el(Field, { label: "Телефон" }, el("input", { name: "phone", type: "tel", defaultValue: f?.phone, maxLength: 30 })),
        ),
        jsx.jsx(Field, {
          label: "Инструктор",
          children: jsx.jsx("select", {
            name: "instructor",
            defaultValue: f?.instructor,
            children: c.instructors
              .filter((r) => r.active)
              .map((r) =>
                jsx.jsx(
                  "option",
                  {
                    value: r.id,
                    children: r.name,
                  },
                  r.id,
                ),
              ),
          }),
        }),
        jsx.jsxs("div", {
          className: "field-pair",
          children: [
            jsx.jsx(Field, {
              label: "Учебная группа",
              children: jsx.jsx("select", {
                name: "group",
                defaultValue: f?.group,
                children: c.groups
                  .filter((r) => !r.archived)
                  .map((r) =>
                    jsx.jsx(
                      "option",
                      {
                        value: r.id,
                        children: r.name,
                      },
                      r.id,
                    ),
                  ),
              }),
            }),
            jsx.jsx(Field, {
              label: "Категория",
              children: jsx.jsx("select", {
                name: "category",
                defaultValue: f?.category,
                children: c.settings.categories.split(",").map((r) =>
                  jsx.jsx(
                    "option",
                    {
                      children: r.trim(),
                    },
                    r,
                  ),
                ),
              }),
            }),
          ],
        }),
        jsx.jsxs("div", {
          className: "field-pair",
          children: [
            jsx.jsx(Field, {
              label: "Стоимость, ₽",
              children: jsx.jsx("input", {
                type: "number",
                min: "1",
                max: "10000000",
                required: !0,
                name: "fee",
                defaultValue: f?.fee ?? 48e3,
              }),
            }),
            jsx.jsx(Field, {
              label: "Часы практики",
              children: jsx.jsx("input", {
                type: "number",
                required: !0,
                min: "1",
                max: "1000",
                name: "hours",
                defaultValue: f?.hours ?? 56,
              }),
            }),
          ],
        }),
        jsx.jsx(Field, {
          label: "Платёж по рассрочке, ₽",
          children: jsx.jsx("input", {
            required: !0,
            type: "number",
            min: "1",
            name: "installment",
            defaultValue: f?.installment ?? 8e3,
          }),
        }),
        jsx.jsx(Field, {
          label: "Ближайший платёж",
          children: jsx.jsx("input", {
            required: !0,
            type: "date",
            name: "due",
            defaultValue: f?.due ?? addDays(c.today, 7),
          }),
        }),
      ],
    }),
  });
}

function InstructorDetails() {
  const { s: c, dialog: o, open: h, role: f } = useSchoolContext(),
    r = c.instructors.find((y) => y.id === o?.id),
    m = c.slots.filter((y) => y.instructor === r.id),
    b = instructorLoad(c, r.id),
    [v, p] = React.useState("Обзор");
  return jsx.jsxs(Sheet, {
    title: r.name,
    children: [
      jsx.jsx(Tabs, {
        values: ["Обзор", "Ученики", "История"],
        value: v,
        set: p,
      }),
      v === "Обзор"
        ? jsx.jsxs(jsx.Fragment, {
            children: [
              jsx.jsx(Details, {
                items: [
                  ["Автомобиль", r.car],
                  ["Филиал", r.branch],
                  [
                    "График",
                    r.days
                      .map((y) => ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"][y])
                      .join(", ") +
                      " · " +
                      r.start +
                      "–" +
                      r.end,
                  ],
                  [
                    "Доступность",
                    r.active ? "Запись открыта" : "Запись закрыта",
                  ],
                  ["Загрузка на 7 дней", b.percent + "%"],
                  ["Свободное время", b.free + " ч"],
                  [
                    "Проведено",
                    m
                      .filter((y) => y.status === "done")
                      .reduce((y, N) => y + (N.actual ?? N.minutes), 0) /
                      60 +
                      " ч",
                  ],
                  [
                    "Отменено занятий",
                    c.cancellations.filter((y) => y.instructor === r.id).length,
                  ],
                ],
              }),
              f !== "student" &&
                jsx.jsx(Button, {
                  primary: !0,
                  onClick: () => h("instructorEdit", r.id),
                  children: "Изменить профиль и график",
                }),
            ],
          })
        : v === "Ученики"
          ? c.students
              .filter((y) => y.instructor === r.id && !y.archived)
              .map((y) =>
                jsx.jsx(
                  ListRow,
                  {
                    title: y.name,
                    onClick: () => h("student", y.id),
                  },
                  y.id,
                ),
              )
          : jsx.jsx(SlotList, {
              items: sortSlots(m.filter((y) => y.status === "done")).reverse(),
            }),
    ],
  });
}

function EditInstructor() {
  const { s: c, dialog: o, act: h } = useSchoolContext(),
    f = c.instructors.find((r) => r.id === o?.id);
  return jsx.jsx(Sheet, {
    title: f ? "Профиль и рабочий график" : "Добавить инструктора",
    children: jsx.jsxs(SaveForm, {
      onSave: (r) =>
        h((m) => {
          const b = r.getAll("days").map(Number),
            v = {
              id: f?.id ?? "i" + newId(),
              code: formText(r, "code") || f?.code || "",
              category: formText(r, "category"),
              gearbox: formText(r, "gearbox"),
              name: formText(r, "name"),
              car: formText(r, "car"),
              branch: formText(r, "branch"),
              start: formText(r, "start"),
              end: formText(r, "end"),
              days: b,
              active: r.has("active"),
            };
          (requireRule(
            v.name.length > 1 && (!v.code || !m.instructors.some((item) => item.id !== v.id && (item.code || item.id).toLowerCase() === v.code.toLowerCase())) && b.length && v.start < v.end,
            "Проверьте имя, дни и время работы",
          ),
            f
              ? (requireRule(
                  !m.slots.some(
                    (p) =>
                      p.instructor === f.id &&
                      p.day >= m.today &&
                      ["booked", "started"].includes(p.status) &&
                      (!b.includes(new Date(p.day + "T12:00").getDay()) ||
                        p.at < v.start ||
                        minutesOfDay(p.at) + p.minutes > minutesOfDay(v.end)),
                  ),
                  "Сначала перенесите занятия вне нового графика",
                ),
                Object.assign(
                  m.instructors.find((p) => p.id === f.id),
                  v,
                ),
                (m.slots = m.slots.filter(
                  (p) =>
                    p.instructor !== f.id ||
                    p.day < m.today ||
                    p.status !== "free" ||
                    (v.active &&
                      b.includes(new Date(p.day + "T12:00").getDay()) &&
                      p.at >= v.start &&
                      minutesOfDay(p.at) + p.minutes <= minutesOfDay(v.end)),
                )))
              : m.instructors.push(v));
        }, "График сохранён"),
      children: [
        jsx.jsx(Field, {
          label: "Имя и фамилия",
          children: jsx.jsx("input", {
            required: !0,
            name: "name",
            defaultValue: f?.name,
            maxLength: 70,
          }),
        }),
        el("div", { className: "field-pair" },
          el(Field, { label: "Код инструктора" }, el("input", { name: "code", defaultValue: f?.code, maxLength: 40 })),
          el(Field, { label: "Категория" }, el("select", { name: "category", defaultValue: f?.category || "B" }, c.settings.categories.split(",").map((name) => el("option", { key: name.trim() }, name.trim())))),
        ),
        el(Field, { label: "Коробка передач" }, el("select", { name: "gearbox", defaultValue: f?.gearbox || "" },
          el("option", { value: "" }, "Не указана"), el("option", null, "МКПП"), el("option", null, "АКПП"))),
        jsx.jsx(Field, {
          label: "Автомобиль",
          children: jsx.jsx("input", {
            required: !0,
            name: "car",
            defaultValue: f?.car,
          }),
        }),
        jsx.jsx(Field, {
          label: "Филиал",
          children: jsx.jsx("select", {
            name: "branch",
            defaultValue: f?.branch,
            children: c.settings.branches.split(",").map((r) =>
              jsx.jsx(
                "option",
                {
                  children: r.trim(),
                },
                r,
              ),
            ),
          }),
        }),
        jsx.jsxs("div", {
          className: "field-pair",
          children: [
            jsx.jsx(Field, {
              label: "Начало смены",
              children: jsx.jsx("input", {
                required: !0,
                type: "time",
                name: "start",
                defaultValue: f?.start ?? "08:00",
              }),
            }),
            jsx.jsx(Field, {
              label: "Конец смены",
              children: jsx.jsx("input", {
                required: !0,
                type: "time",
                name: "end",
                defaultValue: f?.end ?? "20:00",
              }),
            }),
          ],
        }),
        jsx.jsx("div", {
          className: "checkdays",
          children: [1, 2, 3, 4, 5, 6, 0].map((r) =>
            jsx.jsxs(
              "label",
              {
                children: [
                  jsx.jsx("input", {
                    type: "checkbox",
                    name: "days",
                    value: r,
                    defaultChecked: f ? f.days.includes(r) : r > 0 && r < 6,
                  }),
                  ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"][r],
                ],
              },
              r,
            ),
          ),
        }),
        jsx.jsxs("label", {
          className: "check",
          children: [
            jsx.jsx("input", {
              name: "active",
              type: "checkbox",
              defaultChecked: f?.active ?? !0,
            }),
            "Открыть запись",
          ],
        }),
      ],
    }),
  });
}

function Finance() {
  const { s: c, arg: o, open: h } = useSchoolContext(),
    [f, r] = React.useState(
      ["debts", "overdue"].includes(o) ? "Задолженности" : "Поступления",
    ),
    [m, b] = React.useState(""),
    [v, p] = React.useState("30"),
    [y, N] = React.useState(o === "overdue"),
    [M, S] = React.useState(7),
    Y = c.payments
      .filter(
        (G) =>
          (!m || G.student === m) &&
          (v === "all" || G.day > addDays(c.today, -Number(v))),
      )
      .sort((G, lt) => lt.day.localeCompare(G.day)),
    _ = c.students.filter(
      (G) =>
        (!m || m === G.id) &&
        studentBalance(c, G.id).debt > 0 &&
        (!y || studentBalance(c, G.id).overdue),
    ),
    q = (G) => c.students.find((lt) => lt.id === G).name;
  function w() {
    const G =
        f === "Задолженности"
          ? [
              ["Ученик", "Задолженность", "Срок"],
              ..._.map((it) => [
                it.name,
                studentBalance(c, it.id).debt,
                studentBalance(c, it.id).due,
              ]),
            ]
          : [
              ["Дата", "Ученик", "Сумма", "Назначение", "История исправлений"],
              ...Y.map((it) => [
                it.day,
                q(it.student),
                it.amount,
                it.type,
                it.history
                  .map((ft) => ft.at + " " + ft.amount + " ₽ " + ft.reason)
                  .join(" | "),
              ]),
            ],
      lt = (it) => {
        let ft = String(it);
        return (
          /^[=+@\-\t\r]/.test(ft) && (ft = "'" + ft),
          '"' + ft.replaceAll('"', '""') + '"'
        );
      },
      X = URL.createObjectURL(
        new Blob(
          [
            "\uFEFF" +
              G.map((it) => it.map(lt).join(";")).join(`\r
`),
          ],
          {
            type: "text/csv;charset=utf-8",
          },
        ),
      ),
      I = document.createElement("a");
    ((I.href = X),
      (I.download = "abv-volgodonsk-" + c.today + ".csv"),
      I.click(),
      setTimeout(() => URL.revokeObjectURL(X), 2e3));
  }
  return jsx.jsxs(jsx.Fragment, {
    children: [
      jsx.jsxs(PageHead, {
        title: "Финансы",

        children: [
          jsx.jsx(Button, {
            primary: true,
            onClick: () => h("payment"),
            children: "Принять оплату",
          }),
          jsx.jsx(Button, { onClick: w, children: "Экспорт CSV" }),
        ],
      }),
      jsx.jsxs("div", {
        className: "overview-grid",
        children: [
          jsx.jsx(RevenueChart, {
            days: M,
            setDays: S,
          }),
          jsx.jsx(Panel, {
            title: "Баланс договоров",
            icon: Wallet,
            children: jsx.jsx(Details, {
              items: [
                [
                  "Стоимость обучения",
                  formatMoney(
                    c.students.reduce(
                      (G, lt) => G + studentBalance(c, lt.id).fee,
                      0,
                    ),
                  ),
                ],
                [
                  "Оплачено",
                  formatMoney(c.payments.reduce((G, lt) => G + lt.amount, 0)),
                ],
                [
                  "Задолженность",
                  formatMoney(
                    c.students.reduce(
                      (G, lt) => G + studentBalance(c, lt.id).debt,
                      0,
                    ),
                  ),
                ],
                [
                  "Просрочен срок платежа",
                  c.students.filter((G) => studentBalance(c, G.id).overdue)
                    .length + " чел.",
                ],
              ],
            }),
          }),
        ],
      }),
      jsx.jsxs("div", {
        className: "panel mt",
        children: [
          jsx.jsx(Tabs, {
            values: ["Поступления", "Задолженности"],
            value: f,
            set: r,
          }),
          jsx.jsxs("div", {
            className: "filterbar",
            children: [
              jsx.jsx(Select, {
                label: "Ученик",
                value: m,
                set: b,
                options: [
                  ["", "Все ученики"],
                  ...c.students.map((G) => [G.id, G.name]),
                ],
              }),
              f === "Поступления"
                ? jsx.jsx(Select, {
                    label: "Период операций",
                    value: v,
                    set: p,
                    options: [
                      ["7", "7 дней"],
                      ["30", "30 дней"],
                      ["all", "За всё время"],
                    ],
                  })
                : jsx.jsxs("label", {
                    className: "check",
                    children: [
                      jsx.jsx("input", {
                        type: "checkbox",
                        checked: y,
                        onChange: (G) => N(G.target.checked),
                      }),
                      "Просроченные",
                    ],
                  }),
            ],
          }),
          f === "Поступления"
            ? Y.length
              ? Y.map((G) =>
                  jsx.jsx(
                    ListRow,
                    {
                      icon: Banknote,
                      title: q(G.student),
                      detail:
                        formatDate(G.day) +
                        " · " +
                        G.type +
                        (G.history.length ? " · исправлено" : ""),
                      tail: jsx.jsx("b", {
                        children: formatMoney(G.amount),
                      }),
                      onClick: () => h("correct", G.id),
                    },
                    G.id,
                  ),
                )
              : jsx.jsx(Empty, {})
            : _.length
              ? _.map((G) =>
                  jsx.jsx(
                    ListRow,
                    {
                      icon: Coins,
                      title: G.name,
                      detail:
                        "Срок платежа · " +
                        formatDate(studentBalance(c, G.id).due),
                      tail: jsx.jsx("b", {
                        children: formatMoney(studentBalance(c, G.id).debt),
                      }),
                      onClick: () => h("payment", G.id),
                    },
                    G.id,
                  ),
                )
              : jsx.jsx(Empty, {
                  children: "Задолженностей нет",
                }),
        ],
      }),
    ],
  });
}

function PaymentForm() {
  const { s: c, dialog: o, act: h } = useSchoolContext(),
    [f, r] = React.useState(
      o?.id ??
        c.students.find((p) => studentBalance(c, p.id).debt > 0 && !p.archived)
          ?.id ??
        c.students[0].id,
    ),
    [m, b] = React.useState("Договор"),
    v = studentBalance(c, f);
  return jsx.jsx(Sheet, {
    title: "Принять оплату",
    children: jsx.jsxs(SaveForm, {
      submit: "Зарегистрировать оплату",
      onSave: (p) =>
        h(
          (y) =>
            recordPayment(y, {
              id: newId(),
              student: f,
              day: formText(p, "day"),
              amount: formNumber(p, "amount"),
              type: m,
              hours: m === "Договор" ? 0 : formNumber(p, "hours"),
              history: [],
            }),
          "Оплата зарегистрирована",
        ),
      children: [
        jsx.jsx(Field, {
          label: "Ученик",
          children: jsx.jsx("select", {
            value: f,
            onChange: (p) => r(p.target.value),
            children: c.students
              .filter((p) => !p.archived)
              .map((p) =>
                jsx.jsx(
                  "option",
                  {
                    value: p.id,
                    children: p.name,
                  },
                  p.id,
                ),
              ),
          }),
        }),
        jsx.jsxs("p", {
          className: "inline-info",
          children: [
            "Остаток по договору ",
            jsx.jsx("strong", {
              children: formatMoney(v.debt),
            }),
          ],
        }),
        jsx.jsx(Field, {
          label: "Назначение",
          children: jsx.jsxs("select", {
            value: m,
            onChange: (p) => b(p.target.value),
            children: [
              jsx.jsx("option", {
                children: "Договор",
              }),
              jsx.jsx("option", {
                children: "Доп. занятия",
              }),
            ],
          }),
        }),
        m !== "Договор" &&
          jsx.jsx(Field, {
            label: "Дополнительные часы",
            children: jsx.jsx("input", {
              required: !0,
              type: "number",
              step: ".25",
              min: ".25",
              max: "100",
              name: "hours",
            }),
          }),
        jsx.jsxs("div", {
          className: "field-pair",
          children: [
            jsx.jsx(Field, {
              label: "Сумма, ₽",
              children: jsx.jsx("input", {
                required: !0,
                name: "amount",
                type: "number",
                min: ".01",
                step: ".01",
                max: m === "Договор" ? v.debt : 1e7,
              }),
            }),
            jsx.jsx(Field, {
              label: "Дата оплаты",
              children: jsx.jsx("input", {
                required: !0,
                type: "date",
                name: "day",
                defaultValue: c.today,
                max: c.today,
              }),
            }),
          ],
        }),
        jsx.jsx("small", {
          children: "Демонстрационная запись во внутреннем учёте.",
        }),
      ],
    }),
  });
}

function CorrectPayment() {
  const { s: c, dialog: o, act: h } = useSchoolContext(),
    f = c.payments.find((r) => r.id === o?.id);
  return jsx.jsxs(Sheet, {
    title: "Операция оплаты",
    children: [
      jsx.jsx(Details, {
        items: [
          ["Ученик", c.students.find((r) => r.id === f.student)?.name],
          ["Дата", formatDate(f.day)],
          ["Назначение", f.type],
          ["Сумма", formatMoney(f.amount)],
        ],
      }),
      f.history.map((r, m) =>
        jsx.jsx(
          ListRow,
          {
            title: "Прежняя сумма · " + formatMoney(r.amount),
            detail: r.reason,
          },
          m,
        ),
      ),
      jsx.jsxs(SaveForm, {
        submit: "Сохранить исправление",
        onSave: (r) =>
          h(
            (m) =>
              correctPayment(
                m,
                f.id,
                formNumber(r, "amount"),
                formText(r, "reason"),
              ),
            "Исправление сохранено",
          ),
        children: [
          jsx.jsx(Field, {
            label: "Исправленная сумма, ₽",
            children: jsx.jsx("input", {
              required: !0,
              type: "number",
              min: ".01",
              step: ".01",
              name: "amount",
              defaultValue: f.amount,
            }),
          }),
          jsx.jsx(Field, {
            label: "Причина изменения",
            children: jsx.jsx("input", {
              required: !0,
              name: "reason",
              maxLength: 300,
            }),
          }),
        ],
      }),
    ],
  });
}

function Groups() {
  const { s: c, open: o } = useSchoolContext(),
    [h, f] = React.useState("Действующие"),
    r = c.groups.filter((m) => m.archived === (h === "Архив"));
  return jsx.jsxs(jsx.Fragment, {
    children: [
      jsx.jsx(PageHead, {
        title: "Учебные группы",

        children: jsx.jsx(Button, {
          primary: !0,
          icon: Plus,
          onClick: () => o("groupEdit"),
          children: "Создать группу",
        }),
      }),
      jsx.jsx(Tabs, {
        values: ["Действующие", "Архив"],
        value: h,
        set: f,
      }),
      jsx.jsx("div", {
        className: "group-grid",
        children: r.map((m) => {
          const b = c.students.filter((y) => y.group === m.id && !y.archived),
            v = b.map((y) => studentBalance(c, y.id)),
            p = Math.round(
              (v.reduce((y, N) => y + N.used, 0) /
                Math.max(
                  1,
                  v.reduce((y, N) => y + N.total, 0),
                )) *
                100,
            );
          return jsx.jsxs(
            Panel,
            {
              title: "Группа " + m.name,
              icon: UsersRound,
              children: [
                jsx.jsx(Details, {
                  items: [
                    ["Ученики", b.length],
                    [
                      "Преподаватель",
                      c.instructors.find((y) => y.id === m.teacher)?.name,
                    ],
                    ["Теория", m.schedule],
                    ["Завершение", formatDate(m.end)],
                    ["Практика пройдена", p + "%"],
                  ],
                }),
                jsx.jsx("div", {
                  className: "track thick",
                  children: jsx.jsx("i", {
                    style: {
                      width: p + "%",
                    },
                  }),
                }),
                jsx.jsx(Button, {
                  onClick: () => o("group", m.id),
                  children: "Открыть группу",
                }),
              ],
            },
            m.id,
          );
        }),
      }),
      !r.length &&
        jsx.jsx(Empty, {
          children: "В этом разделе пока нет групп",
        }),
    ],
  });
}

function GroupDetails() {
  const { s: c, dialog: o, open: h, act: f } = useSchoolContext(),
    r = c.groups.find((N) => N.id === o?.id),
    [m, b] = React.useState(c.today),
    [v, p] = React.useState("Состав"),
    y = c.students.filter((N) => N.group === r.id && !N.archived);
  return jsx.jsxs(Sheet, {
    title: "Группа " + r.name,
    children: [
      jsx.jsxs("p", {
        children: [
          formatDate(r.start),
          " – ",
          formatDate(r.end),
          " · ",
          r.schedule,
        ],
      }),
      jsx.jsx(Tabs, {
        values: ["Состав", "Посещаемость", "Объявление"],
        value: v,
        set: p,
      }),
      v === "Состав"
        ? jsx.jsxs(jsx.Fragment, {
            children: [
              jsx.jsxs("div", {
                className: "actions",
                children: [
                  jsx.jsx(Button, {
                    onClick: () => h("groupEdit", r.id),
                    children: "Изменить группу",
                  }),
                  jsx.jsx(Button, {
                    onClick: () => h("archiveGroup", r.id),
                    children: r.archived ? "Восстановить" : "В архив",
                  }),
                ],
              }),
              y.map((N) =>
                jsx.jsx(
                  ListRow,
                  {
                    title: N.name,
                    onClick: () => h("student", N.id),
                  },
                  N.id,
                ),
              ),
              !y.length && jsx.jsx(Empty, {}),
            ],
          })
        : v === "Объявление"
          ? jsx.jsx(SaveForm, {
              submit: "Опубликовать",
              onSave: (N) =>
                f(
                  (M) =>
                    sendMessage(
                      M,
                      "group:" + r.id,
                      "admin",
                      formText(N, "body"),
                    ),
                  "Объявление опубликовано",
                ),
              children: jsx.jsx(Field, {
                label: "Текст для группы",
                children: jsx.jsx("textarea", {
                  required: !0,
                  maxLength: 2e3,
                  name: "body",
                }),
              }),
            })
          : jsx.jsxs(
              SaveForm,
              {
                onSave: (N) =>
                  f((M) => {
                    M.groups.find((S) => S.id === r.id).attendance[m] =
                      N.getAll("present").map(String);
                  }, "Посещаемость сохранена"),
                children: [
                  jsx.jsx(Field, {
                    label: "Дата теории",
                    children: jsx.jsx("input", {
                      type: "date",
                      required: !0,
                      value: m,
                      max: c.today,
                      onChange: (N) => b(N.target.value),
                    }),
                  }),
                  y.map((N) =>
                    jsx.jsxs(
                      "label",
                      {
                        className: "check",
                        children: [
                          jsx.jsx("input", {
                            name: "present",
                            value: N.id,
                            type: "checkbox",
                            defaultChecked: r.attendance[m]?.includes(N.id),
                          }),
                          N.name,
                        ],
                      },
                      N.id,
                    ),
                  ),
                ],
              },
              m,
            ),
    ],
  });
}

function EditGroup() {
  const { s: c, dialog: o, act: h } = useSchoolContext(),
    f = c.groups.find((r) => r.id === o?.id);
  return jsx.jsx(Sheet, {
    title: f ? "Изменить группу" : "Создать группу",
    children: jsx.jsxs(SaveForm, {
      onSave: (r) =>
        h((m) => {
          const b = {
            id: f?.id ?? "g" + newId(),
            name: formText(r, "name"),
            start: formText(r, "start"),
            end: formText(r, "end"),
            teacher: formText(r, "teacher"),
            schedule: formText(r, "schedule"),
            archived: f?.archived ?? !1,
            attendance: f?.attendance ?? {},
          };
          (requireRule(
            b.name && b.schedule && b.start <= b.end,
            "Проверьте название, расписание и даты",
          ),
            requireRule(
              !m.groups.some(
                (v) =>
                  v.id !== b.id &&
                  v.name.toLowerCase() === b.name.toLowerCase(),
              ),
              "Такая группа уже существует",
            ),
            f
              ? Object.assign(
                  m.groups.find((v) => v.id === f.id),
                  b,
                )
              : m.groups.push(b));
          for (const v of r.getAll("add"))
            m.students.find((p) => p.id === v).group = b.id;
        }, "Группа сохранена"),
      children: [
        jsx.jsx(Field, {
          label: "Название группы",
          children: jsx.jsx("input", {
            required: !0,
            name: "name",
            defaultValue: f?.name,
          }),
        }),
        jsx.jsx(Field, {
          label: "Преподаватель",
          children: jsx.jsx("select", {
            name: "teacher",
            defaultValue: f?.teacher,
            children: c.instructors.map((r) =>
              jsx.jsx(
                "option",
                {
                  value: r.id,
                  children: r.name,
                },
                r.id,
              ),
            ),
          }),
        }),
        jsx.jsxs("div", {
          className: "field-pair",
          children: [
            jsx.jsx(Field, {
              label: "Начало обучения",
              children: jsx.jsx("input", {
                required: !0,
                type: "date",
                name: "start",
                defaultValue: f?.start ?? c.today,
              }),
            }),
            jsx.jsx(Field, {
              label: "Завершение",
              children: jsx.jsx("input", {
                required: !0,
                type: "date",
                name: "end",
                defaultValue: f?.end ?? addDays(c.today, 90),
              }),
            }),
          ],
        }),
        jsx.jsx(Field, {
          label: "Расписание теории",
          children: jsx.jsx("input", {
            required: !0,
            name: "schedule",
            defaultValue: f?.schedule,
            placeholder: "Пн, Ср · 18:30",
          }),
        }),
        jsx.jsxs("details", {
          children: [
            jsx.jsx("summary", {
              children: "Перевести учеников в группу",
            }),
            c.students
              .filter((r) => !r.archived && r.group !== f?.id)
              .map((r) =>
                jsx.jsxs(
                  "label",
                  {
                    className: "check",
                    children: [
                      jsx.jsx("input", {
                        type: "checkbox",
                        name: "add",
                        value: r.id,
                      }),
                      r.name,
                    ],
                  },
                  r.id,
                ),
              ),
          ],
        }),
      ],
    }),
  });
}

function listChannels(c, o, h) {
  const f = [],
    r = (v, p, y = "person", N = !1) =>
      f.push({
        id: v,
        name: p,
        type: y,
        pinned: N,
      }),
    m = c.students.find((v) => v.id === h);
  if (o === "student" && m) {
    const v = c.instructors.find((p) => p.id === m.instructor);
    (r("dm:" + h + ":" + v.id, v.name, "person", !0),
      r("dm:" + h + ":admin", "Администратор", "admin"));
    for (const p of c.instructors.filter(
      (y) =>
        y.id !== v.id &&
        c.messages.some((N) => N.channel === "dm:" + h + ":" + y.id),
    ))
      r("dm:" + h + ":" + p.id, p.name);
  }
  const b =
    o === "student"
      ? c.groups.filter((v) => v.id === m?.group)
      : o === "instructor"
        ? c.groups.filter(
            (v) =>
              v.teacher === h ||
              c.students.some((p) => p.instructor === h && p.group === v.id),
          )
        : c.groups;
  for (const v of b.filter((p) => !p.archived))
    (r("group:" + v.id, "Объявления · " + v.name, "announcement"),
      r("talk:" + v.id, "Группа " + v.name, "group"));
  if (
    (r("school", "Канал автошколы", "announcement", !0),
    r("system", "Системные уведомления", "system"),
    o !== "student")
  )
    for (const v of c.students.filter(
      (p) =>
        !p.archived &&
        (o === "admin" ||
          p.instructor === h ||
          c.slots.some((y) => y.instructor === h && y.student === p.id) ||
          c.messages.some((y) => y.channel === "dm:" + p.id + ":" + h)),
    ))
      r("dm:" + v.id + ":" + h, v.name);
  return f.sort((v, p) => Number(p.pinned) - Number(v.pinned));
}

function Chat() {
  const { s: school, me, role, arg, act } = useSchoolContext();
  const channels = listChannels(school, role, me);
  const [selected, setSelected] = React.useState(
    arg ||
      channels.find((channel) => channel.type === "person")?.id ||
      channels[0].id,
  );
  const [query, setQuery] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const [threadOpen, setThreadOpen] = React.useState(!!arg);
  const conversationRef = React.useRef(null);
  const messageListRef = React.useRef(null);
  const channel = channels.find((item) => item.id === selected) ?? channels[0];
  const messages = school.messages.filter(
    (item) => item.channel === channel.id,
  );
  const notices = school.notices.filter((item) => item.to === me);
  const visible = channels.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const canWrite =
    channel.type !== "system" &&
    (channel.type !== "announcement" || role === "admin");
  const unread =
    channel.type === "system"
      ? notices.some((item) => !item.read)
      : messages.some((item) => !item.read.includes(me));

  React.useEffect(() => {
    if (!unread || (!threadOpen && matchMedia("(max-width: 930px)").matches))
      return;
    act(
      (state) => {
        for (const message of state.messages) {
          if (message.channel === channel.id && !message.read.includes(me))
            message.read.push(me);
        }
        if (channel.type === "system") {
          for (const notice of state.notices)
            if (notice.to === me) notice.read = true;
        }
      },
      "",
      false,
    );
  }, [channel.id, channel.type, me, threadOpen, unread]);
  React.useLayoutEffect(() => {
    const list = messageListRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [channel.id, messages.length, notices.length, threadOpen]);
  React.useEffect(() => {
    const viewport = window.visualViewport;
    const layout = conversationRef.current;
    if (!threadOpen || !viewport || !layout) return;
    const adjust = () => {
      if (!matchMedia("(max-width: 930px)").matches || viewport.scale > 1.05) {
        layout.style.removeProperty("--visible-chat-height");
        return;
      }
      const top = layout.getBoundingClientRect().top + window.scrollY;
      const keyboard = window.innerHeight - viewport.height > 100;
      layout.style.setProperty(
        "--visible-chat-height",
        Math.max(175, viewport.height - top - (keyboard ? 10 : 74)) + "px",
      );
      const list = messageListRef.current;
      if (list) list.scrollTop = list.scrollHeight;
    };
    viewport.addEventListener("resize", adjust);
    adjust();
    return () => {
      viewport.removeEventListener("resize", adjust);
      layout.style.removeProperty("--visible-chat-height");
    };
  }, [threadOpen]);

  const channelIcons = {
    announcement: Megaphone,
    admin: ShieldCheck,
    system: Bell,
    group: UsersRound,
  };
  const showAvatar = (item) =>
    item.type === "person"
      ? el(Avatar, { name: item.name, id: item.id })
      : el(
          "span",
          { className: "row-icon" },
          el(channelIcons[item.type] ?? MessageCircle, { size: 18 }),
        );
  const timeLabel = (value) => {
    if (!value) return "";
    const date = new Date(value);
    return date.toDateString() === new Date().toDateString()
      ? date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
      : date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  };
  const authorName = (author) =>
    author === "admin"
      ? "Администратор"
      : (
          school.students.find((item) => item.id === author) ??
          school.instructors.find((item) => item.id === author)
        )?.name;
  const thread =
    channel.type === "system" ? notices.slice().reverse() : messages;

  return el(
    "div",
    { className: "chat-screen" + (threadOpen ? " chat-open" : "") },
    el(PageHead, { title: role === "admin" ? "Сообщения" : "Чат" }),
    el(
      "div",
      {
        className: "chat-layout" + (threadOpen ? " thread-open" : ""),
        ref: conversationRef,
      },
      el(
        "div",
        { className: "dialog-list" },
        el(
          "label",
          { className: "search" },
          el(Search, { size: 19 }),
          el("input", {
            type: "search",
            "aria-label": "Поиск по чатам",
            placeholder: "Поиск по чатам",
            value: query,
            onChange: (event) => setQuery(event.target.value),
          }),
        ),
        el(
          "div",
          { className: "thread-scroll" },
          visible.length
            ? visible.map((item) => {
                const history = school.messages.filter(
                  (message) => message.channel === item.id,
                );
                const latest =
                  item.type === "system" ? notices[0] : history.at(-1);
                const count =
                  item.type === "system"
                    ? notices.filter((notice) => !notice.read).length
                    : history.filter((message) => !message.read.includes(me))
                        .length;
                return el(
                  "button",
                  {
                    type: "button",
                    className:
                      "dialog-row" +
                      (item.id === channel.id ? " selected" : ""),
                    key: item.id,
                    onClick: () => {
                      if (item.id !== channel.id) setDraft("");
                      setSelected(item.id);
                      setThreadOpen(true);
                    },
                  },
                  showAvatar(item),
                  el(
                    "span",
                    { className: "row-main" },
                    el(
                      "strong",
                      null,
                      item.name,
                      item.pinned &&
                        el(Pin, { size: 12, "aria-label": "Закреплён" }),
                    ),
                    el(
                      "small",
                      null,
                      latest?.body ??
                        (item.type === "system"
                          ? "Пока пусто"
                          : "Начать переписку"),
                    ),
                  ),
                  el(
                    "span",
                    { className: "dialog-meta" },
                    latest &&
                      el("time", { dateTime: latest.at }, timeLabel(latest.at)),
                    count > 0 && el("b", { className: "bubble-count" }, count),
                  ),
                );
              })
            : el(Empty, null, "Диалоги не найдены"),
        ),
      ),
      el(
        "section",
        { className: "conversation", "aria-label": channel.name },
        el(
          "div",
          { className: "conversation-head" },
          el(
            "span",
            { className: "mobile-back" },
            el(IconButton, {
              icon: ArrowLeft,
              label: "К списку диалогов",
              onClick: () => setThreadOpen(false),
            }),
          ),
          showAvatar(channel),
          el("h2", null, channel.name),
        ),
        el(
          "div",
          { className: "messages", ref: messageListRef, role: "log" },
          thread.length
            ? thread.map((message) =>
                el(
                  "div",
                  {
                    key: message.id,
                    className: "bubble" + (message.author === me ? " own" : ""),
                  },
                  message.author &&
                    message.author !== me &&
                    el("small", null, authorName(message.author)),
                  message.body,
                  el("time", { dateTime: message.at }, timeLabel(message.at)),
                ),
              )
            : el(Empty, null, "Пока нет сообщений"),
        ),
        canWrite
          ? el(
              "form",
              {
                className: "compose",
                onSubmit: async (event) => {
                  event.preventDefault();
                  if (
                    draft.trim() &&
                    (await act(
                      (state) => sendMessage(state, channel.id, me, draft),
                      "",
                      false,
                    ))
                  )
                    setDraft("");
                },
              },
              el("input", {
                required: true,
                maxLength: 2000,
                "aria-label": "Сообщение",
                placeholder: "Сообщение",
                value: draft,
                onChange: (event) => setDraft(event.target.value),
              }),
              el(
                "button",
                {
                  className: "send-btn",
                  type: "submit",
                  disabled: !draft.trim(),
                  "aria-label": "Отправить",
                },
                el(Send, { size: 19 }),
              ),
            )
          : el("div", { className: "read-only" }, "Канал только для чтения"),
      ),
    ),
  );
}

const theoryTopics = [
    {
      id: "intro",
      name: "Подготовка к поездке",
      text: "До начала движения настройте сиденье и зеркала, пристегнитесь и спокойно обсудите с инструктором маршрут. Порядок подготовки помогает ничего не пропустить.",
    },
    {
      id: "view",
      name: "Обзор и внимание",
      text: "Обзор меняется вместе с положением автомобиля. На тренировке отмечайте вместе с инструктором места, где обзор закрывают припаркованные машины или здания.",
    },
    {
      id: "review",
      name: "Разбор занятия",
      text: "После занятия запишите один уверенный навык и одну задачу на следующую встречу. Попросите инструктора пояснить непонятный эпизод на схеме.",
    },
  ],
  quizzes = [
    {
      title: "Подготовка к занятию",
      questions: [
        {
          q: "Когда удобнее настроить сиденье?",
          a: ["До начала движения", "Во время поворота", "В конце маршрута"],
          correct: 0,
          why: "Настройка до начала движения позволяет сосредоточиться на занятии.",
        },
        {
          q: "Как уточнить непонятную задачу?",
          a: [
            "Угадать манёвр",
            "Задать вопрос инструктору до выполнения",
            "Пропустить инструктаж",
          ],
          correct: 1,
          why: "Обсудите цель и порядок упражнения заранее.",
        },
        {
          q: "Что взять на разбор занятия?",
          a: [
            "Только оценку",
            "Список чужих ошибок",
            "Свой вопрос и пример с маршрута",
          ],
          correct: 2,
          why: "Конкретный пример помогает разобрать ситуацию и спланировать практику.",
        },
      ],
    },
    {
      title: "Наблюдение и обратная связь",
      questions: [
        {
          q: "Что может ограничивать обзор?",
          a: [
            "Открытая площадка",
            "Припаркованный фургон",
            "Разметка на асфальте",
          ],
          correct: 1,
          why: "Крупная машина закрывает часть пространства за собой.",
        },
        {
          q: "Как закрепить обратную связь?",
          a: [
            "Записать задачу на следующее занятие",
            "Сразу забыть замечание",
            "Сравнить себя с группой",
          ],
          correct: 0,
          why: "Записанная задача даёт конкретную цель для следующего занятия.",
        },
        {
          q: "Как разобрать сложный эпизод?",
          a: [
            "Избегать вопросов",
            "Ускорить тренировку",
            "Вместе с инструктором нарисовать схему",
          ],
          correct: 2,
          why: "Схема помогает восстановить положение участников и порядок действий.",
        },
      ],
    },
  ];

function Theory() {
  const { s: school, me, open } = useSchoolContext();
  const studied = school.studied[me] ?? [];
  const results = school.results
    .filter((item) => item.student === me)
    .sort((a, b) => b.at.localeCompare(a.at));
  const next =
    theoryTopics.find((topic) => !studied.includes(topic.id)) ??
    theoryTopics[0];
  const illustrations = [CarFront, Search, NotebookPen];
  return el(
    "div",
    { className: "theory-screen" },
    el("h1", null, "Теория"),
    el(
      "section",
      { className: "lesson-feature theory-course" },
      el(
        "div",
        { className: "theory-course-title" },
        el(
          "div",
          null,
          el("h2", null, "Курс ПДД"),
          el(
            "small",
            null,
            studied.length + " из " + theoryTopics.length + " тем изучено",
          ),
        ),
        el(Route, { size: 46 }),
      ),
      el(Progress, {
        value: (studied.length / theoryTopics.length) * 100,
        label: "Курс ПДД",
      }),
      el(
        Button,
        { primary: true, onClick: () => open("topic", next.id) },
        "Продолжить курс",
      ),
    ),
    el(
      "section",
      null,
      el(SectionTitle, { title: "Темы" }),
      el(
        "div",
        { className: "topics-grid" },
        theoryTopics.map((topic, index) =>
          el(
            "button",
            {
              type: "button",
              className: "topic-tile",
              key: topic.id,
              onClick: () => open("topic", topic.id),
            },
            el(illustrations[index], { size: 29 }),
            el("span", null, topic.name),
            studied.includes(topic.id) &&
              el(CircleCheck, {
                size: 15,
                className: "topic-done",
                "aria-label": "Изучено",
              }),
          ),
        ),
        el(
          "button",
          {
            type: "button",
            className: "topic-tile",
            onClick: () => open("material", "pdd"),
          },
          el(BookOpen, { size: 29 }),
          el("span", null, "Правила движения"),
        ),
      ),
    ),
    el(
      "section",
      null,
      el(SectionTitle, { title: "Тесты и тренировки" }),
      quizzes.map((quiz, index) =>
        el(ListRow, {
          key: quiz.title,
          title: quiz.title,
          detail: "3 вопроса · с объяснениями",
          icon: ClipboardCheck,
          onClick: () => open("quiz", String(index)),
        }),
      ),
      el(ListRow, {
        title: "Тренировки",
        detail: "Учебный режим",
        icon: Route,
        onClick: () => open("quiz", "1", "practice"),
      }),
      el(ListRow, {
        title: "Материалы автошколы",
        icon: NotebookPen,
        onClick: () => open("material", "school"),
      }),
    ),
    el(
      "section",
      null,
      el(SectionTitle, { title: "Результаты" }),
      results.length
        ? results.map((item) =>
            el(ListRow, {
              key: item.id,
              title: quizzes[item.quiz].title,
              detail: formatDate(item.at),
              tail: el("b", null, item.score + " / " + item.total),
            }),
          )
        : el(Empty, null, "Первый результат появится после теста"),
    ),
  );
}

function TheoryDialog() {
  const { s: c, dialog: o, me: h, act: f, close: r } = useSchoolContext(),
    [m, b] = React.useState(0),
    [v, p] = React.useState(null),
    [y, N] = React.useState(!1),
    [M, S] = React.useState(0),
    [Y, _] = React.useState(!1),
    q = o?.arg === "practice";
  if (o?.kind === "topic") {
    const X = theoryTopics.find((I) => I.id === o.id);
    return jsx.jsxs(Sheet, {
      title: X.name,
      children: [
        jsx.jsx("article", {
          children: X.text,
        }),
        jsx.jsx(Button, {
          primary: !0,
          onClick: () =>
            f((I) => {
              const it = (I.studied[h] ??= []);
              it.includes(X.id) || it.push(X.id);
            }, "Прогресс сохранён"),
          children: c.studied[h]?.includes(X.id)
            ? "Завершить повторение"
            : "Отметить изученной",
        }),
      ],
    });
  }
  if (o?.kind === "material") {
    const X = o.id === "pdd";
    return jsx.jsxs(Sheet, {
      title: X ? "Правила дорожного движения" : "Материалы автошколы",
      children: [
        jsx.jsx("article", {
          children: X
            ? jsx.jsxs(jsx.Fragment, {
                children: [
                  jsx.jsx("h3", {
                    children: "Как работать с правилами",
                  }),
                  jsx.jsx("p", {
                    children:
                      "Разбирайте с преподавателем дорожные знаки, разметку и очерёдность проезда. Для каждого примера зарисуйте дорогу и положение участников.",
                  }),
                  jsx.jsx("h3", {
                    children: "Задание к следующей встрече",
                  }),
                  jsx.jsx("p", {
                    children:
                      "Выберите на учебном маршруте перекрёсток. Отметьте, какие знаки видны с каждой стороны, и подготовьте два вопроса преподавателю.",
                  }),
                ],
              })
            : jsx.jsxs(jsx.Fragment, {
                children: [
                  jsx.jsx("h3", {
                    children: "Памятка перед практикой",
                  }),
                  jsx.jsx("p", {
                    children:
                      "Проверьте время, филиал и имя инструктора в карточке занятия. Если планы изменились, перенесите запись через расписание.",
                  }),
                  jsx.jsx("h3", {
                    children: "Дневник практики",
                  }),
                  jsx.jsx("p", {
                    children:
                      "После занятия запишите изученный маршрут, один освоенный навык и упражнение, которое хотите повторить.",
                  }),
                ],
              }),
        }),
        jsx.jsx(Button, {
          onClick: r,
          children: "Прочитано",
        }),
      ],
    });
  }
  const w = Number(o?.id),
    G = quizzes[w],
    lt = G.questions[m];
  return jsx.jsx(Sheet, {
    title: G.title,
    children: Y
      ? jsx.jsxs(jsx.Fragment, {
          children: [
            jsx.jsxs("div", {
              className: "result-score",
              children: [M, " / ", G.questions.length],
            }),
            jsx.jsx("p", {
              children: q
                ? "Тренировка завершена"
                : "Результат сохранён в истории тестирований",
            }),
            jsx.jsx(Button, {
              primary: !0,
              onClick: r,
              children: "Готово",
            }),
          ],
        })
      : jsx.jsxs(jsx.Fragment, {
          children: [
            jsx.jsxs("p", {
              className: "caption",
              children: [
                q ? "Тренировка" : "Демонстрационный тест",
                " · Вопрос",
                " ",
                m + 1,
                " из ",
                G.questions.length,
              ],
            }),
            jsx.jsx("h3", {
              children: lt.q,
            }),
            jsx.jsx("div", {
              className: "answers",
              children: lt.a.map((X, I) =>
                jsx.jsx(
                  "button",
                  {
                    disabled: y,
                    className:
                      (v === I ? "picked " : "") +
                      (y && I === lt.correct ? "correct" : ""),
                    onClick: () => p(I),
                    children: X,
                  },
                  X,
                ),
              ),
            }),
            y
              ? jsx.jsxs(jsx.Fragment, {
                  children: [
                    jsx.jsxs("p", {
                      className: "feedback",
                      children: [
                        jsx.jsx("b", {
                          children:
                            v === lt.correct
                              ? "Верно. "
                              : "Правильный ответ: " + lt.a[lt.correct] + ". ",
                        }),
                        lt.why,
                      ],
                    }),
                    jsx.jsx(Button, {
                      primary: !0,
                      onClick: async () => {
                        m === G.questions.length - 1
                          ? (q ||
                              (await f(
                                (I) => {
                                  I.results.unshift({
                                    id: newId(),
                                    student: h,
                                    quiz: w,
                                    score: M,
                                    total: G.questions.length,
                                    at: timestamp(),
                                  });
                                },
                                "",
                                !1,
                              ))) &&
                            _(!0)
                          : (b(m + 1), p(null), N(!1));
                      },
                      children:
                        m === G.questions.length - 1
                          ? "Показать результат"
                          : "Далее",
                    }),
                  ],
                })
              : jsx.jsx(Button, {
                  primary: !0,
                  disabled: v === null,
                  onClick: () => {
                    (N(!0), v === lt.correct && S(M + 1));
                  },
                  children: "Проверить ответ",
                }),
          ],
        }),
  });
}

function Settings() {
  const {
      s: c,
      open: o,
      act: h,
      toggleTheme: f,
      theme: r,
      say: m,
    } = useSchoolContext(),
    [b, v] = React.useState("Автошкола"),
    [p, y] = React.useState(c.settings.logo),
    N = c.settings;
  return jsx.jsxs(jsx.Fragment, {
    children: [
      jsx.jsx(PageHead, {
        title: "Настройки",
      }),
      jsx.jsx(Tabs, {
        values: ["Автошкола", "Запись", "Уведомления", "Интерфейс"],
        value: b,
        set: v,
      }),
      jsx.jsx(
        "div",
        {
          className: "settings-panel panel",
          children:
            b === "Интерфейс"
              ? jsx.jsxs(jsx.Fragment, {
                  children: [
                    jsx.jsx(ListRow, {
                      title: "Тема оформления",
                      detail: r === "dark" ? "Тёмная" : "Светлая",
                      icon: Palette,
                      onClick: f,
                    }),
                    jsx.jsx(ListRow, {
                      title: "Сбросить демоданные",
                      detail: "Восстановить начальные записи во всех ролях",
                      icon: RotateCcw,
                      onClick: () => o("reset"),
                    }),
                  ],
                })
              : jsx.jsx(SaveForm, {
                  onSave: (M) =>
                    h(
                      (S) => {
                        const Y = S.settings;
                        b === "Автошкола"
                          ? (requireRule(
                              formText(M, "name") &&
                                formText(M, "contact") &&
                                formText(M, "branches")
                                  .split(",")
                                  .every((_) => _.trim()) &&
                                formText(M, "categories")
                                  .split(",")
                                  .every((_) => _.trim()),
                              "Заполните данные автошколы",
                            ),
                            Object.assign(Y, {
                              name: formText(M, "name"),
                              contact: formText(M, "contact"),
                              branches: formText(M, "branches"),
                              categories: formText(M, "categories"),
                              color: formText(M, "color"),
                              logo: p,
                            }))
                          : b === "Запись"
                            ? ((Y.duration = formNumber(M, "duration")),
                              (Y.cancelHours = formNumber(M, "cancel")))
                            : ((Y.r24 = M.has("r24")),
                              (Y.r2 = M.has("r2")),
                              (Y.payDays = formNumber(M, "payDays")));
                      },
                      "Настройки сохранены",
                      !1,
                    ),
                  children:
                    b === "Автошкола"
                      ? jsx.jsxs(jsx.Fragment, {
                          children: [
                            jsx.jsx(Field, {
                              label: "Название автошколы",
                              children: jsx.jsx("input", {
                                required: !0,
                                name: "name",
                                maxLength: 45,
                                defaultValue: N.name,
                              }),
                            }),
                            jsx.jsx(Field, {
                              label: "Контакты",
                              children: jsx.jsx("input", {
                                required: !0,
                                name: "contact",
                                defaultValue: N.contact,
                              }),
                            }),
                            jsx.jsx(Field, {
                              label: "Логотип · PNG или JPEG до 400 КБ",
                              children: jsx.jsx("input", {
                                type: "file",
                                accept: "image/png,image/jpeg",
                                onChange: async (M) => {
                                  const S = M.target.files?.[0];
                                  if (!S) return;
                                  if (
                                    S.size > 409600 ||
                                    !["image/png", "image/jpeg"].includes(
                                      S.type,
                                    )
                                  ) {
                                    m("Выберите PNG или JPEG до 400 КБ");
                                    return;
                                  }
                                  const Y = new FileReader();
                                  ((Y.onload = () => y(String(Y.result))),
                                    Y.readAsDataURL(S));
                                },
                              }),
                            }),
                            p &&
                              jsx.jsxs("div", {
                                className: "actions",
                                children: [
                                  jsx.jsx("img", {
                                    width: "42",
                                    height: "42",
                                    src: p,
                                    alt: "Выбранный логотип",
                                  }),
                                  jsx.jsx(Button, {
                                    onClick: () => y(""),
                                    children: "Убрать логотип",
                                  }),
                                ],
                              }),
                            jsx.jsx(Field, {
                              label: "Основной цвет",
                              children: jsx.jsx("input", {
                                type: "color",
                                name: "color",
                                defaultValue: N.color,
                              }),
                            }),
                            jsx.jsx(Field, {
                              label: "Категории через запятую",
                              children: jsx.jsx("input", {
                                required: !0,
                                name: "categories",
                                defaultValue: N.categories,
                              }),
                            }),
                            jsx.jsx(Field, {
                              label: "Филиалы через запятую",
                              children: jsx.jsx("input", {
                                required: !0,
                                name: "branches",
                                defaultValue: N.branches,
                              }),
                            }),
                          ],
                        })
                      : b === "Запись"
                        ? jsx.jsxs(jsx.Fragment, {
                            children: [
                              jsx.jsx(Field, {
                                label: "Длительность занятия по умолчанию, мин",
                                children: jsx.jsx("input", {
                                  required: !0,
                                  name: "duration",
                                  type: "number",
                                  min: "15",
                                  max: "480",
                                  defaultValue: N.duration,
                                }),
                              }),
                              jsx.jsx(Field, {
                                label: "Крайний срок отмены до занятия, ч",
                                children: jsx.jsx("input", {
                                  required: !0,
                                  name: "cancel",
                                  type: "number",
                                  min: "0",
                                  max: "168",
                                  defaultValue: N.cancelHours,
                                }),
                              }),
                            ],
                          })
                        : jsx.jsxs(jsx.Fragment, {
                            children: [
                              jsx.jsxs("label", {
                                className: "check",
                                children: [
                                  jsx.jsx("input", {
                                    type: "checkbox",
                                    name: "r24",
                                    defaultChecked: N.r24,
                                  }),
                                  "За 24 часа до занятия",
                                ],
                              }),
                              jsx.jsxs("label", {
                                className: "check",
                                children: [
                                  jsx.jsx("input", {
                                    type: "checkbox",
                                    name: "r2",
                                    defaultChecked: N.r2,
                                  }),
                                  "За 2 часа до занятия",
                                ],
                              }),
                              jsx.jsx(Field, {
                                label: "За сколько дней напоминать об оплате",
                                children: jsx.jsx("input", {
                                  name: "payDays",
                                  type: "number",
                                  required: !0,
                                  min: "1",
                                  max: "30",
                                  defaultValue: N.payDays,
                                }),
                              }),
                            ],
                          }),
                }),
        },
        b,
      ),
    ],
  });
}

function ProfileOverview({
  school,
  student,
  instructor,
  group,
  me,
  go,
  open,
  act,
  theme,
  toggleTheme,
}) {
  return el(
    "div",
    { className: "profile-overview" },
    el(
      "section",
      null,
      el(SectionTitle, { title: student ? "Обучение" : "Рабочий график" }),
      student
        ? el(
            React.Fragment,
            null,
            el(ListRow, {
              title: "Мой инструктор",
              detail: instructor
                ? instructor.name + " · " + instructor.car
                : "Не назначен",
              icon: CarFront,
              onClick: instructor
                ? () => go("chat", "dm:" + me + ":" + instructor.id)
                : undefined,
            }),
            el(ListRow, {
              title: "Учебная группа",
              detail: group
                ? group.name + " · " + group.schedule
                : "Не назначена",
              icon: UsersRound,
              onClick: group ? () => go("chat", "talk:" + group.id) : undefined,
            }),
          )
        : el(ListRow, {
            title: "График и доступность",
            detail: instructor.start + " – " + instructor.end,
            icon: Clock3,
            onClick: () => open("instructorEdit", me),
          }),
    ),
    el(
      "section",
      null,
      el(SectionTitle, { title: "Настройки" }),
      el(ListRow, {
        title: school.settings.name,
        detail: [school.settings.contact, school.settings.branches]
          .filter(Boolean)
          .join(" · "),
        icon: Building2,
      }),
      el(ListRow, {
        title: "Напоминания",
        detail: school.prefs[me] !== false ? "Включены" : "Отключены",
        icon: Bell,
        onClick: () =>
          act(
            (state) => {
              state.prefs[me] = state.prefs[me] === false;
            },
            "Настройка сохранена",
            false,
          ),
      }),
      el(ListRow, {
        title: "Тема оформления",
        detail: theme === "dark" ? "Тёмная" : "Светлая",
        icon: theme === "dark" ? Sun : Moon,
        onClick: toggleTheme,
      }),
      el(ListRow, {
        title: "Сменить кабинет",
        detail: "Настройки демонстрации",
        icon: Settings2,
        onClick: () => open("demo"),
      }),
    ),
  );
}

function Profile() {
  const {
      s: c,
      go,
      me: o,
      arg: h,
      open: f,
      act: r,
      toggleTheme: m,
      theme: b,
    } = useSchoolContext(),
    v = c.students.find((q) => q.id === o),
    p = c.instructors.find((q) => q.id === o),
    y = v ?? p,
    [N, M] = React.useState(
      h === "hours" ? "Вождение" : h === "payments" ? "Оплаты" : "Профиль",
    ),
    S = v ? studentBalance(c, v.id) : null,
    Y = c.groups.find((q) => q.id === v?.group),
    _ = c.instructors.find((q) => q.id === v?.instructor);
  return jsx.jsxs(jsx.Fragment, {
    children: [
      jsx.jsx(PageHead, {
        title: "Мой профиль",
      }),
      jsx.jsxs("div", {
        className: "profile-id person-heading",
        children: [
          jsx.jsx(Avatar, {
            large: !0,
            name: y.name,
            id: o,
          }),
          jsx.jsxs("div", {
            children: [
              jsx.jsx("h2", {
                children: y.name,
              }),
              jsx.jsx("p", {
                children: v
                  ? "Ученик · Категория " + v.category
                  : "Инструктор · " + p?.car,
              }),
            ],
          }),
        ],
      }),
      v &&
        el(
          "div",
          { className: "profile-actions" },
          ...(N !== "Профиль" ? ["Профиль"] : [])
            .concat(["Оплаты", "Вождение", "Документы"])
            .map((label) =>
              el(
                "button",
                {
                  type: "button",
                  className: "button",
                  key: label,
                  "aria-pressed": N === label,
                  onClick: () => M(label),
                },
                label,
              ),
            ),
        ),
      jsx.jsx("div", {
        className: "profile-body panel",
        children:
          N === "Профиль"
            ? el(ProfileOverview, {
                school: c,
                student: v,
                instructor: v ? _ : p,
                group: Y,
                me: o,
                go,
                open: f,
                act: r,
                theme: b,
                toggleTheme: m,
              })
            : N === "Оплаты" && v && S
              ? jsx.jsxs(jsx.Fragment, {
                  children: [
                    jsx.jsx(Details, {
                      items: [
                        ["Стоимость обучения", formatMoney(S.fee)],
                        ["Оплачено", formatMoney(S.paid)],
                        ["Задолженность", formatMoney(S.debt)],
                        [
                          "Ближайший платёж",
                          S.debt
                            ? formatDate(S.due) +
                              " · " +
                              formatMoney(S.nextAmount)
                            : "Договор оплачен",
                        ],
                      ],
                    }),
                    jsx.jsxs("details", {
                      children: [
                        jsx.jsx("summary", {
                          children: "График рассрочки",
                        }),
                        Array.from(
                          {
                            length: Math.min(
                              120,
                              S.debt
                                ? 1 +
                                    Math.ceil(
                                      (S.debt - S.nextAmount) / v.installment,
                                    )
                                : 0,
                            ),
                          },
                          (q, w) =>
                            jsx.jsx(
                              ListRow,
                              {
                                title: formatDate(addDays(S.due, w * 30)),
                                tail: jsx.jsx("b", {
                                  children: formatMoney(
                                    w
                                      ? Math.min(
                                          v.installment,
                                          S.debt -
                                            S.nextAmount -
                                            v.installment * (w - 1),
                                        )
                                      : S.nextAmount,
                                  ),
                                }),
                              },
                              w,
                            ),
                        ),
                        !S.debt &&
                          jsx.jsx("p", {
                            children: "Платежи завершены",
                          }),
                      ],
                    }),
                    jsx.jsx("h3", {
                      children: "История платежей",
                    }),
                    c.payments
                      .filter((q) => q.student === o)
                      .sort((q, w) => w.day.localeCompare(q.day))
                      .map((q) =>
                        jsx.jsx(
                          ListRow,
                          {
                            title: formatMoney(q.amount),
                            detail:
                              formatDate(q.day) +
                              " · " +
                              q.type +
                              (q.hours ? " · " + q.hours + " ч" : ""),
                          },
                          q.id,
                        ),
                      ),
                  ],
                })
              : N === "Вождение" && S
                ? jsx.jsxs(jsx.Fragment, {
                    children: [
                      jsx.jsx(Details, {
                        items: [
                          ["Всего часов", S.total],
                          ["Пройдено", S.used],
                          ["Осталось", S.left],
                          ["Дополнительные часы", S.extra],
                          [
                            "Пропущено занятий",
                            c.slots.filter(
                              (q) => q.student === o && q.status === "missed",
                            ).length,
                          ],
                        ],
                      }),
                      jsx.jsx("h3", {
                        children: "История занятий",
                      }),
                      jsx.jsx(SlotList, {
                        items: sortSlots(
                          c.slots.filter(
                            (q) =>
                              q.student === o &&
                              ["done", "missed"].includes(q.status),
                          ),
                        ).reverse(),
                      }),
                    ],
                  })
                : jsx.jsx(ListRow, {
                    title: "Учебный договор",
                    detail: "Демонстрационная выписка",
                    icon: FileText,
                    onClick: () => f("document"),
                  }),
      }),
    ],
  });
}

const routeIcons = {
  home: LayoutDashboard, more: Menu, schedule: CalendarDays, students: GraduationCap,
  instructors: CarFront, groups: UsersRound, finance: Wallet, chat: MessagesSquare,
  settings: Settings2, theory: BookOpen, profile: CircleUserRound, payments: Wallet,
  hours: Clock3, excel: FileText, book: CalendarClock, "student-card": UserRound, journal: NotebookPen,
};

const routeNames = {
  home: "Главная", more: "Ещё", schedule: "Календарь", students: "Ученики",
  instructors: "Инструкторы", groups: "Учебные группы", finance: "Финансы", chat: "Сообщения",
  settings: "Настройки", theory: "Теория", profile: "Профиль", payments: "Оплаты",
  hours: "Рабочее время", excel: "Импорт и экспорт", book: "Запись на вождение",
  "student-card": "Карточка ученика", journal: "Журнал теории",
};

const roleMenus = {
  admin: ["home", "schedule", "students", "instructors", "finance", "groups", "excel"],
  student: ["home", "schedule", "payments"],
  instructor: ["home", "hours"],
};
const roleRoutes = {
  admin: [...roleMenus.admin, "hours", "student-card", "journal", "more", "chat", "settings"],
  student: [...roleMenus.student, "book", "theory", "chat", "profile"],
  instructor: [...roleMenus.instructor, "schedule", "students", "chat", "profile"],
};

function ActiveDialog() {
  const {
      s: c,
      dialog: o,
      me: h,
      role: f,
      act: r,
      open: m,
      close: b,
      say: v,
      switchRole: p,
      go,
    } = useSchoolContext(),
    [y, N] = React.useState(!1),
    M = o?.kind;
  if (!M) return null;
  if (M.startsWith("abv")) return el(WorkspaceDialog, { Sheet });
  if (M === "newSlot") return f === "admin" && jsx.jsx(CreateSlot, {});
  if (M === "slot" && f === "instructor") return el(WorkspaceDialog, { Sheet });
  if (["slot", "move", "finish"].includes(M)) return f !== "instructor" && jsx.jsx(LessonDialog, {});
  if (["assign", "cancel", "missed", "removeSlot"].includes(M))
    return (f === "admin" || (f === "student" && M === "cancel")) && jsx.jsx(ConfirmScheduleAction, {});
  if (M === "student") return jsx.jsx(StudentDetails, {});
  if (M === "studentEdit") return jsx.jsx(EditStudent, {});
  if (M === "instructor") return jsx.jsx(InstructorDetails, {});
  if (M === "instructorEdit") return jsx.jsx(EditInstructor, {});
  if (M === "payment") return jsx.jsx(PaymentForm, {});
  if (M === "correct") return jsx.jsx(CorrectPayment, {});
  if (M === "group") return jsx.jsx(GroupDetails, {});
  if (M === "groupEdit") return jsx.jsx(EditGroup, {});
  if (["topic", "quiz", "material"].includes(M))
    return jsx.jsx(TheoryDialog, {});
  if (M === "cancellations")
    return jsx.jsx(Sheet, {
      title: "Отменённые занятия",
      children: c.cancellations.map((S) =>
        jsx.jsx(
          ListRow,
          {
            title: c.students.find((Y) => Y.id === S.student)?.name ?? "",
            detail:
              formatDate(S.day) +
              " · " +
              S.at +
              " · " +
              c.instructors.find((Y) => Y.id === S.instructor)?.name,
          },
          S.id,
        ),
      ),
    });
  if (M === "document") {
    const S = c.students.find((Y) => Y.id === h);
    return jsx.jsx(Sheet, {
      title: "Выписка из учебного договора",
      children: jsx.jsx(Details, {
        items: [
          ["Автошкола", c.settings.name],
          ["Ученик", S.name],
          ["Категория", S.category],
          ["Часы практики", S.hours],
          ["Стоимость", formatMoney(S.fee)],
          ["Дата зачисления", formatDate(S.joined)],
        ],
      }),
    });
  }
  if (M === "notices") {
    const S = c.notices.filter((Y) => Y.to === h);
    return jsx.jsxs(Sheet, {
      title: "Уведомления",
      children: [
        S.some((Y) => !Y.read) &&
          jsx.jsx(Button, {
            onClick: () =>
              r(
                (Y) => {
                  Y.notices
                    .filter((_) => _.to === h)
                    .forEach((_) => (_.read = !0));
                },
                "Уведомления прочитаны",
                !1,
              ),
            children: "Прочитать все",
          }),
        S.map((Y) =>
          jsx.jsx(
            ListRow,
            {
              icon: Bell,
              title: Y.body,
              detail:
                new Date(Y.at).toLocaleDateString("ru-RU") +
                (Y.read ? "" : " · Новое"),
            },
            Y.id,
          ),
        ),
        !S.length && jsx.jsx(Empty, {}),
      ],
    });
  }
  if (M === "archiveStudent" || M === "archiveGroup") {
    const S = M === "archiveStudent",
      Y = (S ? c.students : c.groups).find((_) => _.id === o?.id);
    return jsx.jsxs(Sheet, {
      title: Y.archived ? "Восстановить запись" : "Перенести в архив",
      children: [
        jsx.jsxs("p", {
          children: [
            Y.name,
            ".",
            " ",
            S
              ? "Предстоящие записи при архивации освободятся."
              : "Состав и история группы сохранятся.",
          ],
        }),
        jsx.jsx(Button, {
          primary: !0,
          onClick: () =>
            r((_) => {
              const q = (S ? _.students : _.groups).find((w) => w.id === Y.id);
              if (S && !q.archived) {
                requireRule(
                  !_.slots.some(
                    (w) => w.student === Y.id && w.status === "started",
                  ),
                  "Сначала завершите начатое занятие",
                );
                for (const w of _.slots.filter(
                  (G) => G.student === Y.id && G.status === "booked",
                ))
                  cancelSlot(_, w.id, "admin");
              }
              q.archived = !q.archived;
            }, "Состояние обновлено"),
          children: "Подтвердить",
        }),
      ],
    });
  }
  return M === "reset"
    ? jsx.jsxs(Sheet, {
        title: "Сбросить демоданные?",
        children: [
          jsx.jsx("p", {
            children:
              "Ваши изменения в этом браузере будут удалены. Расписание, платежи и переписки вернутся к демонстрационным примерам.",
          }),
          jsx.jsxs("div", {
            className: "actions",
            children: [
              jsx.jsx(Button, {
                onClick: b,
                children: "Сохранить данные",
              }),
              jsx.jsx(Button, {
                primary: !0,
                disabled: y,
                onClick: async () => {
                  N(!0);
                  try {
                    (await saveSchool(() => {}, !0),
                      p("admin"),
                      v("Демонстрационные данные восстановлены"));
                  } catch {
                    v("Не удалось сбросить данные");
                  } finally {
                    N(!1);
                  }
                },
                children: "Сбросить данные",
              }),
            ],
          }),
        ],
      })
    : jsx.jsxs(Sheet, {
        title: "Демонстрационный режим",
        children: [
          jsx.jsx("p", {
            children:
              "Выберите кабинет. Изменения сохраняются в этом браузере и видны во всех ролях.",
          }),
          jsx.jsxs("p", {
            children: [
              "Учебное время: ",
              formatDate(c.today),
              " ·",
              " ",
              demoNow(c).toLocaleTimeString("ru-RU", {
                hour: "2-digit",
                minute: "2-digit",
              }),
            ],
          }),
          ["admin", "instructor", "student"].map((S) =>
            jsx.jsx(
              ListRow,
              {
                title: roleLabels[S],
                icon:
                  S === "admin"
                    ? ShieldCheck
                    : S === "student"
                      ? GraduationCap
                      : CarFront,
                tail:
                  f === S
                    ? jsx.jsx(Check, {
                        size: 16,
                      })
                    : null,
                onClick: () => p(S),
              },
              S,
            ),
          ),
          f !== "admin" &&
            jsx.jsx(Field, {
              label: "Демонстрационный профиль",
              children: jsx.jsx("select", {
                value: h,
                onChange: (S) => p(f, S.target.value),
                children: (f === "student"
                  ? c.students.filter((S) => !S.archived)
                  : c.instructors
                ).map((S) =>
                  jsx.jsx(
                    "option",
                    {
                      value: S.id,
                      children: S.name,
                    },
                    S.id,
                  ),
                ),
              }),
            }),
          ...({ admin: ["chat", "settings"], student: ["theory", "chat", "profile"], instructor: ["students", "chat", "profile"] }[f].map((route) =>
            el(ListRow, { key: route, title: routeNames[route], icon: routeIcons[route], onClick: () => go(route) })
          )),
          jsx.jsx(ListRow, {
            title: "Сбросить демоданные",
            icon: RotateCcw,
            onClick: () => m("reset"),
          }),
        ],
      });
}

const mobileRoutes = ["home", "schedule", "students", "finance", "more"];
const moreRoutes = ["instructors", "groups", "excel", "chat", "settings"];
const pageComponents = {
  chat: Chat, settings: Settings, theory: Theory, profile: Profile, more: More,
  hours: InstructorHours, book: StudentBooking, payments: StudentPayments, excel: ExcelWorkspace,
  "student-card": AdminStudentCard, journal: TheoryJournal,
};

function mainPage(role, route) {
  if (route === "home") return { admin: Workday, instructor: InstructorCalendar, student: StudentHome }[role];
  if (route === "schedule") return { admin: AdminCalendar, instructor: InstructorCalendar, student: StudentLessons }[role];
  if (route === "students") return role === "admin" ? AdminStudents : People;
  if (route === "instructors") return AdminInstructors;
  if (route === "groups") return AdminGroups;
  if (route === "finance") return AdminFinance;
  return pageComponents[route];
}

function More() {
  const { go, toggleTheme, theme } = useSchoolContext();
  return el(
    React.Fragment,
    null,
    el(PageHead, { title: "Ещё" }),
    el(
      "div",
      { className: "more-list" },
      moreRoutes.map((route) =>
        el(ListRow, {
          key: route,
          title: routeNames[route],
          icon: routeIcons[route],
          onClick: () => go(route),
        }),
      ),
      el(ListRow, {
        title: "Тема оформления",
        detail: theme === "dark" ? "Тёмная" : "Светлая",
        icon: theme === "dark" ? Sun : Moon,
        onClick: toggleTheme,
      }),
    ),
  );
}

function locationRoute(role) {
  const [route, encoded = ""] = location.hash.slice(1).split("/");
  if (!roleRoutes[role].includes(route)) return ["home", ""];
  try { return [route, decodeURIComponent(encoded)]; }
  catch { return [route, ""]; }
}

function App() {
  const { data: school, error } = useSchool();
  const [role, setRole] = React.useState(() => {
    const savedRole = localStorage.getItem("pd-role");
    return savedRole === "student" || savedRole === "instructor"
      ? savedRole
      : "admin";
  });
  const [personId, setPersonId] = React.useState(
    () => localStorage.getItem("pd-id") ?? "",
  );
  const [page, setPage] = React.useState(() => locationRoute(role)[0]);
  const [arg, setArg] = React.useState(() => locationRoute(role)[1]);
  const [dialog, setDialog] = React.useState(null);
  const [theme, setTheme] = React.useState(() =>
    localStorage.getItem("abv3-theme") === "dark" ? "dark" : "light",
  );
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef(null);

  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("abv3-theme", theme);
    document
      .querySelector("meta[name=theme-color]")
      ?.setAttribute("content", theme === "dark" ? "#191823" : "#F8F8FB");
  }, [theme]);
  React.useEffect(() => {
    if (!school) return;
    document.title = school.settings.name + " · " + (role === "instructor" && page === "home" ? "Расписание" : routeNames[page]);
  }, [school?.settings, page, role]);
  React.useEffect(() => {
    const fromLocation = () => {
      const [route, routeArg] = locationRoute(role);
      setPage(route);
      setArg(routeArg);
      setDialog(null);
    };
    window.addEventListener("hashchange", fromLocation);
    return () => window.removeEventListener("hashchange", fromLocation);
  }, [role]);
  React.useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const close = () => setDialog(null);
  const go = (route, nextArg = "") => {
    setPage(route);
    setArg(nextArg);
    const hash = "#" + route + (nextArg ? "/" + encodeURIComponent(nextArg) : "");
    if (location.hash !== hash) history.pushState(null, "", hash);
    close();
    window.scrollTo(0, 0);
  };
  const open = (kind, id, dialogArg) => setDialog({ kind, id, arg: dialogArg });
  const say = (message) => {
    setNotice(message);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 4300);
    window.dispatchEvent(new CustomEvent("pd-feedback", { detail: message }));
  };
  const act = async (change, message = "", dismiss = true) => {
    try {
      await saveSchool(change);
      if (dismiss) close();
      if (message) say(message);
      return true;
    } catch (problem) {
      say(
        problem instanceof Error
          ? problem.message
          : "Не удалось сохранить данные",
      );
      return false;
    }
  };
  const toggleTheme = () =>
    setTheme((value) => (value === "dark" ? "light" : "dark"));

  if (!school)
    return el(
      "main",
      { className: "loading" },
      error || "Открываем автошколу…",
    );

  const students = school.students.filter((person) => !person.archived);
  const people = role === "student" ? students : school.instructors;
  const person = people.find((item) => item.id === personId) ?? people[0];
  const me = role === "admin" ? "admin" : (person?.id ?? "");
  const switchRole = (next, id) => {
    const nextId =
      next === "admin"
        ? "admin"
        : (id ??
          (next === "student" ? students.find((item) => item.id === demoStudentId)?.id || students[0]?.id
            : school.instructors.find((item) => item.id === demoInstructorId)?.id || school.instructors[0]?.id) ?? "");
    setRole(next);
    setPersonId(nextId);
    localStorage.setItem("pd-role", next);
    localStorage.setItem("pd-id", nextId);
    go("home");
  };
  const label = (route) => {
    if (role === "instructor" && route === "home") return "Расписание";
    if (role === "student" && route === "schedule") return "Занятия";
    if (route === "chat" && role !== "admin") return "Чат";
    return routeNames[route];
  };
  const unreadNotices = school.notices.some(
    (item) => item.to === me && !item.read,
  );
  const channels = new Set(
    listChannels(school, role, me).map((channel) => channel.id),
  );
  const unreadChats = school.messages.filter(
    (item) => channels.has(item.channel) && !item.read.includes(me),
  ).length;
  const nav = (route) => {
    const active =
      page === route || (route === "more" && moreRoutes.includes(page)) ||
      (route === "students" && page === "student-card") ||
      (route === "groups" && page === "journal") ||
      (route === "instructors" && page === "hours" && role === "admin") ||
      (route === "schedule" && page === "book");
    const badge = route === "chat" || route === "more" ? unreadChats : 0;
    return el(
      "button",
      {
        type: "button",
        className: "nav-link" + (active ? " active" : ""),
        key: route,
        "aria-current": active ? "page" : undefined,
        onClick: () => go(route),
      },
      el(route === "home" && role === "instructor" ? CalendarDays : routeIcons[route], { size: 19, "aria-hidden": true }),
      el("span", null, label(route)),
      badge > 0 &&
        el(
          "small",
          { "aria-label": badge + " непрочитанных сообщений" },
          badge,
        ),
    );
  };
  const Page = mainPage(role, page);
  const brand = el(React.Fragment, null,
    el("span", { className: "abv-logo", "aria-hidden": "true" }, "а."),
    el("strong", null, school.settings.name),
  );
  const profileName = role === "admin" ? "Елена Власова" : person?.name || roleLabels[role];
  return el(
    SchoolContext.Provider,
    {
      value: {
        s: school,
        me,
        role,
        page,
        go,
        arg,
        open,
        close,
        dialog,
        act,
        say,
        theme,
        toggleTheme,
        switchRole,
      },
    },
    el(
      "div",
      { className: "shell abv-shell " + role, "data-page": page },
      el(
        "aside",
        { className: "sidebar" },
        el(
          "div",
          { className: "brand" },
          brand,
        ),
        el("div", { className: "abv-org" }, el("small", null, "АВТОШКОЛА"), el("strong", null, "Волгодонск")),
        el(
          "nav",
          { "aria-label": "Разделы кабинета" },
          roleMenus[role].map(nav),
        ),
        el(
          "div",
          { className: "sidebar-bottom" },
          el(ListRow, {
            title: profileName,
            detail: roleLabels[role] + " · сменить кабинет",
            icon: Layers,
            onClick: () => open("demo"),
          }),
        ),
      ),
      el(
        "div",
        { className: "workspace" },
        el(
          "header",
          { className: "topbar" },
          el(
            "div",
            { className: "mobile-brand" },
            brand,
          ),
          el("div", { className: "desktop-location" }, el("span", null, roleLabels[role]), el(ChevronRight, { size: 13 }), el("strong", null, label(page))),
          el(
            "div",
            { className: "top-actions" },
            el("span", { className: "abv-top-caption" }, "Автошкола " + school.settings.name),
            el("span", { className: "abv-top-date" }, el(CalendarDays, { size: 15 }), formatDate(school.today, { weekday: "short", day: "numeric", month: "long", year: "numeric" })),
            el("button", {
              type: "button", className: "role-pill abv-account", onClick: () => open("demo"),
              "aria-label": "Сменить кабинет, " + roleLabels[role], title: "Сменить кабинет",
            }, initials(profileName)),
            el(
              "button",
              {
                type: "button",
                className: "icon-btn bell",
                "aria-label": "Уведомления",
                onClick: () => open("notices"),
              },
              el(Bell, { size: 20 }),
              unreadNotices && el("i"),
            ),
          ),
        ),
        el(
          "main",
          { className: "content", key: [role, me, page, arg].join("/") },
          me
            ? el(Page)
            : el(
                Empty,
                null,
                "Нет доступного профиля. Выберите другой кабинет.",
              ),
        ),
      ),
      el(
        "nav",
        { className: "bottom-nav", "aria-label": "Мобильная навигация" },
        (role === "admin" ? mobileRoutes : roleMenus[role]).map(nav),
      ),
      dialog &&
        el(ActiveDialog, {
          key: [dialog.kind, dialog.id, dialog.arg].join("/"),
        }),
      notice &&
        !dialog &&
        el("div", { role: "status", className: "toast" }, notice),
    ),
  );
}

refreshSchool();

ReactDOM.createRoot(document.getElementById("root")).render(jsx.jsx(App, {}));

"serviceWorker" in navigator &&
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .catch(console.error);
  });
