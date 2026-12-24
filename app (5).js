let currentRegion = "RB";
let currentTitle = "";
let currentItems = [];
let currentNormText = "";
let tg = window.Telegram ? window.Telegram.WebApp : null;

if (tg) {
  tg.ready();
  tg.expand();
}

window.addEventListener("DOMContentLoaded", () => {
  updateConcreteFields();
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

function updateConcreteFields() {
  const typeEl = document.getElementById("c_type");
  if (!typeEl) return;
  const type = typeEl.value;

  const lblLen = document.getElementById("lbl_c_len");
  const inpLen = document.getElementById("c_len");
  const lblWid = document.getElementById("lbl_c_wid");
  const inpWid = document.getElementById("c_wid");
  const lblHei = document.getElementById("lbl_c_hei");
  const inpHei = document.getElementById("c_hei");

  const cageGroup = document.getElementById("c_cage_group");
  const slabGroup = document.getElementById("c_slab_group");
  const grillageGroup = document.getElementById("c_grillage_group");
  const barsSelect = document.getElementById("c_bars");
  const lblBars = document.getElementById("lbl_c_bars");

  if (type === "strip") {
    lblLen.textContent = "Длина / периметр ленты (м)";
    inpLen.value = "32";
    inpLen.step = "0.1";

    lblWid.textContent = "Ширина ленты (м)";
    inpWid.value = "0.4";
    inpWid.step = "0.05";

    lblHei.textContent = "Высота ленты (м)";
    inpHei.value = "0.8";
    inpHei.step = "0.05";

    cageGroup.classList.remove("hidden");
    slabGroup.classList.add("hidden");
    grillageGroup.classList.add("hidden");
    lblBars.textContent = "Количество рабочих стержней в сечении";
    barsSelect.innerHTML = `
      <option value="4" selected>4 стержня (2 сверху + 2 снизу)</option>
      <option value="6">6 стержней (3 сверху + 3 снизу)</option>
      <option value="8">8 стержней (4 сверху + 4 снизу)</option>
    `;
  } else if (type === "slab") {
    lblLen.textContent = "Длина плиты (м)";
    inpLen.value = "10";
    inpLen.step = "0.1";

    lblWid.textContent = "Ширина плиты (м)";
    inpWid.value = "8";
    inpWid.step = "0.1";

    lblHei.textContent = "Толщина плиты (м)";
    inpHei.value = "0.25";
    inpHei.step = "0.05";

    cageGroup.classList.add("hidden");
    slabGroup.classList.remove("hidden");
    grillageGroup.classList.add("hidden");
  } else if (type === "piles") {
    lblLen.textContent = "Количество свай (шт.)";
    inpLen.value = "24";
    inpLen.step = "1";

    lblWid.textContent = "Диаметр сваи (мм)";
    inpWid.value = "300";
    inpWid.step = "50";

    lblHei.textContent = "Глубина / длина сваи (м)";
    inpHei.value = "2.0";
    inpHei.step = "0.1";

    cageGroup.classList.remove("hidden");
    slabGroup.classList.add("hidden");
    grillageGroup.classList.add("hidden");
    lblBars.textContent = "Количество рабочих стержней в свае";
    barsSelect.innerHTML = `
      <option value="3">3 рабочих стержня (треугольник)</option>
      <option value="4" selected>4 рабочих стержня (квадрат)</option>
      <option value="6">6 рабочих стержней (круг)</option>
    `;
  } else if (type === "pile_grillage") {
    lblLen.textContent = "Количество свай (шт.)";
    inpLen.value = "24";
    inpLen.step = "1";

    lblWid.textContent = "Диаметр сваи (мм)";
    inpWid.value = "300";
    inpWid.step = "50";

    lblHei.textContent = "Глубина / длина сваи (м)";
    inpHei.value = "2.0";
    inpHei.step = "0.1";

    cageGroup.classList.remove("hidden");
    slabGroup.classList.add("hidden");
    grillageGroup.classList.remove("hidden");
    lblBars.textContent = "Рабочих стержней в свае";
    barsSelect.innerHTML = `
      <option value="3">3 рабочих стержня (треугольник)</option>
      <option value="4" selected>4 рабочих стержня (квадрат)</option>
      <option value="6">6 рабочих стержней (круг)</option>
    `;
  }
}

function showResult(title, normKey, items, note) {
  currentTitle = title;
  currentItems = items;
  currentNormText = NORMS_DB[currentRegion].norms[normKey];
  document.getElementById("normRef").textContent = "Нормы: " + currentNormText;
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
  const p = NORMS_DB[currentRegion].prices;
  const type = document.getElementById("c_type").value;
  const L = parseFloat(document.getElementById("c_len").value) || 0;
  const W = parseFloat(document.getElementById("c_wid").value) || 0;
  const H = parseFloat(document.getElementById("c_hei").value) || 0;
  const dMain = document.getElementById("c_rebar").value;
  const dStirrup = document.getElementById("c_stirrup").value;
  const barsCount = parseInt(document.getElementById("c_bars").value, 10) || 4;
  const stirrupStepMm = parseFloat(document.getElementById("c_stirrup_step").value) || 300;
  const meshStepMm = parseFloat(document.getElementById("c_mesh_step").value) || 200;
  const season = document.getElementById("c_season").value;

  let items = [];
  let note = "Защитный слой бетона при наличии подготовки — не менее 40 мм (без подготовки — 70 мм). Обязательно глубинное вибрирование при укладке.";

  if (type === "strip") {
    const volRaw = L * W * H;
    const formworkArea = 2 * L * H;

    const mainRebarMeters = L * barsCount * 1.12;

    const stepM = stirrupStepMm / 1000;
    const stirrupCount = Math.ceil(L / stepM) + 1;
    const wInner = Math.max(0.1, W - 0.08);
    const hInner = Math.max(0.1, H - 0.08);
    const oneStirrupLen = 2 * (wInner + hInner) + 0.15;
    const stirrupRebarMeters = stirrupCount * oneStirrupLen;

    const vol = +(volRaw * 1.03).toFixed(2);
    const mainTons = +((mainRebarMeters * REBAR_WEIGHT[dMain]) / 1000).toFixed(3);
    const stirrupTons = +((stirrupRebarMeters * REBAR_WEIGHT[dStirrup]) / 1000).toFixed(3);
    const totalRebarTons = mainTons + stirrupTons;
    const wireKg = +(totalRebarTons * 12.5).toFixed(1);
    const formworkM3 = +(formworkArea * 0.032).toFixed(2);

    items = [
      { name: "Бетон товарный В20/В25 (с запасом 3% на уплотнение)", unit: "м³", qty: vol, price: p.concrete_m3 },
      { name: `Арматура рабочая продольная Ø${dMain} мм (${barsCount} прутков, нахлёст 40d)`, unit: "т", qty: mainTons, price: p.rebar_t },
      { name: `Хомуты поперечные (рамки) Ø${dStirrup} мм (шаг ${stirrupStepMm} мм)`, unit: "т", qty: stirrupTons, price: p.rebar_t },
      { name: "Проволока вязальная Ø1.2 мм + фиксаторы защитного слоя", unit: "кг", qty: wireKg, price: p.wire_kg },
      { name: "Пиломатериал и крепёж для опалубки (оборачиваемость)", unit: "м³", qty: formworkM3, price: p.formwork_m3 },
      { name: "Комплекс работ по устройству ленточного фундамента", unit: "м³", qty: vol, price: p.work_concrete_m3 }
    ];
  } else if (type === "slab") {
    const volRaw = L * W * H;
    const formworkArea = 2 * (L + W) * H;

    const meshStepM = meshStepMm / 1000;
    const barsAlongL = Math.ceil(W / meshStepM) + 1;
    const barsAlongW = Math.ceil(L / meshStepM) + 1;
    const mainRebarMeters = (barsAlongL * L + barsAlongW * W) * 2 * 1.20;

    const vol = +(volRaw * 1.03).toFixed(2);
    const mainTons = +((mainRebarMeters * REBAR_WEIGHT[dMain]) / 1000).toFixed(3);
    const wireKg = +(mainTons * 12.5).toFixed(1);
    const formworkM3 = +(formworkArea * 0.032).toFixed(2);

    items = [
      { name: "Бетон товарный В20/В25 (с запасом 3% на уплотнение)", unit: "м³", qty: vol, price: p.concrete_m3 },
      { name: `Арматура А500С Ø${dMain} мм (2 сетки ${meshStepMm}×${meshStepMm} мм + лягушки/П-элементы)`, unit: "т", qty: mainTons, price: p.rebar_t },
      { name: "Проволока вязальная Ø1.2 мм + фиксаторы «стульчики»", unit: "кг", qty: wireKg, price: p.wire_kg },
      { name: "Пиломатериал и крепёж для торцевой опалубки", unit: "м³", qty: formworkM3, price: p.formwork_m3 },
      { name: "Комплекс работ по устройству монолитной плиты", unit: "м³", qty: vol, price: p.work_concrete_m3 }
    ];
  } else if (type === "piles") {
    const count = Math.max(1, Math.round(L));
    const diamM = W / 1000;
    const volRaw = count * Math.PI * Math.pow(diamM / 2, 2) * H;

    const singleBarLen = H + 0.4;
    const mainRebarMeters = count * barsCount * singleBarLen * 1.05;

    const stepM = stirrupStepMm / 1000;
    const ringsPerPile = Math.ceil(H / stepM) + 1;
    const ringDiam = Math.max(0.1, diamM - 0.08);
    const singleRingLen = Math.PI * ringDiam + 0.12;
    const stirrupRebarMeters = count * ringsPerPile * singleRingLen;

    const vol = +(volRaw * 1.05).toFixed(2);
    const mainTons = +((mainRebarMeters * REBAR_WEIGHT[dMain]) / 1000).toFixed(3);
    const stirrupTons = +((stirrupRebarMeters * REBAR_WEIGHT[dStirrup]) / 1000).toFixed(3);
    const totalRebarTons = mainTons + stirrupTons;
    const wireKg = +(totalRebarTons * 12.5).toFixed(1);

    items = [
      { name: `Бетон товарный В20/В25 (${count} свай Ø${W} мм × ${H} м, запас 5%)`, unit: "м³", qty: vol, price: p.concrete_m3 },
      { name: `Арматура рабочая свай Ø${dMain} мм (${barsCount} стержней + выпуск 0.4 м)`, unit: "т", qty: mainTons, price: p.rebar_t },
      { name: `Хомуты / кольца свай Ø${dStirrup} мм (шаг ${stirrupStepMm} мм)`, unit: "т", qty: stirrupTons, price: p.rebar_t },
      { name: "Проволока вязальная Ø1.2 мм + фиксаторы «звёздочки»", unit: "кг", qty: wireKg, price: p.wire_kg },
      { name: "Бурение скважин, вязка каркасов и бетонирование свай", unit: "м³", qty: vol, price: p.work_concrete_m3 }
    ];
    note = "Для буронабивных свай заложен запас бетона 5% на осыпание грунта и уширение скважины, а также выпуски арматуры +400 мм для анкеровки в ростверк. Обязательны фиксаторы «звёздочки» для соблюдения защитного слоя 40 мм.";
  } else if (type === "pile_grillage") {
    const count = Math.max(1, Math.round(L));
    const diamM = W / 1000;
    const gLen = parseFloat(document.getElementById("c_g_len").value) || 0;
    const gWid = parseFloat(document.getElementById("c_g_wid").value) || 0;
    const gHei = parseFloat(document.getElementById("c_g_hei").value) || 0;
    const gBars = parseInt(document.getElementById("c_g_bars").value, 10) || 4;

    const volPiles = +(count * Math.PI * Math.pow(diamM / 2, 2) * H * 1.05).toFixed(2);
    const volGrillage = +(gLen * gWid * gHei * 1.03).toFixed(2);
    const totalVol = +(volPiles + volGrillage).toFixed(2);

    const pilesMainM = count * barsCount * (H + 0.4) * 1.05;
    const grillageMainM = gLen * gBars * 1.12;
    const mainTons = +(((pilesMainM + grillageMainM) * REBAR_WEIGHT[dMain]) / 1000).toFixed(3);

    const stepM = stirrupStepMm / 1000;
    const ringsPerPile = Math.ceil(H / stepM) + 1;
    const ringDiam = Math.max(0.1, diamM - 0.08);
    const pilesStirrupM = count * ringsPerPile * (Math.PI * ringDiam + 0.12);

    const grillageStirrupCount = Math.ceil(gLen / stepM) + 1;
    const gwInner = Math.max(0.1, gWid - 0.08);
    const ghInner = Math.max(0.1, gHei - 0.08);
    const grillageStirrupM = grillageStirrupCount * (2 * (gwInner + ghInner) + 0.15);

    const stirrupTons = +(((pilesStirrupM + grillageStirrupM) * REBAR_WEIGHT[dStirrup]) / 1000).toFixed(3);

    const totalRebarTons = mainTons + stirrupTons;
    const wireKg = +(totalRebarTons * 12.5).toFixed(1);
    const formworkArea = 2 * gLen * gHei + gLen * gWid;
    const formworkM3 = +(formworkArea * 0.032).toFixed(2);

    items = [
      { name: `Бетон товарный В20/В25: сваи (${volPiles} м³) + ростверк (${volGrillage} м³)`, unit: "м³", qty: totalVol, price: p.concrete_m3 },
      { name: `Арматура рабочая Ø${dMain} мм (сваи ${barsCount} шт. с выпуском + ростверк ${gBars} шт.)`, unit: "т", qty: mainTons, price: p.rebar_t },
      { name: `Хомуты и кольца Ø${dStirrup} мм (шаг ${stirrupStepMm} мм в сваях и ростверке)`, unit: "т", qty: stirrupTons, price: p.rebar_t },
      { name: "Проволока вязальная Ø1.2 мм + фиксаторы защитного слоя", unit: "кг", qty: wireKg, price: p.wire_kg },
      { name: "Пиломатериал и крепёж для опалубки ростверка", unit: "м³", qty: formworkM3, price: p.formwork_m3 },
      { name: "Комплекс работ по устройству свайно-ростверкового фундамента", unit: "м³", qty: totalVol, price: p.work_concrete_m3 }
    ];
    note = "При устройстве висячего ростверка на пучинистых грунтах обязательно оставьте деформационный зазор 100–150 мм под ростверком (песчаная подушка с выемкой или демпфер из ПСБ-С-15). Выпуски арматуры свай завести в тело ростверка с анкеровкой.";
  }

  const totalVolForWinter = items[0].qty;
  if (season === "winter") {
    const pnsv = Math.round(totalVolForWinter * 55);
    items.splice(items.length - 1, 0, { name: "Кабель прогрева бетона ПНСВ 1.2 мм", unit: "м.п.", qty: pnsv, price: p.pnsv_m });
    note = "Зимнее бетонирование (ниже +5 °C): заложен прогрев кабелем ПНСВ (~55 м/м³). Не допускайте замораживания бетона до набора критической прочности 50% от марочной!";
  }

  showResult("Смета: Бетонные и фундаментные работы", "concrete", items, note);
}

// 2. СТЕНЫ И КЛАДКА
function calcMasonry() {
  const p = NORMS_DB[currentRegion].prices;
  const mat = document.getElementById("m_mat").value;
  const perim = parseFloat(document.getElementById("m_perim").value) || 0;
  const hei = parseFloat(document.getElementById("m_hei").value) || 0;
  const thick = parseFloat(document.getElementById("m_thick").value) || 0;
  const open = parseFloat(document.getElementById("m_open").value) || 0;

  const netArea = Math.max(0, perim * hei - open);
  const vol = +(netArea * thick * 1.03).toFixed(2);

  let items = [];
  if (mat === "gas") {
    const glueBags = Math.ceil(vol * 1.15);
    items = [
      { name: "Блок газосиликатный стеновой D500 (с запасом 3% на бой)", unit: "м³", qty: vol, price: p.gas_block_m3 },
      { name: "Клей тонкошовный для ячеистого бетона (мешок 25 кг)", unit: "меш.", qty: glueBags, price: p.glue_bag },
      { name: "Кладочные работы (с армированием 1-го и подоконного рядов)", unit: "м³", qty: vol, price: p.work_masonry_m3 }
    ];
  } else {
    const bricks = Math.ceil(vol * 400);
    const mortarBags = Math.ceil(vol * 10);
    items = [
      { name: "Кирпич рядовой полнотелый / пустотелый (с учётом боя)", unit: "шт.", qty: bricks, price: p.brick_pcs },
      { name: "Кладочная смесь М150 (мешок 25 кг)", unit: "меш.", qty: mortarBags, price: p.mortar_bag },
      { name: "Кладочные работы с армированием сеткой", unit: "м³", qty: vol, price: p.work_masonry_m3 }
    ];
  }

  const note = "Обязательно гидроизолировать первый ряд от фундамента (рубероид/гидростеклоизол в 2 слоя) и армировать каждый 3–4-й ряд + подоконные зоны.";
  showResult("Смета: Кладочные работы", "masonry", items, note);
}

// 3. ДЕРЕВО И КАРКАСЫ
function calcWood() {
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
  const totalLinearM = elementsCount * wid + len * 3;
  const timberM3 = +((totalLinearM * (bMm / 1000) * (hMm / 1000)) * 1.12).toFixed(2);
  const insulM3 = +(area * (hMm / 1000) * 1.05).toFixed(2);
  const membraneM2 = +(area * 1.15).toFixed(1);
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
}

// 4. КРОВЛЯ
function calcRoof() {
  const p = NORMS_DB[currentRegion].prices;
  const rType = document.getElementById("r_type").value;
  const len = parseFloat(document.getElementById("r_len").value) || 0;
  const wid = parseFloat(document.getElementById("r_wid").value) || 0;
  const angle = parseFloat(document.getElementById("r_angle").value) || 25;
  const cov = document.getElementById("r_cov").value;

  const rad = (angle * Math.PI) / 180;
  const slopeLen = (rType === "gable" ? wid / 2 : wid) / Math.cos(rad) + 0.5;
  const fullLen = len + 1.0;
  const slopes = rType === "gable" ? 2 : 1;
  const roofArea = +(fullLen * slopeLen * slopes).toFixed(2);
  const sheetArea = +(roofArea * 1.12).toFixed(2);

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
}

// 5. ОТДЕЛКА И ЧЕРНОВЫЕ
function calcFinish() {
  const p = NORMS_DB[currentRegion].prices;
  const fType = document.getElementById("f_type").value;
  const area = parseFloat(document.getElementById("f_area").value) || 0;
  const thick = parseFloat(document.getElementById("f_thick").value) || 0;

  let items = [];
  if (fType === "screed") {
    const bags = Math.ceil((area * thick * 2.0) / 25);
    items = [
      { name: `Смесь для стяжки пола М200/М300 (слой ${thick} мм, мешок 25 кг)`, unit: "меш.", qty: bags, price: p.screed_bag },
      { name: "Устройство цементно-песчаной стяжки по маякам", unit: "м²", qty: area, price: p.work_finish_m2 }
    ];
  } else if (fType === "plaster") {
    const bags = Math.ceil((area * thick * 0.9) / 30);
    items = [
      { name: `Штукатурка гипсовая (средний слой ${thick} мм, мешок 30 кг)`, unit: "меш.", qty: bags, price: p.plaster_bag },
      { name: "Штукатурка стен по маякам с глянцеванием", unit: "м²", qty: area, price: p.work_finish_m2 }
    ];
  } else {
    const sheets = Math.ceil((area / 3.0) * 1.1);
    const profiles = Math.ceil(area * 2.8);
    items = [
      { name: "Лист гипсокартонный ГКЛ 12.5 мм (2500×1200 мм)", unit: "шт.", qty: sheets, price: p.gkl_sheet },
      { name: "Профиль стоечный/направляющий ПП 60×27 и ПН 28×27", unit: "м.п.", qty: profiles, price: p.profile_m },
      { name: "Монтаж металлического каркаса и обшивка ГКЛ", unit: "м²", qty: area, price: p.work_finish_m2 }
    ];
  }

  const note = "Перед нанесением стяжки или штукатурки основание обеспылить и обработать грунтовкой глубокого проникновения. По периметру стяжки обязательна демпферная лента.";
  showResult("Смета: Черновые и отделочные работы", "finish", items, note);
}

function copyTextUniversal(text, msg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => alert(msg)).catch(() => fallbackCopy(text, msg));
  } else {
    fallbackCopy(text, msg);
  }
}

function fallbackCopy(text, msg) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand("copy");
    alert(msg);
  } catch (e) {
    alert("Не удалось скопировать автоматически.");
  }
  document.body.removeChild(ta);
}

// ЭКСПОРТ ЧИСТОГО КП В МОДАЛЬНОЕ ОКНО ПОВЕРХ ПРИЛОЖЕНИЯ (РАБОТАЕТ НА IPHONE И ANDROID)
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
        <td style="border:1px solid #d1d5db; padding:6px; text-align:center;">${i + 1}</td>
        <td style="border:1px solid #d1d5db; padding:6px;">${item.name}</td>
        <td style="border:1px solid #d1d5db; padding:6px; text-align:center;">${item.unit}</td>
        <td style="border:1px solid #d1d5db; padding:6px; text-align:right;">${item.qty}</td>
        <td style="border:1px solid #d1d5db; padding:6px; text-align:right;">${clientPrice.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="border:1px solid #d1d5db; padding:6px; text-align:right;"><strong>${clientRowSum.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
      </tr>
    `;
  });

  const headerInfo = (contractor || phone)
    ? `<div style="margin-bottom:12px; font-size:13px; color:#111;">
         ${contractor ? `<div><strong>Исполнитель:</strong> ${contractor}</div>` : ""}
         ${phone ? `<div><strong>Телефон для связи:</strong> ${phone}</div>` : ""}
       </div>`
    : "";

  let overlay = document.getElementById("kpMobileOverlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "kpMobileOverlay";
    overlay.style.cssText = "position:fixed; inset:0; background:#ffffff; color:#111827; z-index:99999; overflow-y:auto; padding:14px; font-family:Arial, sans-serif;";
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div style="max-width:760px; margin:0 auto;">
      <div style="display:flex; gap:8px; margin-bottom:12px; position:sticky; top:0; background:#fff; padding:8px 0; border-bottom:1px solid #e5e7eb;">
        <button onclick="document.getElementById('kpMobileOverlay').style.display='none'" style="flex:1; padding:10px; background:#374151; color:#fff; border:none; border-radius:8px; font-weight:bold; cursor:pointer;">← Назад</button>
        <button onclick="copyClientKpText()" style="flex:1.4; padding:10px; background:#2563eb; color:#fff; border:none; border-radius:8px; font-weight:bold; cursor:pointer;">Скопировать КП в чат</button>
        <button onclick="window.print()" style="flex:1; padding:10px; background:#16a34a; color:#fff; border:none; border-radius:8px; font-weight:bold; cursor:pointer;">Печать / PDF</button>
      </div>
      <div style="border:1px solid #d1d5db; border-radius:8px; padding:14px; background:#fff;">
        <h2 style="font-size:16px; margin:0 0 4px 0; color:#111;">КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ (РАСЧЁТ СТОИМОСТИ)</h2>
        <div style="color:#4b5563; margin-bottom:12px; font-size:12px;">${currentTitle} · Дата: ${today}</div>
        ${headerInfo}
        <div style="overflow-x:auto;">
          <table style="width:100%; border-collapse:collapse; font-size:12px; color:#111;">
            <thead>
              <tr style="background:#f3f4f6;">
                <th style="border:1px solid #d1d5db; padding:6px; width:28px;">№</th>
                <th style="border:1px solid #d1d5db; padding:6px; text-align:left;">Наименование работ и материалов</th>
                <th style="border:1px solid #d1d5db; padding:6px; width:44px;">Ед.</th>
                <th style="border:1px solid #d1d5db; padding:6px; width:56px; text-align:right;">Кол-во</th>
                <th style="border:1px solid #d1d5db; padding:6px; width:74px; text-align:right;">Цена (${cur})</th>
                <th style="border:1px solid #d1d5db; padding:6px; width:84px; text-align:right;">Сумма (${cur})</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div style="text-align:right; font-size:15px; font-weight:bold; margin-top:14px; color:#111;">
          ИТОГО К ОПЛАТЕ: ${totalClient.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur}
        </div>
        <div style="border-top:1px dashed #d1d5db; padding-top:8px; margin-top:16px; font-size:11px; color:#6b7280; text-align:right;">
          Сформировано в калькуляторе ${APP_CONFIG.CHANNEL_TAG}
        </div>
      </div>
    </div>
  `;
  overlay.style.display = "block";
}

function copyClientKpText() {
  const cur = NORMS_DB[currentRegion].currency;
  const contractor = document.getElementById("contractorName").value.trim();
  const phone = document.getElementById("contractorPhone").value.trim();
  const markup = parseFloat(document.getElementById("markupPercent").value) || 0;
  const mult = 1 + markup / 100;

  let lines = ["КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ", currentTitle];
  if (contractor) lines.push("Исполнитель: " + contractor);
  if (phone) lines.push("Телефон: " + phone);
  lines.push("------------------------");

  let totalClient = 0;
  currentItems.forEach((item, i) => {
    const clientPrice = +(item.price * mult).toFixed(2);
    const clientRowSum = +(clientPrice * item.qty).toFixed(2);
    totalClient += clientRowSum;
    lines.push((i + 1) + ". " + item.name + " — " + item.qty + " " + item.unit + " × " + clientPrice.toFixed(2) + " = " + clientRowSum.toFixed(2) + " " + cur);
  });

  lines.push("------------------------");
  lines.push("ИТОГО: " + totalClient.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + cur);
  lines.push("Сформировано в калькуляторе " + APP_CONFIG.CHANNEL_TAG);

  copyTextUniversal(lines.join("\n"), "Смета скопирована! Просто вставьте её в чат заказчику.");
}

// КОПИРОВАНИЕ ТАБЛИЦЫ ДЛЯ EXCEL / GOOGLE ТАБЛИЦ (РАБОТАЕТ НА IPHONE И ANDROID)
function exportExcel() {
  const cur = NORMS_DB[currentRegion].currency;
  const markup = parseFloat(document.getElementById("markupPercent").value) || 0;
  const mult = 1 + markup / 100;

  let rows = [
    ["№\tНаименование позиции\tЕд. изм.\tКол-во\tЦена себест. (" + cur + ")\tСумма себест. (" + cur + ")\tЦена клиента (" + cur + ")\tСумма клиента (" + cur + ")"]
  ];

  currentItems.forEach((item, i) => {
    const baseSum = (item.qty * item.price).toFixed(2).replace(".", ",");
    const cPrice = (item.price * mult).toFixed(2).replace(".", ",");
    const cSum = (item.qty * item.price * mult).toFixed(2).replace(".", ",");
    const qStr = String(item.qty).replace(".", ",");
    const pStr = String(item.price).replace(".", ",");
    rows.push((i + 1) + "\t" + item.name + "\t" + item.unit + "\t" + qStr + "\t" + pStr + "\t" + baseSum + "\t" + cPrice + "\t" + cSum);
  });

  copyTextUniversal(
    rows.join("\n"),
    "Таблица скопирована! Откройте Excel или Google Таблицы и нажмите «Вставить» — все цифры автоматически встанут по столбцам."
  );
}
