let currentRegion = "RB";
let currentTitle = "";
let currentItems = [];
let tg = window.Telegram ? window.Telegram.WebApp : null;

if (tg) {
  tg.ready();
  tg.expand();
}

window.addEventListener("DOMContentLoaded", () => {
  const badge = document.getElementById("modeBadge");
  if (!APP_CONFIG.ENABLE_PAYWALL) {
    badge.textContent = "БЕТА-ТЕСТ: БЕСПЛАТНО";
    badge.className = "badge badge-beta";
  } else {
    badge.textContent = "PRO · СН / СП";
    badge.className = "badge badge-pro";
  }
});

function setRegion(reg) {
  currentRegion = reg;
  document.getElementById("btnRB").classList.toggle("active", reg === "RB");
  document.getElementById("btnRF").classList.toggle("active", reg === "RF");
  document.querySelectorAll(".cur-label").forEach(el => el.textContent = NORMS_DB[reg].currency);
}

function switchTab(tabId, btn) {
  document.querySelectorAll(".calc-section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("tab-" + tabId).classList.add("active");
  btn.classList.add("active");
}

function checkAccessAndRun(calcFn) {
  if (!APP_CONFIG.ENABLE_PAYWALL) {
    calcFn();
    return;
  }
  const isPro = localStorage.getItem("tverdy_ceh_pro") === "1";
  let used = parseInt(localStorage.getItem("tverdy_ceh_used") || "0", 10);
  if (isPro || used < APP_CONFIG.FREE_LIMIT) {
    localStorage.setItem("tverdy_ceh_used", String(used + 1));
    calcFn();
  } else {
    document.getElementById("paywallModal").classList.remove("hidden");
  }
}

function closePaywall() {
  document.getElementById("paywallModal").classList.add("hidden");
}

function buyStars(plan, stars) {
  if (tg && tg.sendData) {
    tg.sendData(JSON.stringify({ action: "buy_stars", plan: plan, stars: stars }));
  } else {
    alert("Для оплаты через Telegram Stars откройте приложение внутри бота в Telegram.");
  }
}

function showResult(title, normKey, items, note) {
  currentTitle = title;
  currentItems = items;
  document.getElementById("normRef").textContent = "Нормы: " + NORMS_DB[currentRegion].norms[normKey];
  document.getElementById("foremanNote").innerHTML = "<strong>Контроль прораба:</strong> " + note;
  document.getElementById("resultBlock").classList.remove("hidden");
  renderEstimateTable();
  document.getElementById("resultBlock").scrollIntoView({ behavior: "smooth" });
}

function renderEstimateTable() {
  const tbody = document.getElementById("estimateBody");
  tbody.innerHTML = "";
  let baseSum = 0;

  currentItems.forEach((item, idx) => {
    const rowSum = +(item.qty * item.price).toFixed(2);
    baseSum += rowSum;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="text" value="${item.name}" onchange="updateItem(${idx}, 'name', this.value)" /></td>
      <td>${item.unit}</td>
      <td><input class="num-inp" type="number" step="0.01" value="${item.qty}" onchange="updateItem(${idx}, 'qty', parseFloat(this.value)||0)" /></td>
      <td><input class="num-inp" type="number" step="0.01" value="${item.price}" onchange="updateItem(${idx}, 'price', parseFloat(this.value)||0)" /></td>
      <td><strong>${rowSum.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
      <td><button class="del-btn" onclick="removeItem(${idx})">✕</button></td>
    `;
    tbody.appendChild(tr);
  });

  const markup = parseFloat(document.getElementById("markupPercent").value) || 0;
  const clientSum = baseSum * (1 + markup / 100);

  document.getElementById("baseTotal").textContent = baseSum.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  document.getElementById("clientTotal").textContent = clientSum.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function updateItem(idx, field, val) {
  currentItems[idx][field] = val;
  renderEstimateTable();
}

function removeItem(idx) {
  currentItems.splice(idx, 1);
  renderEstimateTable();
}

function addCustomRow() {
  currentItems.push({ name: "Дополнительные работы / доставка", unit: "усл.", qty: 1, price: 0 });
  renderEstimateTable();
}

// 1. БЕТОН И ФУНДАМЕНТЫ
function calcConcrete() {
  checkAccessAndRun(() => {
    const p = NORMS_DB[currentRegion].prices;
    const type = document.getElementById("c_type").value;
    const L = parseFloat(document.getElementById("c_len").value) || 0;
    const W = parseFloat(document.getElementById("c_wid").value) || 0;
    const H = parseFloat(document.getElementById("c_hei").value) || 0;
    const d = document.getElementById("c_rebar").value;
    const season = document.getElementById("c_season").value;

    let volRaw = L * W * H;
    let formworkArea = 2 * L * H;
    let rebarMeters = L * 4 * 1.12 + (L / 0.4) * (2 * (W + H)); // продольная с нахлёстом 40d + хомуты шаг 400 мм

    if (type === "slab") {
      volRaw = L * W * H;
      formworkArea = 2 * (L + W) * H;
      rebarMeters = ((L / 0.2 + 1) * W + (W / 0.2 + 1) * L) * 2 * 1.12; // 2 сетки шаг 200x200 мм
    } else if (type === "piles") {
      // L здесь как кол-во свай, W как диаметр (м), H как глубина (м)
      const count = Math.max(1, Math.round(L));
      volRaw = count * Math.PI * Math.pow(W / 2, 2) * H;
      formworkArea = 0;
      rebarMeters = count * (H * 4 + (H / 0.3) * (Math.PI * (W - 0.08)));
    }

    const vol = +(volRaw * 1.03).toFixed(2); // +3% тех. запас на уплотнение по СП/СН
    const rebarTons = +((rebarMeters * REBAR_WEIGHT[d]) / 1000).toFixed(3);
    const wireKg = +(rebarTons * 12.5).toFixed(1); // 12.5 кг/т по НРР/ГЭСН
    const formworkM3 = +(formworkArea * 0.032).toFixed(2);

    const items = [
      { name: "Бетон товарный В20/В25 (с запасом 3% на уплотнение)", unit: "м³", qty: vol, price: p.concrete_m3 },
      { name: `Арматура А500С Ø${d} мм (с учётом перепуска 40d и хомутов)`, unit: "т", qty: rebarTons, price: p.rebar_t },
      { name: "Проволока вязальная Ø1.2 мм + фиксаторы защитного слоя", unit: "кг", qty: wireKg, price: p.wire_kg },
      { name: "Пиломатериал и крепёж для опалубки (оборачиваемость)", unit: "м³", qty: formworkM3, price: p.formwork_m3 },
      { name: "Комплекс работ по устройству фундамента", unit: "м³", qty: vol, price: p.work_concrete_m3 }
    ];

    let note = "Защитный слой бетона при наличии подготовки — не менее 40 мм (без подготовки — 70 мм). Обязательно глубинное вибрирование при укладке.";
    if (season === "winter") {
      const pnsv = Math.round(vol * 55);
      items.splice(4, 0, { name: "Кабель прогрева бетона ПНСВ 1.2 мм", unit: "м.п.", qty: pnsv, price: p.pnsv_m });
      note = "Зимнее бетонирование (ниже +5 °C): заложен прогрев кабелем ПНСВ (~55 м/м³). Не допускайте замораживания бетона до набора критической прочности 50% от марочной!";
    }

    showResult("Смета: Бетонные и фундаментные работы", "concrete", items, note);
  });
}

// 2. СТЕНЫ И КЛАДКА
function calcMasonry() {
  checkAccessAndRun(() => {
    const p = NORMS_DB[currentRegion].prices;
    const mat = document.getElementById("m_mat").value;
    const perim = parseFloat(document.getElementById("m_perim").value) || 0;
    const hei = parseFloat(document.getElementById("m_hei").value) || 0;
    const thick = parseFloat(document.getElementById("m_thick").value) || 0;
    const open = parseFloat(document.getElementById("m_open").value) || 0;

    const netArea = Math.max(0, perim * hei - open);
    const vol = +(netArea * thick * 1.03).toFixed(2); // +3% нормативный бой/подрезка

    let items = [];
    if (mat === "gas") {
      const glueBags = Math.ceil(vol * 1.15); // ~25-28 кг/м3 -> 1.15 мешка 25 кг
      items = [
        { name: "Блок газосиликатный стеновой D500 (с запасом 3% на бой)", unit: "м³", qty: vol, price: p.gas_block_m3 },
        { name: "Клей тонкошовный для ячеистого бетона (мешок 25 кг)", unit: "меш.", qty: glueBags, price: p.glue_bag },
        { name: "Кладочные работы (с армированием 1-го и подоконного рядов)", unit: "м³", qty: vol, price: p.work_masonry_m3 }
      ];
    } else {
      const bricks = Math.ceil(vol * 400); // ~400 шт/м3 с учётом швов
      const mortarBags = Math.ceil(vol * 10);
      items = [
        { name: "Кирпич рядовой полнотелый / пустотелый (с учётом боя)", unit: "шт.", qty: bricks, price: p.brick_pcs },
        { name: "Кладочная смесь М150 (мешок 25 кг)", unit: "меш.", qty: mortarBags, price: p.mortar_bag },
        { name: "Кладочные работы с армированием сеткой", unit: "м³", qty: vol, price: p.work_masonry_m3 }
      ];
    }

    const note = "Обязательно гидроизолировать первый ряд от фундамента (рубероид/гидростеклоизол в 2 слоя) и армировать каждый 3–4-й ряд + подоконные зоны.";
    showResult("Смета: Кладочные работы", "masonry", items, note);
  });
}

// 3. ДЕРЕВО И КАРКАСЫ
function calcWood() {
  checkAccessAndRun(() => {
    const p = NORMS_DB[currentRegion].prices;
    const type = document.getElementById("w_type").value;
    const len = parseFloat(document.getElementById("w_len").value) || 0;
    const wid = parseFloat(document.getElementById("w_wid").value) || 0;
    const stepMm = parseFloat(document.getElementById("w_step").value) || 600;
    const sec = document.getElementById("w_sec").value;

    const [bMm, hMm] = sec.split("x").map(Number);
    const stepM = stepMm / 1000;
    const area = +(len * wid).toFixed(2);
    const elementsCount = Math.ceil(len / stepM) + 1;
    const totalLinearM = elementsCount * wid + len * 3; // стойки/лаги + нижняя и двойная верхняя обвязка
    const timberM3 = +((totalLinearM * (bMm / 1000) * (hMm / 1000)) * 1.12).toFixed(2); // коэф. раскроя 1.12
    const insulM3 = +(area * (hMm / 1000) * 1.05).toFixed(2);
    const membraneM2 = +(area * 1.15).toFixed(1); // с нахлёстами 150 мм
    const fastenersKg = +(area * 0.35).toFixed(1);

    const label = type === "wall" ? "каркасных стен" : "перекрытия / пола по лагам";
    const items = [
      { name: `Пиломатериал обрезной ${sec} мм (с коэф. раскроя 1.12)`, unit: "м³", qty: timberM3, price: p.timber_m3 },
      { name: `Утеплитель базальтовый / минвата толщиной ${hMm} мм`, unit: "м³", qty: insulM3, price: p.insulation_m3 },
      { name: "Пароизоляция и ветро-влагозащитная мембрана (с нахлёстами)", unit: "м²", qty: membraneM2 * 2, price: p.membrane_m2 },
      { name: "Гвозди строительные, конструкционные саморезы, скобы", unit: "кг", qty: fastenersKg, price: p.fasteners_kg },
      { name: `Монтаж ${label} с утеплением и плёнками`, unit: "м²", qty: area, price: p.work_wood_m2 }
    ];

    const note = "Влажность конструкционной древесины по СП не должна превышать 18–20%. Пароизоляция монтируется строго со стороны тёплого помещения с проклейкой всех стыков бутил-каучуковой лентой.";
    showResult(`Смета: Устройство ${label}`, "wood", items, note);
  });
}

// 4. КРОВЛЯ
function calcRoof() {
  checkAccessAndRun(() => {
    const p = NORMS_DB[currentRegion].prices;
    const rType = document.getElementById("r_type").value;
    const len = parseFloat(document.getElementById("r_len").value) || 0;
    const wid = parseFloat(document.getElementById("r_wid").value) || 0;
    const angle = parseFloat(document.getElementById("r_angle").value) || 25;
    const cov = document.getElementById("r_cov").value;

    const rad = (angle * Math.PI) / 180;
    const slopeLen = (rType === "gable" ? wid / 2 : wid) / Math.cos(rad) + 0.5; // +0.5 м карнизный свес
    const fullLen = len + 1.0; // +0.5 м фронтонные свесы с каждой стороны
    const slopes = rType === "gable" ? 2 : 1;
    const roofArea = +(fullLen * slopeLen * slopes).toFixed(2);
    const sheetArea = +(roofArea * 1.12).toFixed(2); // +12% на боковые и продольные нахлёсты

    const raftersCount = Math.ceil(fullLen / 0.6) + 1;
    const timberM3 = +((raftersCount * slopeLen * 0.05 * 0.15 + roofArea * 0.015) * 1.1).toFixed(2);
    const covName = cov === "prof" ? "Профлист кровельный С20 / НС35 (с учётом нахлёстов)" : "Металлочерепица 0.5 мм (с учётом нахлёстов)";

    const items = [
      { name: covName, unit: "м²", qty: sheetArea, price: p.roof_sheet_m2 },
      { name: "Стропильная система 50×150 мм + обрешётка и контробрешётка", unit: "м³", qty: timberM3, price: p.timber_m3 },
      { name: "Супердиффузионная гидроизоляционная мембрана", unit: "м²", qty: +(roofArea * 1.15).toFixed(1), price: p.membrane_m2 },
      { name: "Монтаж стропильной системы, пирога и кровельного покрытия", unit: "м²", qty: roofArea, price: p.work_roof_m2 }
    ];

    const note = "Обязателен вентиляционный зазор (контробрешётка бруском 50×50 мм) между мембраной и обрешёткой для отвода конденсата из подкровельного пространства.";
    showResult("Смета: Кровельные работы", "roof", items, note);
  });
}

// 5. ОТДЕЛКА И ЧЕРНОВЫЕ
function calcFinish() {
  checkAccessAndRun(() => {
    const p = NORMS_DB[currentRegion].prices;
    const fType = document.getElementById("f_type").value;
    const area = parseFloat(document.getElementById("f_area").value) || 0;
    const thick = parseFloat(document.getElementById("f_thick").value) || 0;

    let items = [];
    if (fType === "screed") {
      // ~18-20 кг сухой смеси на 1 м2 при слое 10 мм -> 2 кг на 1 мм
      const bags = Math.ceil((area * thick * 2.0) / 25);
      items = [
        { name: `Смесь для стяжки пола М200/М300 (слой ${thick} мм, мешок 25 кг)`, unit: "меш.", qty: bags, price: p.screed_bag },
        { name: "Устройство цементно-песчаной стяжки по маякам", unit: "м²", qty: area, price: p.work_finish_m2 }
      ];
    } else if (fType === "plaster") {
      // ~9 кг гипсовой смеси на 1 м2 при слое 10 мм -> 0.9 кг на 1 мм
      const bags = Math.ceil((area * thick * 0.9) / 30);
      items = [
        { name: `Штукатурка гипсовая (средний слой ${thick} мм, мешок 30 кг)`, unit: "меш.", qty: bags, price: p.plaster_bag },
        { name: "Штукатурка стен по маякам с глянцеванием", unit: "м²", qty: area, price: p.work_finish_m2 }
      ];
    } else {
      const sheets = Math.ceil((area / 3.0) * 1.1); // лист 1200x2500 = 3 м2 + 10% подрезка
      const profiles = Math.ceil(area * 2.8);
      items = [
        { name: "Лист гипсокартонный ГКЛ 12.5 мм (2500×1200 мм)", unit: "шт.", qty: sheets, price: p.gkl_sheet },
        { name: "Профиль стоечный/направляющий ПП 60×27 и ПН 28×27", unit: "м.п.", qty: profiles, price: p.profile_m },
        { name: "Монтаж металлического каркаса и обшивка ГКЛ", unit: "м²", qty: area, price: p.work_finish_m2 }
      ];
    }

    const note = "Перед нанесением стяжки или штукатурки основание обеспылить и обработать грунтовкой глубокого проникновения. По периметру стяжки обязательна демпферная лента.";
    showResult("Смета: Черновые и отделочные работы", "finish", items, note);
  });
}

// ЭКСПОРТ ЧИСТОГО КП В PDF (ЧЕРЕЗ ОКНО ПЕЧАТИ БРАУЗЕРА / WEBVIEW)
function exportClientPDF() {
  const cur = NORMS_DB[currentRegion].currency;
  const contractor = document.getElementById("contractorName").value.trim();
  const phone = document.getElementById("contractorPhone").value.trim();
  const markup = parseFloat(document.getElementById("markupPercent").value) || 0;
  const mult = 1 + markup / 100;
  const today = new Date().toLocaleDateString("ru-RU");

  let rowsHtml = "";
  let totalClient = 0;

  currentItems.forEach((item, i) => {
    const clientPrice = +(item.price * mult).toFixed(2);
    const clientRowSum = +(clientPrice * item.qty).toFixed(2);
    totalClient += clientRowSum;
    rowsHtml += `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${item.name}</td>
        <td style="text-align:center;">${item.unit}</td>
        <td style="text-align:right;">${item.qty}</td>
        <td style="text-align:right;">${clientPrice.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align:right;"><strong>${clientRowSum.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
      </tr>
    `;
  });

  const headerInfo = (contractor || phone)
    ? `<div style="margin-bottom:14px; font-size:13px;">
         ${contractor ? `<div><strong>Исполнитель:</strong> ${contractor}</div>` : ""}
         ${phone ? `<div><strong>Телефон для связи:</strong> ${phone}</div>` : ""}
       </div>`
    : "";

  const win = window.open("", "_blank");
  win.document.write(`
    <!DOCTYPE html>
    <html lang="ru">
    <head>
      <meta charset="UTF-8" />
      <title>Коммерческое предложение от ${today}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #111; padding: 24px; font-size: 13px; }
        h1 { font-size: 18px; margin: 0 0 6px 0; }
        .sub { color: #555; margin-bottom: 16px; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { border: 1px solid #ccc; padding: 7px 8px; }
        th { background: #f3f4f6; text-align: left; }
        .total { text-align: right; font-size: 16px; font-weight: bold; margin-bottom: 24px; }
        .footer { border-top: 1px solid #ddd; padding-top: 8px; font-size: 11px; color: #777; text-align: right; }
      </style>
    </head>
    <body>
      <h1>КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ (РАСЧЁТ СТОИМОСТИ)</h1>
      <div class="sub">${currentTitle} · Дата формирования: ${today}</div>
      ${headerInfo}
      <table>
        <thead>
          <tr>
            <th style="width:32px; text-align:center;">№</th>
            <th>Наименование работ и материалов</th>
            <th style="width:50px; text-align:center;">Ед.</th>
            <th style="width:65px; text-align:right;">Кол-во</th>
            <th style="width:85px; text-align:right;">Цена (${cur})</th>
            <th style="width:95px; text-align:right;">Сумма (${cur})</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="total">ИТОГО К ОПЛАТЕ: ${totalClient.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur}</div>
      <div class="footer">Сформировано в калькуляторе ${APP_CONFIG.CHANNEL_TAG}</div>
      <script>window.onload = function() { window.print(); };</script>
    </body>
    </html>
  `);
  win.document.close();
}

// ЭКСПОРТ РЕДАКТИРУЕМОГО EXCEL (.XLSX) С ЖИВЫМИ ФОРМУЛАМИ ДЛЯ ПРОРАБА
function exportExcel() {
  const cur = NORMS_DB[currentRegion].currency;
  const markup = parseFloat(document.getElementById("markupPercent").value) || 0;
  const contractor = document.getElementById("contractorName").value.trim();
  const phone = document.getElementById("contractorPhone").value.trim();

  const wsData = [
    ["СМЕТНЫЙ РАСЧЁТ (ДЛЯ ПРОРАБА И ЗАКАЗЧИКА)"],
    [currentTitle],
    ["Исполнитель:", contractor || "—", "Телефон:", phone || "—"],
    ["Наценка для клиента (%):", markup / 100],
    [],
    ["№", "Наименование позиции", "Ед. изм.", "Кол-во", `Цена себест. (${cur})`, `Сумма себест. (${cur})`, `Цена клиента (${cur})`, `Сумма клиента (${cur})`]
  ];

  currentItems.forEach((item, i) => {
    const r = i + 7; // строка в Excel (1-based)
    wsData.push([
      i + 1,
      item.name,
      item.unit,
      item.qty,
      item.price,
      { f: `D${r}*E${r}` },
      { f: `E${r}*(1+$B$4)` },
      { f: `D${r}*G${r}` }
    ]);
  });

  const lastRow = currentItems.length + 6;
  const totalRow = lastRow + 1;
  wsData.push([
    "", "ИТОГО:", "", "", "",
    { f: `SUM(F7:F${lastRow})` },
    "",
    { f: `SUM(H7:H${lastRow})` }
  ]);
  wsData.push([]);
  wsData.push([`Сформировано в калькуляторе ${APP_CONFIG.CHANNEL_TAG}`]);

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws["!cols"] = [{ wch: 5 }, { wch: 46 }, { wch: 8 }, { wch: 10 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, ws, "Смета");
  XLSX.writeFile(wb, `Smeta_Tverdy_Ceh_${new Date().toISOString().slice(0, 10)}.xlsx`);
}
