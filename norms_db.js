const APP_CONFIG = {
  // По умолчанию включён БЕСПЛАТНЫЙ БЕТА-ТЕСТ для набора аудитории в @tverdy_ceh.
  // Когда наберёте 700–1000 подписчиков, поменяйте false на true — включится Paywall (3 бесплатных расчёта + Telegram Stars).
  ENABLE_PAYWALL: false,
  FREE_LIMIT: 3,
  CHANNEL_TAG: "@tverdy_ceh"
};

const NORMS_DB = {
  RB: {
    currency: "BYN",
    norms: {
      concrete: "СП 5.03.01-2020, СН 1.03.01-2019, НРР-2022",
      masonry: "СП 5.02.01-2021, НРР-2022",
      wood: "СП 5.05.01-2021 (Изм. №2), НРР-2022",
      roof: "СН 5.08.01-2019, НРР-2022",
      finish: "СН 1.03.04-2020, НРР-2022"
    },
    prices: {
      concrete_m3: 245,
      rebar_t: 2450,
      wire_kg: 7.5,
      formwork_m3: 480,
      pnsv_m: 0.35,
      work_concrete_m3: 135,
      gas_block_m3: 165,
      glue_bag: 14.5,
      brick_pcs: 0.95,
      mortar_bag: 11.0,
      work_masonry_m3: 95,
      timber_m3: 520,
      insulation_m3: 115,
      membrane_m2: 2.4,
      fasteners_kg: 12.0,
      work_wood_m2: 42,
      roof_sheet_m2: 26.5,
      work_roof_m2: 38,
      screed_bag: 10.5,
      plaster_bag: 18.0,
      gkl_sheet: 24.0,
      profile_m: 3.2,
      work_finish_m2: 22
    }
  },
  RF: {
    currency: "RUB",
    norms: {
      concrete: "СП 63.13330.2018, СП 70.13330.2012, ГЭСН",
      masonry: "СП 15.13330.2020, ГЭСН",
      wood: "СП 64.13330.2017, СП 31-105-2002, ГЭСН",
      roof: "СП 17.13330.2017, ГЭСН",
      finish: "СП 71.13330.2017, ГЭСН"
    },
    prices: {
      concrete_m3: 6800,
      rebar_t: 66000,
      wire_kg: 210,
      formwork_m3: 16500,
      pnsv_m: 9.5,
      work_concrete_m3: 4200,
      gas_block_m3: 5400,
      glue_bag: 420,
      brick_pcs: 26,
      mortar_bag: 310,
      work_masonry_m3: 2900,
      timber_m3: 17500,
      insulation_m3: 3400,
      membrane_m2: 75,
      fasteners_kg: 360,
      work_wood_m2: 1250,
      roof_sheet_m2: 780,
      work_roof_m2: 1150,
      screed_bag: 310,
      plaster_bag: 540,
      gkl_sheet: 690,
      profile_m: 95,
      work_finish_m2: 650
    }
  }
};

// Вес 1 п.м. арматуры А500С / А240 (кг) по ГОСТ 34028-2016
const REBAR_WEIGHT = {
  "6": 0.222,
  "8": 0.395,
  "10": 0.617,
  "12": 0.888,
  "14": 1.21
};
