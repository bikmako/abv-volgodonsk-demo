import { React, ChevronLeft, ChevronRight, FileText, Plus, X } from "./runtime.js";
import { addDays, formatDate } from "./school.js?v=abv3-2";
import {
  excelTypes, exportWorkbook, importWorkbook, mappingError, readSheet, readWorkbook, reviewWorkbook, rowsForExport, suggestion,
} from "./excel.js?v=abv3-2";
import { el, useWorkspace, Button, Header, Subtitle, Card, Row, Field, Select, Segments, Empty, Notice, Pill, Table, Form, mono, values } from "./ui.js?v=abv3-2";

const types = Object.entries(excelTypes);
const settings = [["import", "Импорт"], ["export", "Экспорт"], ["history", "История импорта"]];
const steps = ["Файл", "Столбцы", "Проверка", "Результат"];

function ImportHistory() {
  const { s } = useWorkspace();
  return el(Table, { label: "История импорта", columns: ["Дата", "Файл", "Набор данных", "Записано", "Пропущено"],
    empty: "Завершённые загрузки появятся здесь",
    rows: s.imports.map((item) => ({ key: item.id, cells: [
      formatDate(item.day), item.name, excelTypes[item.type]?.name, el(Pill, { tone: "good" }, item.imported), item.skipped,
    ] })) });
}

function Export({ initial }) {
  const { s, say } = useWorkspace();
  const [type, setType] = React.useState(excelTypes[initial] ? initial : "students");
  const [group, setGroup] = React.useState("");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const options = { group, from, to };
  const quantity = rowsForExport(s, type, options).length;
  return el("div", { className: "abv-import-grid" },
    el(Card, { className: "abv-stack" },
      el("h2", null, "Параметры файла"),
      el(Field, { label: "Набор данных" }, el(Select, { value: type, onChange: (event) => {
        const selected = event.target.value;
        setType(selected); setFrom(""); setTo(""); setGroup("");
      }, options: types.map(([key, item]) => [key, item.name]) })),
      ["students", "hours"].includes(type) && el(Field, { label: "Учебная группа" }, el(Select, {
        value: group, onChange: (event) => setGroup(event.target.value), options: [["", "Все группы"], ...s.groups.map((group) => [group.id, group.name])],
      })),
      ["payments", "schedule"].includes(type) && el("div", { className: "abv-fields-pair" },
        el(Field, { label: "Период с" }, el("input", { type: "date", value: from, onChange: (event) => setFrom(event.target.value) })),
        el(Field, { label: "Период по" }, el("input", { type: "date", value: to, onChange: (event) => setTo(event.target.value) }))),
      el(Button, { primary: true, disabled: from && to && from > to, onClick: () => {
        try { const count = exportWorkbook(s, type, options); say("Файл Excel сформирован · строк: " + count); }
        catch (error) { say(error.message); }
      } }, "Скачать XLSX")),
    el(Card, { className: "abv-stack compact" },
      el("h2", null, "Состав файла"), ...excelTypes[type].fields.map((field) => el("p", { key: field.key }, field.label)),
      el(Notice, null, "Строк в выборке: " + quantity)),
  );
}

function CorrectRow({ type, row, close, save }) {
  const ref = React.useRef(null);
  React.useEffect(() => { ref.current.showModal(); }, []);
  return el("dialog", { ref, className: "abv-edit-dialog", "aria-label": "Исправить строку " + row.number, onCancel: (event) => { event.preventDefault(); close(); } },
    el("section", { className: "dialog-inner" },
      el("div", { className: "abv-between" }, el("h2", null, "Исправить строку " + row.number),
        el(Button, { quiet: true, icon: X, "aria-label": "Закрыть", onClick: close })),
      el(Notice, { tone: "bad" }, row.message),
      el(Form, { submit: "Проверить правку", onSave: (form) => save(Object.fromEntries(excelTypes[type].fields.map((field) => {
        const text = values(form, field.key);
        const original = row.item[field.key];
        return [field.key, text === String(original ?? "") ? original : text];
      }))) }, ...excelTypes[type].fields.map((field) => el(Field, { key: field.key, label: field.label }, el("input", {
        name: field.key, required: field.required, defaultValue: row.item[field.key],
      })))),
    ),
  );
}

function WorkbookImport({ type, leave, history }) {
  const { s, act, say } = useWorkspace();
  const [step, setStep] = React.useState(0);
  const [workbook, setWorkbook] = React.useState(null);
  const [sheetName, setSheetName] = React.useState("");
  const [sheet, setSheet] = React.useState(null);
  const [map, setMap] = React.useState({});
  const [correction, setCorrection] = React.useState({});
  const [edit, setEdit] = React.useState(null);
  const [result, setResult] = React.useState(null);
  const [reviewAtConfirm, setReviewAtConfirm] = React.useState(null);
  const [issuesOnly, setIssuesOnly] = React.useState(false);
  const [batch, setBatch] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const pick = React.useRef(null);
  const request = React.useRef(0);

  const problem = sheet ? mappingError(type, sheet, map) : "";
  const reviewed = React.useMemo(() =>
    step === 2 && sheet && !problem ? reviewWorkbook(s, type, sheet, map, correction) : [],
  [step, s, type, sheet, map, correction, problem]);
  const counts = (reviewAtConfirm ?? reviewed).reduce((summary, row) => {
    summary[row.status]++;
    return summary;
  }, { ready: 0, error: 0, duplicate: 0 });

  function selectSheet(book, name) {
    setSheetName(name); setError(""); setCorrection({}); setSheet(null);
    try {
      const loaded = readSheet(book, name);
      setSheet(loaded); setMap(suggestion(type, loaded.header));
    } catch (issue) { setError(issue.message); }
  }
  async function loadFile(file) {
    if (!file) return;
    const token = ++request.current;
    setError(""); setBusy(true); setWorkbook(null); setSheet(null);
    try {
      const book = await readWorkbook(file);
      if (token !== request.current) return;
      setWorkbook(book); selectSheet(book, book.book.SheetNames[0]);
    } catch (issue) {
      if (token === request.current) setError(issue.message);
    } finally { if (token === request.current) setBusy(false); }
  }
  async function confirmImport() {
    if (busy) return;
    let done;
    setBusy(true);
    const ok = await act((state) => { done = importWorkbook(state, type, workbook, sheet, map, correction, reviewAtConfirm); }, "", false);
    setBusy(false);
    if (ok) { setResult(done); setReviewAtConfirm(null); setStep(3); say("Импорт завершён"); }
    else { setReviewAtConfirm(null); setError("Загрузка не записана. Проверьте обновлённый результат."); }
  }

  const definition = excelTypes[type];
  const visible = issuesOnly ? reviewed.filter((row) => row.status !== "ready") : reviewed;
  const pageSize = 12;
  const last = Math.max(0, Math.ceil(visible.length / pageSize) - 1);
  const at = Math.min(batch, last);
  return el("div", { className: "abv-stack" },
    el("ol", { className: "abv-excel-steps", "aria-label": "Этапы импорта" }, steps.map((name, index) => el("li", {
      key: name, "aria-current": index === step ? "step" : undefined, className: index === step ? "active" : "",
    }, mono(index < step ? "✓" : index + 1), name))),
    error && el(Notice, { tone: "bad", role: "alert" }, error),
    step === 0 && el(React.Fragment, null,
      el("div", { className: "abv-import-grid" },
        el(Card, { className: "abv-stack" }, el("h2", null, workbook ? "Файл прочитан" : "Загрузите файл"),
          el("p", { className: "abv-muted" }, "Один файл .xlsx размером до 10 МБ"),
          el("input", { ref: pick, type: "file", accept: ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            className: "abv-clip", "aria-label": "Файл Excel", onChange: (event) => { void loadFile(event.target.files[0]); event.target.value = ""; } }),
          workbook ? el(React.Fragment, null,
            el(Card, { className: "abv-between" }, el("strong", null, workbook.name), el(Button, { onClick: () => pick.current.click() }, "Заменить")),
            el(Field, { label: "Лист Excel" }, el(Select, { value: sheetName, onChange: (event) => selectSheet(workbook, event.target.value), options: workbook.book.SheetNames.map((name) => [name, name]) })),
            sheet && el(Notice, { tone: "good" }, "Строк данных: " + sheet.rows.length + " · столбцов: " + sheet.header.length))
            : el("div", { className: "abv-drop", onDragOver: (event) => event.preventDefault(), onDrop: (event) => {
              event.preventDefault(); void loadFile(event.dataTransfer.files[0]);
            } }, el(FileText, { size: 28, className: "accent" }), el("h3", null, "Перетащите файл сюда"), el("p", null, "или выберите его на устройстве"),
              el(Button, { primary: true, disabled: busy, onClick: () => pick.current.click() }, busy ? "Читаем файл…" : "Выбрать файл"))),
        el(Card, { className: "abv-stack compact" }, el("h2", null, "Обязательные столбцы"),
          definition.fields.filter((field) => field.required).map((field) => el("p", { key: field.key }, field.label)),
          el("p", { className: "abv-muted" }, "Заголовки размещаются в первой строке."),
          el(Button, { quiet: true, onClick: () => exportWorkbook(s, type, {}, true) }, "Скачать шаблон"))),
      el(Card, { className: "abv-between" }, el(Button, { onClick: leave }, "К наборам"),
        el(Button, { primary: true, disabled: !sheet || busy, onClick: () => { setError(""); setStep(1); } }, "Сопоставить столбцы")),
    ),
    step === 1 && el(React.Fragment, null,
      el(Subtitle, null, "Сопоставьте столбцы"),
      el(Table, { columns: ["Поле АБВ", "Столбец в Excel", "Пример значения"], label: "Сопоставление колонок", rows: definition.fields.map((field) => ({
        key: field.key, cells: [
          field.label + (field.required ? " *" : ""),
          el(Select, { label: "Столбец: " + field.label, value: map[field.key] ?? "", onChange: (event) => setMap({ ...map, [field.key]: event.target.value }),
            options: [["", "Выберите столбец"], ...sheet.header.map((name, index) => [String(index), name || "Столбец " + (index + 1)]).filter(([, name]) => name)] }),
          map[field.key] === "" ? "—" : mono(String(sheet.rows[0].cells[Number(map[field.key])] ?? "—")),
        ],
      })) }),
      problem ? el(Notice, { tone: "bad" }, problem) : el(Notice, { tone: "good" }, "Все обязательные поля сопоставлены"),
      el(Card, { className: "abv-between" }, el(Button, { onClick: () => setStep(0) }, "К файлу"),
        el(Button, { primary: true, disabled: !!problem, onClick: () => { setBatch(0); setStep(2); } }, "Проверить строки")),
    ),
    step === 2 && (reviewAtConfirm ? el(React.Fragment, null,
      el(Subtitle, null, "Подтвердите импорт"),
      el(Card, { className: "abv-list" }, el(Row, { title: "Файл", tail: workbook.name }),
        el(Row, { title: "Набор данных", tail: definition.name }),
        el(Row, { title: "Будет записано", tail: mono(counts.ready) }),
        el(Row, { title: "Будет пропущено", tail: mono(counts.duplicate) })),
      el(Card, { className: "abv-between" }, el(Button, { disabled: busy, onClick: () => setReviewAtConfirm(null) }, "К проверке"),
        el(Button, { primary: true, disabled: busy, onClick: confirmImport }, busy ? "Сохраняем…" : "Подтвердить импорт")),
    ) : el(React.Fragment, null,
      el(Subtitle, null, "Проверьте строки"),
      el(Card, { className: "abv-summary" }, el("strong", { className: "good" }, "Готово: " + counts.ready),
        el("strong", { className: counts.error ? "bad" : "" }, "Ошибки: " + counts.error),
        el("strong", { className: "warn" }, "Повторы: " + counts.duplicate)),
      el("div", { className: "abv-filterbar" }, el(Segments, { label: "Строки импорта", value: issuesOnly ? "issues" : "all",
        onChange: (value) => { setIssuesOnly(value === "issues"); setBatch(0); }, options: [["all", "Все строки"], ["issues", "Проблемы и повторы"]] })),
      el(Table, { label: "Проверка импорта", columns: ["Строка", "Запись", "Результат", ""], empty: "Ошибок и повторов нет",
        rows: visible.slice(at * pageSize, (at + 1) * pageSize).map((row) => ({
          key: row.number, tone: row.status === "error" ? "bad-row" : "",
          cells: [mono(row.number), Object.values(row.item).filter((value) => String(value ?? "").trim()).slice(0, 4).join(" · "),
            el(Pill, { tone: row.status === "error" ? "bad" : row.status === "duplicate" ? "warn" : "good" }, row.message),
            row.status === "error" && el(Button, { quiet: true, onClick: () => setEdit(row) }, "Исправить"),
          ],
        })) }),
      last > 0 && el("div", { className: "abv-between" }, el(Button, { disabled: at === 0, icon: ChevronLeft, onClick: () => setBatch(at - 1) }, "Назад"),
        el("span", { className: "abv-mono" }, at + 1 + " / " + (last + 1)), el(Button, { disabled: at === last, icon: ChevronRight, onClick: () => setBatch(at + 1) }, "Далее")),
      el(Card, { className: "abv-between" }, el(Button, { onClick: () => { setError(""); setStep(1); } }, "К столбцам"),
        el(Button, { primary: true, disabled: counts.error > 0 || !counts.ready, onClick: () => { setError(""); setReviewAtConfirm(reviewed); } }, "Импортировать")),
    )),
    step === 3 && result && el(React.Fragment, null,
      el(Card, { className: "abv-list" }, el(Notice, { tone: "good" }, "Импорт завершён"),
        el(Row, { title: result.name, detail: definition.name, icon: FileText }),
        el(Row, { title: "Записано", tail: mono(result.imported) }), el(Row, { title: "Повторов пропущено", tail: mono(result.skipped) })),
      el("div", { className: "abv-actions" }, el(Button, { primary: true, onClick: history }, "История импорта"), el(Button, { onClick: leave }, "Новый импорт")),
    ),
    edit && el(CorrectRow, { type, row: edit, close: () => setEdit(null), save: (values) => { setCorrection({ ...correction, [edit.number]: values }); setEdit(null); } }),
  );
}

export function ExcelWorkspace() {
  const { arg, go } = useWorkspace();
  const [tab, setTab] = React.useState(arg.startsWith("export") ? "export" : arg === "history" ? "history" : "import");
  const [type, setType] = React.useState("");
  return el("div", { className: "abv-stack abv-desktop-page" },
    el(Header, { title: tab === "export" ? "Экспорт в Excel" : tab === "history" ? "История импорта" : type ? "Импорт из Excel" : "Импорт и экспорт",
      subtitle: type && tab === "import" ? excelTypes[type].name : "Данные автошколы · формат .xlsx" }),
    el(Segments, { label: "Работа с Excel", options: settings, value: tab, onChange: (next) => {
      if (!type || next === "import" || window.confirm("Закрыть текущий импорт? Черновик загрузки будет очищен.")) { setTab(next); if (next !== "import") setType(""); }
    } }),
    tab === "export" && el(Export, { initial: arg.split(":")[1] }),
    tab === "history" && el(ImportHistory),
    tab === "import" && (type ? el(WorkbookImport, { key: type, type, leave: () => setType(""), history: () => { setType(""); setTab("history"); } })
      : el(Card, { className: "abv-list" }, types.map(([key, item]) =>
        el(Row, { key, icon: FileText, title: item.name, detail: item.detail, tail: el("span", { className: "accent task-label" }, "Импортировать"), onClick: () => setType(key) })))),
  );
}
