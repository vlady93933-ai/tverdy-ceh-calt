const tg = window.Telegram ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
}

let currentRegion = 'BY';
let currentTab = 'concrete';
let currentItems = [];
let currentNote = '';
let currentNormTitle = '';
let freeRunsUsed = parseInt(localStorage.getItem('tc_free_runs') || '0', 10);
let isProUnlocked = localStorage.getItem('tc_pro_unlocked') === 'true';

function initApp() {
  const badge = document.getElementById('statusBadge');
  if (badge) {
    if (!APP_CONFIG.ENABLE_PAYWALL) {
      badge.textContent = 'БЕТА-ТЕСТ: БЕСПЛАТНО';
      badge.className = 'badge badge-free';
    } else if (isProUnlocked) {
      badge.textContent = 'PRO ДОСТУП АКТИВЕН';
      badge.className = 'badge badge-pro';
    } else {
      const left = Math.max(0, APP_CONFIG.FREE_LIMIT - freeRunsUsed);
      badge.textContent = `БЕСПЛАТНЫХ РАСЧЁТОВ: ${left}`;
      badge.className = 'badge badge-limit';
    }
  }
  renderForm();
}

function setRegion(reg) {
  currentRegion = reg;
  document.getElementById('btnBY').classList.toggle('active', reg === 'BY');
  document.getElementById('btnRF').classList.toggle('active', reg === 'RF');
  renderForm();
  document.getElementById('resultCard').style.display = 'none';
}

function setTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  renderForm();
  document.getElementById('resultCard').style.display = 'none';
}

function renderForm() {
  const container = document.getElementById('formContainer');
  if (!container) return;

  if (currentTab === 'concrete') {
    container.innerHTML = `
      <h3>1. Бетон и фундаменты</h3>
      <div class="field">
        <label>Тип конструкции</label>
        <select id="c_type">
          <option value="strip">Ленточный фундамент</option>
          <option value="slab">Монолитная плита</option>
          <option value="piles">Буронабивные / забивные сваи (комплект)</option>
        </select>
      </div>
      <div class="field">
        <label>Длина / периметр (м)</label>
        <input type="number" id="c_len" value="32" step="0.1">
      </div>
      <div class="field">
        <label>Ширина ленты / плиты (м)</label>
        <input type="number" id="c_wid" value="0.4" step="0.05">
      </div>
      <div class="field">
        <label>Высота / толщина (м)</label>
        <input type="number" id="c_hei" value="0.8" step="0.05">
      </div>
      <div class="field">
        <label>Диаметр арматуры (мм)</label>
        <select id="c_dia">
          <option value="12">Ø 12 мм (А500С)</option>
          <option value="10">Ø 10 мм (А500С)</option>
          <option value="14">Ø 14 мм (А500С)</option>
        </select>
      </div>
      <div class="field">
        <label>Сезон бетонирования</label>
        <select id="c_season">
          <option value="summer">Лето (выше +5 °C)</option>
          <option value="winter">Зима (ниже +5 °C, прогрев / ПМД)</option>
        </select>
      </div>
    `;
  } else if (currentTab === 'masonry') {
    container.innerHTML = `
      <h3>2. Стены и кладка</h3>
      <div class="field">
        <label>Материал стен</label>
        <select id="m_type">
          <option value="gas">Газосиликатный блок (на клей)</option>
          <option value="brick">Кирпич рядовой / полнотелый (на раствор)</option>
        </select>
      </div>
      <div class="field">
        <label>Периметр стен (м)</label>
        <input type="number" id="m_perim" value="36" step="0.5">
      </div>
      <div class="field">
        <label>Высота этажа (м)</label>
        <input type="number" id="m_hei" value="2.8" step="0.1">
      </div>
      <div class="field">
        <label>Толщина стены (м)</label>
        <input type="number" id="m_thick" value="0.3" step="0.05">
      </div>
      <div class="field">
        <label>Площадь проёмов: окна и двери (м²)</label>
        <input type="number" id="m_open" value="8.5" step="0.5">
      </div>
    `;
  } else if (currentTab === 'frame') {
    container.innerHTML = `
      <h3>3. Дерево, каркасы и полы по лагам</h3>
      <div class="field">
        <label>Тип конструкции</label>
        <select id="f_type">
          <option value="walls">Каркасные стены (с утеплением)</option>
          <option value="floor">Перекрытие / пол по лагам</option>
        </select>
      </div>
      <div class="field">
        <label>Длина постройки / помещения (м)</label>
        <input type="number" id="f_len" value="8" step="0.1">
      </div>
      <div class="field">
        <label>Ширина / высота стен (м)</label>
        <input type="number" id="f_wid" value="4" step="0.1">
      </div>
      <div class="field">
        <label>Шаг стоек / лаг (мм)</label>
        <select id="f_step">
          <option value="600">600 мм (под стандартный утеплитель)</option>
          <option value="400">400 мм (усиленный шаг)</option>
          <option value="300">300 мм (под тяжёлый настил)</option>
        </select>
      </div>
      <div class="field">
        <label>Сечение доски</label>
        <select id="f_sec">
          <option value="150x50">50 × 150 мм</option>
          <option value="200x50">50 × 200 мм</option>
          <option value="100x50">50 × 100 мм</option>
        </select>
      </div>
    `;
  } else if (currentTab === 'roof') {
    container.innerHTML = `
      <h3>4. Кровля и стропильная система</h3>
      <div class="field">
        <label>Тип крыши</label>
        <select id="r_type">
          <option value="gable">Двускатная</option>
          <option value="single">Односкатная</option>
        </select>
      </div>
      <div class="field">
        <label>Длина по коньку (м)</label>
        <input type="number" id="r_len" value="9" step="0.1">
      </div>
      <div class="field">
        <label>Ширина одного ската (м)</label>
        <input type="number" id="r_wid" value="4.2" step="0.1">
      </div>
      <div class="field">
        <label>Покрытие</label>
        <select id="r_mat">
          <option value="proflist">Профлист / Металлочерепица</option>
          <option value="soft">Гибкая черепица (с ОСП)</option>
        </select>
      </div>
    `;
  } else if (currentTab === 'finish') {
    container.innerHTML = `
      <h3>5. Отделка и черновые работы</h3>
      <div class="field">
        <label>Вид работ</label>
        <select id="o_type">
          <option value="screed">Цементно-песчаная стяжка пола</option>
          <option value="plaster">Гипсовая штукатурка стен по маякам</option>
          <option value="gkl">Облицовка стен ГКЛ на металлокаркасе</option>
        </select>
      </div>
      <div class="field">
        <label>Площадь пола / стен (м²)</label>
        <input type="number" id="o_area" value="45" step="1">
      </div>
      <div class="field">
        <label>Средняя толщина слоя (мм)</label>
        <input type="number" id="o_thick" value="50" step="5">
      </div>
    `;
  }
}

function calculate() {
  if (APP_CONFIG.ENABLE_PAYWALL && !isProUnlocked) {
    if (freeRunsUsed >= APP_CONFIG.FREE_LIMIT) {
      openPaywall();
      return;
    }
    freeRunsUsed += 1;
    localStorage.setItem('tc_free_runs', String(freeRunsUsed));
    initApp();
  }

  const db = NORMS_DB[currentRegion];
  const p = db.prices;
  currentItems = [];

  if (currentTab === 'concrete') {
    const type = document.getElementById('c_type').value;
    const len = parseFloat(document.getElementById('c_len').value) || 0;
    const wid = parseFloat(document.getElementById('c_wid').value) || 0;
    const hei = parseFloat(document.getElementById('c_hei').value) || 0;
    const dia = parseInt(document.getElementById('c_dia').value, 10) || 12;
    const season = document.getElementById('c_season').value;

    const rawVol = len * wid * hei;
    const vol = +(rawVol * 1.03).toFixed(2);
    const weightPerM = dia === 10 ? 0.617 : (dia === 14 ? 1.21 : 0.888);
    const barsCount = type === 'slab' ? Math.ceil(len / 0.2) * 2 + Math.ceil(wid / 0.2) * 2 : 4;
    const rebarLen = type === 'slab'
      ? (Math.ceil(len / 0.2) * wid + Math.ceil(wid / 0.2) * len) * 2 * 1.08
      : len * barsCount * 1.12;
    const rebarTons = +((rebarLen * weightPerM) / 1000).toFixed(3);
    const wireKg = +(rebarTons * 12.5).toFixed(1);
    const boardM3 = type === 'slab' ? +((len + wid) * 2 * hei * 0.03 * 1.1).toFixed(2) : +(len * 2 * hei * 0.03 * 1.1).toFixed(2);

    currentItems.push({ name: 'Бетон товарный В20/В25 (с запасом 3%)', unit: 'м³', qty: vol, price: p.concrete_m3 });
    currentItems.push({ name: `Арматура А500С Ø${dia} мм (с нахлёстом 40d)`, unit: 'т', qty: rebarTons, price: p.rebar_t });
    currentItems.push({ name: 'Проволока вязальная + фиксаторы', unit: 'кг', qty: wireKg, price: p.wire_kg });
    currentItems.push({ name: 'Пиломатериал на опалубку (обрезной)', unit: 'м³', qty: boardM3, price: p.board_m3 });
    if (season === 'winter') {
      const pnsvM = Math.ceil(vol * 55);
      currentItems.push({ name: 'Кабель прогрева ПНСВ 1.2 + ПМД', unit: 'м', qty: pnsvM, price: p.pnsv_m });
    }
    currentItems.push({ name: 'Комплекс работ (опалубка, армирование, приёмка)', unit: 'м³', qty: vol, price: p.work_concrete });
    currentItems.push({ name: 'Доставка / автобетононасос', unit: 'усл.', qty: 1, price: 0 });

    currentNormTitle = db.norms.concrete;
    currentNote = season === 'winter'
      ? 'Контроль прораба (ЗИМА): Обязателен прогрев бетона до набора 50% марочной прочности. Защитный слой арматуры — не менее 40 мм.'
      : 'Контроль прораба: Защитный слой бетона при наличии подготовки — не менее 40 мм (без подготовки — 70 мм). Обязательно глубинное вибрирование при укладке.';

  } else if (currentTab === 'masonry') {
    const type = document.getElementById('m_type').value;
    const perim = parseFloat(document.getElementById('m_perim').value) || 0;
    const hei = parseFloat(document.getElementById('m_hei').value) || 0;
    const thick = parseFloat(document.getElementById('m_thick').value) || 0;
    const open = parseFloat(document.getElementById('m_open').value) || 0;

    const area = Math.max(0, perim * hei - open);
    const vol = +(area * thick * 1.03).toFixed(2);

    if (type === 'gas') {
      const bags = Math.ceil(vol * 1.1);
      const meshM = Math.ceil(perim * Math.floor(hei / 0.75));
      currentItems.push({ name: 'Блок газосиликатный D500 (с учётом боя 3%)', unit: 'м³', qty: vol, price: p.gasblock_m3 });
      currentItems.push({ name: 'Клей для газосиликата (мешок 25 кг)', unit: 'шт.', qty: bags, price: p.glue_bag });
      currentItems.push({ name: 'Армирование кладки (сетка / стержень)', unit: 'м.п.', qty: meshM, price: p.mesh_m });
      currentItems.push({ name: 'Кладка стен из газосиликатных блоков', unit: 'м³', qty: vol, price: p.work_masonry });
    } else {
      const bricks = Math.ceil(vol * 395);
      const bags = Math.ceil(vol * 4.5);
      currentItems.push({ name: 'Кирпич рядовой полнотелый (с учётом боя)', unit: 'шт.', qty: bricks, price: p.brick_pcs });
      currentItems.push({ name: 'Кладочная смесь М150 (мешок 25 кг)', unit: 'шт.', qty: bags, price: p.glue_bag });
      currentItems.push({ name: 'Кладка кирпичных стен', unit: 'м³', qty: vol, price: p.work_masonry * 1.35 });
    }
    currentNormTitle = db.norms.masonry;
    currentNote = 'Контроль прораба: Обязательна отсечная гидроизоляция по обрезу фундамента. Армирование 1-го ряда и подоконных зон обязательно.';

  } else if (currentTab === 'frame') {
    const type = document.getElementById('f_type').value;
    const len = parseFloat(document.getElementById('f_len').value) || 0;
    const wid = parseFloat(document.getElementById('f_wid').value) || 0;
    const step = (parseInt(document.getElementById('f_step').value, 10) || 600) / 1000;
    const sec = document.getElementById('f_sec').value;

    const secArea = sec === '200x50' ? 0.01 : (sec === '100x50' ? 0.005 : 0.0075);
    const thickIns = sec === '200x50' ? 0.2 : (sec === '100x50' ? 0.1 : 0.15);

    let area = 0;
    let totalLinearM = 0;
    if (type === 'walls') {
      const perim = (len + wid) * 2;
      area = +(perim * 2.7).toFixed(1);
      const racks = Math.ceil(perim / step) + 6;
      totalLinearM = (racks * 2.7 + perim * 3) * 1.12;
    } else {
      area = +(len * wid).toFixed(1);
      const joists = Math.ceil(len / step) + 1;
      totalLinearM = (joists * wid + (len + wid) * 2) * 1.12;
    }

    const boardM3 = +(totalLinearM * secArea).toFixed(2);
    const insM3 = +(area * thickIns * 1.05).toFixed(2);
    const membraneM2 = Math.ceil(area * 2.15);
    const fastenersKg = Math.ceil(boardM3 * 6.5);

    currentItems.push({ name: `Доска обрезная ${sec} (с коэф. раскроя 1.12)`, unit: 'м³', qty: boardM3, price: p.board_m3 });
    currentItems.push({ name: `Утеплитель базальтовый (${thickIns * 1000} мм)`, unit: 'м³', qty: insM3, price: p.insulation_m3 });
    currentItems.push({ name: 'Плёнки (пароизоляция + ветровлагозащита)', unit: 'м²', qty: membraneM2, price: p.membrane_m2 });
    currentItems.push({ name: 'Крепёж (гвозди ершёные, саморезы, уголки)', unit: 'кг', qty: fastenersKg, price: p.fasteners_kg });
    currentItems.push({ name: 'Монтаж каркаса, утепление и плёнки', unit: 'м²', qty: area, price: p.work_frame });

    currentNormTitle = db.norms.frame;
    currentNote = 'Контроль прораба: Пиломатериал камерной сушки или антисептирование. Проклейка всех стыков пароизоляции специализированным скотчем обязательна.';

  } else if (currentTab === 'roof') {
    const type = document.getElementById('r_type').value;
    const len = parseFloat(document.getElementById('r_len').value) || 0;
    const wid = parseFloat(document.getElementById('r_wid').value) || 0;
    const mat = document.getElementById('r_mat').value;

    const mult = type === 'gable' ? 2 : 1;
    const area = +(len * wid * mult).toFixed(1);
    const coverArea = +(area * 1.12).toFixed(1);
    const raftersCount = (Math.ceil(len / 0.6) + 1) * mult;
    const boardM3 = +((raftersCount * wid * 0.0075 + area * 0.015) * 1.1).toFixed(2);
    const membraneM2 = Math.ceil(area * 1.15);

    currentItems.push({
      name: mat === 'proflist' ? 'Профлист / Металлочерепица (с нахлёстом)' : 'Гибкая черепица + подкладочный ковёр',
      unit: 'м²',
      qty: coverArea,
      price: p.roof_m2
    });
    currentItems.push({ name: 'Стропила + обрешётка + контробрешётка', unit: 'м³', qty: boardM3, price: p.board_m3 });
    currentItems.push({ name: 'Гидро-ветрозащитная мембрана', unit: 'м²', qty: membraneM2, price: p.membrane_m2 });
    currentItems.push({ name: 'Кровельные саморезы и доборные планки', unit: 'компл.', qty: Math.ceil(area / 10), price: p.roof_acc });
    currentItems.push({ name: 'Монтаж стропильной системы и кровли', unit: 'м²', qty: area, price: p.work_roof });

    currentNormTitle = db.norms.roof;
    currentNote = 'Контроль прораба: Обязателен вентзазор 50 мм по контробрешётке. Капельник конденсата выводится строго в водосточный жёлоб.';

  } else if (currentTab === 'finish') {
    const type = document.getElementById('o_type').value;
    const area = parseFloat(document.getElementById('o_area').value) || 0;
    const thick = parseFloat(document.getElementById('o_thick').value) || 0;

    if (type === 'screed') {
      const bags = Math.ceil((area * thick * 1.9) / 25);
      const primerL = Math.ceil(area * 0.25);
      currentItems.push({ name: 'Смесь для стяжки М150/М200 (мешок 25 кг)', unit: 'шт.', qty: bags, price: p.screed_bag });
      currentItems.push({ name: 'Грунтовка глубокого проникновения + демпфер', unit: 'л', qty: primerL, price: p.primer_l });
      currentItems.push({ name: 'Устройство стяжки по маякам', unit: 'м²', qty: area, price: p.work_screed });
    } else if (type === 'plaster') {
      const bags = Math.ceil((area * thick * 0.9) / 30);
      const primerL = Math.ceil(area * 0.3);
      currentItems.push({ name: 'Штукатурка гипсовая (мешок 30 кг)', unit: 'шт.', qty: bags, price: p.plaster_bag });
      currentItems.push({ name: 'Грунтовка + маяки штукатурные', unit: 'л', qty: primerL, price: p.primer_l });
      currentItems.push({ name: 'Штукатурка стен по маякам', unit: 'м²', qty: area, price: p.work_plaster });
    } else {
      const sheets = Math.ceil((area / 3) * 1.08);
      const profM = Math.ceil(area * 2.8);
      currentItems.push({ name: 'Лист ГКЛ 2500×1200×12.5 мм', unit: 'шт.', qty: sheets, price: p.gkl_sheet });
      currentItems.push({ name: 'Профиль ПП 60×27 / ПН 28×27 + подвесы', unit: 'м.п.', qty: profM, price: p.profile_m });
      currentItems.push({ name: 'Монтаж каркаса и обшивка ГКЛ', unit: 'м²', qty: area, price: p.work_gkl });
    }
    currentNormTitle = db.norms.finish;
    currentNote = 'Контроль прораба: Обеспыливание и грунтование основания перед нанесением. При толщине гипсовой штукатурки свыше 30 мм — армирование сеткой.';
  }

  document.getElementById('normRef').textContent = `Основание: ${currentNormTitle}`;
  document.getElementById('foremanNote').textContent = currentNote;
  renderTable();
  const resCard = document.getElementById('resultCard');
  resCard.style.display = 'block';
  resCard.scrollIntoView({ behavior: 'smooth' });
}

function renderTable() {
  const tbody = document.getElementById('estimateBody');
  const curr = NORMS_DB[currentRegion].currency;
  document.getElementById('thCurrency').textContent = `Цена (${curr})`;

  tbody.innerHTML = '';
  currentItems.forEach((item, idx) => {
    const sum = +(item.qty * item.price).toFixed(2);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="text" class="tbl-input name-inp" value="${item.name}" onchange="updateItem(${idx}, 'name', this.value)"></td>
      <td class="unit-cell">${item.unit}</td>
      <td><input type="number" class="tbl-input num-inp" value="${item.qty}" step="0.01" onchange="updateItem(${idx}, 'qty', this.value)"></td>
      <td><input type="number" class="tbl-input num-inp" value="${item.price}" step="0.1" onchange="updateItem(${idx}, 'price', this.value)"></td>
      <td class="sum-cell">${sum.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td><button class="del-btn" onclick="deleteItem(${idx})">×</button></td>
    `;
    tbody.appendChild(tr);
  });

  recalcTotals();
}

function updateItem(idx, field, val) {
  if (field === 'name') {
    currentItems[idx].name = val;
  } else {
    currentItems[idx][field] = parseFloat(val) || 0;
  }
  renderTable();
}

function deleteItem(idx) {
  currentItems.splice(idx, 1);
  renderTable();
}

function addCustomRow() {
  currentItems.push({ name: 'Дополнительные работы / материал', unit: 'шт.', qty: 1, price: 0 });
  renderTable();
}

function recalcTotals() {
  const curr = NORMS_DB[currentRegion].currency;
  const markup = parseFloat(document.getElementById('markupPct').value) || 0;
  const baseTotal = currentItems.reduce((acc, it) => acc + it.qty * it.price, 0);
  const clientTotal = baseTotal * (1 + markup / 100);

  document.getElementById('baseTotal').textContent = `${baseTotal.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${curr}`;
  document.getElementById('clientTotal').textContent = `${clientTotal.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${curr}`;
}

function getClientRows() {
  const markup = parseFloat(document.getElementById('markupPct').value) || 0;
  const mult = 1 + markup / 100;
  return currentItems.map((it, i) => {
    const cPrice = +(it.price * mult).toFixed(2);
    const cSum = +(it.qty * cPrice).toFixed(2);
    return {
      num: i + 1,
      name: it.name,
      unit: it.unit,
      qty: it.qty,
      price: cPrice,
      sum: cSum
    };
  });
}

function openPrintModal() {
  const company = (document.getElementById('companyName').value || '').trim();
  const phone = (document.getElementById('companyPhone').value || '').trim();
  const curr = NORMS_DB[currentRegion].currency;
  const rows = getClientRows();
  const total = rows.reduce((a, r) => a + r.sum, 0);
  const today = new Date().toLocaleDateString('ru-RU');

  let modal = document.getElementById('kpPrintModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'kpPrintModal';
    modal.style.cssText = 'position:fixed;inset:0;background:#ffffff;color:#111827;z-index:9999;overflow-y:auto;padding:16px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;';
    document.body.appendChild(modal);
  }

  const rowsHtml = rows.map(r => `
    <tr>
      <td style="border:1px solid #d1d5db;padding:6px;text-align:center;">${r.num}</td>
      <td style="border:1px solid #d1d5db;padding:6px;">${r.name}</td>
      <td style="border:1px solid #d1d5db;padding:6px;text-align:center;">${r.unit}</td>
      <td style="border:1px solid #d1d5db;padding:6px;text-align:right;">${r.qty}</td>
      <td style="border:1px solid #d1d5db;padding:6px;text-align:right;">${r.price.toFixed(2)}</td>
      <td style="border:1px solid #d1d5db;padding:6px;text-align:right;font-weight:600;">${r.sum.toFixed(2)}</td>
    </tr>
  `).join('');

  modal.innerHTML = `
    <div style="max-width:720px;margin:0 auto;">
      <div class="no-print" style="display:flex;gap:8px;margin-bottom:14px;position:sticky;top:0;background:#fff;padding:8px 0;border-bottom:1px solid #e5e7eb;">
        <button onclick="document.getElementById('kpPrintModal').style.display='none'" style="flex:1;padding:10px;background:#374151;color:#fff;border:none;border-radius:8px;font-weight:600;cursor:pointer;">← Назад в калькулятор</button>
        <button onclick="copyKpText()" style="flex:1;padding:10px;background:#2563eb;color:#fff;border:none;border-radius:8px;font-weight:600;cursor:pointer;">Скопировать текстом</button>
        <button onclick="window.print()" style="flex:1;padding:10px;background:#16a34a;color:#fff;border:none;border-radius:8px;font-weight:600;cursor:pointer;">Печать / PDF</button>
      </div>

      <div style="border:1px solid #e5e7eb;border-radius:8px;padding:16px;background:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111827;padding-bottom:10px;margin-bottom:12px;">
          <div>
            <div style="font-size:18px;font-weight:700;">КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ / СМЕТА</div>
            <div style="font-size:12px;color:#4b5563;margin-top:2px;">Дата расчёта: ${today}</div>
          </div>
          <div style="text-align:right;font-size:13px;">
            ${company ? `<div style="font-weight:700;">${company}</div>` : ''}
            ${phone ? `<div>Тел.: ${phone}</div>` : ''}
          </div>
        </div>

        <div style="font-size:12px;color:#374151;margin-bottom:10px;">
          Нормативная база расчёта: <strong>${currentNormTitle}</strong>
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#f3f4f6;">
              <th style="border:1px solid #d1d5db;padding:6px;width:28px;">№</th>
              <th style="border:1px solid #d1d5db;padding:6px;text-align:left;">Наименование работ / материалов</th>
              <th style="border:1px solid #d1d5db;padding:6px;width:44px;">Ед.</th>
              <th style="border:1px solid #d1d5db;padding:6px;width:58px;">Кол-во</th>
              <th style="border:1px solid #d1d5db;padding:6px;width:72px;">Цена, ${curr}</th>
              <th style="border:1px solid #d1d5db;padding:6px;width:82px;">Сумма, ${curr}</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div style="margin-top:14px;text-align:right;font-size:16px;font-weight:700;">
          ИТОГО ПО СМЕТЕ: ${total.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${curr}
        </div>

        <div style="margin-top:18px;padding-top:8px;border-top:1px dashed #d1d5db;font-size:11px;color:#6b7280;text-align:center;">
          Сформировано в калькуляторе @tverdy_ceh
        </div>
      </div>
    </div>
  `;
  modal.style.display = 'block';
}

function copyTextFallback(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      alert(successMsg);
    }).catch(() => {
      fallbackTextarea(text, successMsg);
    });
  } else {
    fallbackTextarea(text, successMsg);
  }
}

function fallbackTextarea(text, successMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand('copy');
    alert(successMsg);
  } catch (e) {
    alert('Не удалось скопировать автоматически. Выделите текст вручную.');
  }
  document.body.removeChild(ta);
}

function copyKpText() {
  const company = (document.getElementById('companyName').value || '').trim();
  const phone = (document.getElementById('companyPhone').value || '').trim();
  const curr = NORMS_DB[currentRegion].currency;
  const rows = getClientRows();
  const total = rows.reduce((a, r) => a + r.sum, 0);

  let lines = ['КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ / СМЕТА'];
  if (company) lines.push(`Исполнитель: ${company}`);
  if (phone) lines.push(`Телефон: ${phone}`);
  lines.push(`Нормы: ${currentNormTitle}`);
  lines.push('--------------------------------');
  rows.forEach(r => {
    lines.push(`${r.num}. ${r.name} — ${r.qty} ${r.unit} × ${r.price.toFixed(2)} = ${r.sum.toFixed(2)} ${curr}`);
  });
  lines.push('--------------------------------');
  lines.push(`ИТОГО: ${total.toFixed(2)} ${curr}`);
  lines.push('Сформировано в калькуляторе @tverdy_ceh');

  copyTextFallback(lines.join('\n'), 'Готовая смета скопирована! Вставьте её в чат заказчику.');
}

function copyExcelTable() {
  const curr = NORMS_DB[currentRegion].currency;
  const markup = parseFloat(document.getElementById('markupPct').value) || 0;
  const mult = 1 + markup / 100;

  let tsv = [`№\tНаименование\tЕд.\tКол-во\tЦена закупки (${curr})\tСумма закупки (${curr})\tЦена для клиента (${curr})\tСумма для клиента (${curr})`];
  currentItems.forEach((it, i) => {
    const bSum = (it.qty * it.price).toFixed(2).replace('.', ',');
    const cPrice = (it.price * mult).toFixed(2).replace('.', ',');
    const cSum = (it.qty * it.price * mult).toFixed(2).replace('.', ',');
    const qStr = String(it.qty).replace('.', ',');
    const pStr = String(it.price).replace('.', ',');
    tsv.push(`${i + 1}\t${it.name}\t${it.unit}\t${qStr}\t${pStr}\t${bSum}\t${cPrice}\t${cSum}`);
  });

  copyTextFallback(
    tsv.join('\n'),
    'Таблица скопирована для Excel / Google Таблиц! Откройте таблицу и нажмите «Вставить» — все цифры встанут по столбцам.'
  );
}

// Переопределяем функции скачивания под мобильный Telegram WebApp
window.downloadPDF = openPrintModal;
window.downloadExcel = copyExcelTable;

function openPaywall() {
  document.getElementById('paywallModal').style.display = 'flex';
}

function closePaywall() {
  document.getElementById('paywallModal').style.display = 'none';
}

function buyPlan(plan) {
  if (tg) {
    tg.sendData(JSON.stringify({ action: 'buy_stars', plan: plan }));
    tg.close();
  } else {
    alert('Оплата Telegram Stars работает при запуске внутри бота @tverdy_ceh_calc_bot.');
  }
}

document.addEventListener('DOMContentLoaded', initApp);
