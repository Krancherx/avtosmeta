/* ==========================================================================
   Стартовые данные «Сметы»
   История Hyundai i30 перенесена из заметки «То Хендай» (10.12.2026).
   Стоимость и даты в заметке отсутствуют — они не выдуманы.
   ========================================================================== */

(function () {
  'use strict';

  /* Подсказки для поля «Что сделано». id совпадает с id пункта регламента,
     если работа входит в регламент. */
  window.AVTO_CATALOG = [
    { id: 'oil_filter', title: 'Масло ДВС + масляный фильтр', aliases: ['масло', 'масло фильтр', 'масляный фильтр', 'замена масла', 'замена масла и фильтра', 'масло двигателя', 'масло и фильтр'] },
    { id: 'cabin_filter', title: 'Салонный фильтр', aliases: ['фильтр салона', 'салонник', 'фильтр салонный'] },
    { id: 'air_filter', title: 'Воздушный фильтр', aliases: ['фильтр воздуха', 'воздушный фильтр двигателя'] },
    { id: 'spark_plugs', title: 'Свечи зажигания', aliases: ['свечи', 'свечи зажигания 1 и 2'] },
    { id: 'brake_fluid', title: 'Тормозная жидкость', aliases: ['тормозуха', 'жидкость тормозная'] },
    { id: 'coolant', title: 'Охлаждающая жидкость (антифриз)', aliases: ['антифриз', 'охлаждайка', 'жидкость охлаждения'] },
    { id: 'transmission_oil', title: 'Масло МКПП', aliases: ['трансмиссионное масло', 'масло коробки', 'масло кпп'] },
    { id: 'drive_belt', title: 'Ремень навесного оборудования', aliases: ['ремень', 'ремень генератора', 'приводной ремень', 'ремень навесного'] },
    { id: 'fuel_filter', title: 'Топливный фильтр', aliases: ['топливник', 'фильтр топлива'] },
    { id: 'front_brake_pads', title: 'Передние тормозные колодки', aliases: ['передние колодки', 'колодки передние', 'колодки'] },
    { id: 'rear_brake_pads', title: 'Задние тормозные колодки', aliases: ['задние колодки', 'колодки задние'] },
    { id: 'front_brake_discs', title: 'Передние тормозные диски', aliases: ['передние диски', 'диски тормозные', 'диски передние'] },
    { id: 'rear_brake_discs', title: 'Задние тормозные диски', aliases: ['задние диски'] },
    { id: 'caliper_service', title: 'Обслуживание суппортов', aliases: ['суппорта', 'обслуживание тормозных суппортов', 'смазка суппортов'] },
    { id: 'wheel_bearing', title: 'Ступичный подшипник', aliases: ['подшипник ступицы', 'ступичный подшипник', 'подшипник передний', 'потшибник'] },
    { id: 'rear_hub', title: 'Задняя ступица', aliases: ['ступица задняя', 'задняя ступица'] },
    { id: 'exhaust', title: 'Ремонт выпускной системы', aliases: ['гофра', 'пламегаситель', 'заварка коллектора', 'глушитель', 'выпуск'] },
    { id: 'steering_rack', title: 'Рулевая рейка', aliases: ['рейка', 'рулевая'] },
    { id: 'ball_joint', title: 'Шаровая опора', aliases: ['шаровая', 'шаровые опоры'] },
    { id: 'control_arm_bushing', title: 'Плавающий сайлентблок', aliases: ['сайлентблок', 'плавающий сайлентблок', 'рычаг'] },
    { id: 'intake_gasket', title: 'Прокладка крышки коллектора', aliases: ['прокладка коллектора', 'прокладка крышки коллектора'] },
    { id: 'wheel_alignment', title: 'Сход-развал', aliases: ['развал', 'сход развал', 'регулировка углов установки колес'] },
    { id: 'front_springs_shocks', title: 'Пружины и амортизаторы', aliases: ['амортизаторы', 'пружины', 'стойки', 'передние амортизаторы'] },
    { id: 'water_pump', title: 'Помпа', aliases: ['водяной насос', 'помпа охлаждения', 'насос охлаждающей жидкости'] },
    { id: 'ignition_coil', title: 'Катушка зажигания', aliases: ['катушка', 'катушка зажигания'] },
    { id: 'starter_repair', title: 'Ремонт стартера', aliases: ['стартер', 'капитальный ремонт стартера', 'кап ремонт стартер'] },
    { id: 'clutch', title: 'Сцепление', aliases: ['замена сцепления', 'комплект сцепления'] },
    { id: 'clutch_fork', title: 'Лапка сцепления', aliases: ['вилка сцепления', 'лапка'] },
    { id: 'crankshaft_seal', title: 'Сальник коленвала', aliases: ['сальник коленчатого вала', 'сальник коленвала'] },
    { id: 'timing_belt', title: 'Ремень ГРМ', aliases: ['грм', 'ремень грм'] },
    { id: 'timing_chain', title: 'Цепь ГРМ', aliases: ['цепь', 'цепь грм'] },
    { id: 'battery', title: 'Аккумулятор', aliases: ['акб', 'батарея'] },
    { id: 'tires', title: 'Шины', aliases: ['резина', 'колеса', 'шиномонтаж'] },
    { id: 'other', title: 'Другое', aliases: ['прочее'] }
  ];

  /* Регламент — стартовый, предварительный.
     Hyundai i30 (2010): ориентир — базовый бензиновый регламент i30 / G4FC,
     нормальные условия. Nissan Almera (2004): базовый бензиновый регламент
     Almera N16 (1.5/1.6), нормальные условия.
     Все интервалы редактируются в приложении. */
  window.AVTO_SCHEDULES = {
    hyundai: [
      { id: 'oil_filter', name: 'Моторное масло + масляный фильтр', shortName: 'Масло ДВС', intervalKm: 15000, intervalMonths: 12 },
      { id: 'cabin_filter', name: 'Салонный фильтр', shortName: 'Салонный фильтр', intervalKm: 15000, intervalMonths: 12 },
      { id: 'air_filter', name: 'Воздушный фильтр', shortName: 'Воздушный фильтр', intervalKm: 30000, intervalMonths: 24 },
      { id: 'spark_plugs', name: 'Свечи зажигания', shortName: 'Свечи', intervalKm: 40000, intervalMonths: 24 },
      { id: 'brake_fluid', name: 'Тормозная жидкость', shortName: 'Тормозная жидкость', intervalKm: 40000, intervalMonths: 24 },
      { id: 'coolant', name: 'Охлаждающая жидкость (антифриз)', shortName: 'Антифриз', intervalKm: 120000, intervalMonths: 60 },
      { id: 'transmission_oil', name: 'Масло МКПП', shortName: 'Масло МКПП', intervalKm: 60000, intervalMonths: 0 },
      { id: 'drive_belt', name: 'Ремень навесного оборудования', shortName: 'Ремень навесного', intervalKm: 60000, intervalMonths: 0 },
      { id: 'fuel_filter', name: 'Топливный фильтр', shortName: 'Топливный фильтр', intervalKm: 60000, intervalMonths: 0 }
    ],
    nissan: [
      { id: 'oil_filter', name: 'Моторное масло + масляный фильтр', shortName: 'Масло ДВС', intervalKm: 15000, intervalMonths: 12 },
      { id: 'air_filter', name: 'Воздушный фильтр', shortName: 'Воздушный фильтр', intervalKm: 15000, intervalMonths: 12 },
      { id: 'cabin_filter', name: 'Салонный фильтр', shortName: 'Салонный фильтр', intervalKm: 15000, intervalMonths: 12 },
      { id: 'spark_plugs', name: 'Свечи зажигания', shortName: 'Свечи', intervalKm: 30000, intervalMonths: 24 },
      { id: 'brake_fluid', name: 'Тормозная жидкость', shortName: 'Тормозная жидкость', intervalKm: 30000, intervalMonths: 24 },
      { id: 'coolant', name: 'Охлаждающая жидкость (антифриз)', shortName: 'Антифриз', intervalKm: 90000, intervalMonths: 60 },
      { id: 'drive_belt', name: 'Ремень навесного оборудования', shortName: 'Ремень навесного', intervalKm: 60000, intervalMonths: 0 }
    ]
  };

  function pad2(n) { return String(n).padStart(2, '0'); }
  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function makeVisit(carId, index, data) {
    const visitId = carId + '-v' + pad2(index + 1);
    return {
      id: visitId,
      mileage: data.mileage,
      date: data.date || null,
      dateEstimated: Boolean(data.dateEstimated),
      sourceText: data.raw || '',
      importNote: data.importNote || '',
      items: data.items.map(function (row, itemIndex) {
        return {
          id: visitId + '-i' + (itemIndex + 1),
          categoryId: row[0],
          title: row[1],
          partsCost: null,
          laborCost: null
        };
      })
    };
  }

  /* Сверху вниз — как в исходной заметке. */
  const hyundaiRaw = [
    {
      mileage: 300000,
      date: '2026-12-10',
      dateEstimated: true,
      raw: '300000 масло фильтр передние колодки обслуживание суппортов',
      items: [
        ['oil_filter', 'Масло ДВС + масляный фильтр'],
        ['front_brake_pads', 'Передние тормозные колодки'],
        ['caliper_service', 'Обслуживание суппортов']
      ]
    },
    {
      mileage: 296900,
      raw: '296900 передний левый потшибник',
      items: [
        ['wheel_bearing', 'Передний левый ступичный подшипник']
      ]
    },
    {
      mileage: 295000,
      raw: '295000 гофра, заварка коллектор, пламегаситель.',
      items: [
        ['exhaust', 'Гофра, заварка коллектора, пламегаситель']
      ]
    },
    {
      mileage: 290800,
      raw: '290800 масло фильтр',
      items: [
        ['oil_filter', 'Масло ДВС + масляный фильтр']
      ]
    },
    {
      mileage: 285000,
      raw: '285000 рулевая рейка масло фильтр',
      items: [
        ['steering_rack', 'Рулевая рейка'],
        ['oil_filter', 'Масло ДВС + масляный фильтр']
      ]
    },
    {
      mileage: 284700,
      raw: '284700 левая шаровая опора',
      items: [
        ['ball_joint', 'Левая шаровая опора']
      ]
    },
    {
      mileage: 282900,
      raw: '282900 левый плавающий сайлентблок',
      items: [
        ['control_arm_bushing', 'Левый плавающий сайлентблок']
      ]
    },
    {
      mileage: 276300,
      raw: '276300 передний левый потшибник, задняя ступица правая, прокладка крышки коллектора, масло, сход развал',
      items: [
        ['wheel_bearing', 'Передний левый ступичный подшипник'],
        ['rear_hub', 'Задняя правая ступица'],
        ['intake_gasket', 'Прокладка крышки коллектора'],
        ['oil_filter', 'Масло ДВС + масляный фильтр'],
        ['wheel_alignment', 'Сход-развал']
      ]
    },
    {
      mileage: 276000,
      raw: '276000 пружины передние и амортизаторы помпа ремень фильтр салонный',
      importNote: 'В заметке указано просто «ремень» — работа отнесена к ремню навесного оборудования. При необходимости отредактируйте.',
      items: [
        ['front_springs_shocks', 'Передние пружины и амортизаторы'],
        ['water_pump', 'Помпа'],
        ['drive_belt', 'Ремень навесного оборудования'],
        ['cabin_filter', 'Салонный фильтр']
      ]
    },
    {
      mileage: 274000,
      raw: '274000 свечи 1 и 2 катушка слева',
      items: [
        ['spark_plugs', 'Свечи зажигания (1 и 2)'],
        ['ignition_coil', 'Катушка зажигания слева']
      ]
    },
    {
      mileage: 272000,
      raw: '272000 кап ремонт стартер',
      items: [
        ['starter_repair', 'Капитальный ремонт стартера']
      ]
    },
    {
      mileage: 268400,
      raw: '268400 масло фильтр',
      items: [
        ['oil_filter', 'Масло ДВС + масляный фильтр']
      ]
    },
    {
      mileage: 259000,
      raw: '259000 сцепление масло лапка сальник коленвала',
      items: [
        ['clutch', 'Сцепление'],
        ['oil_filter', 'Масло ДВС + масляный фильтр'],
        ['clutch_fork', 'Лапка сцепления'],
        ['crankshaft_seal', 'Сальник коленвала']
      ]
    },
    {
      mileage: 258500,
      raw: '258500 масло фильтр; передние тормозные диски колодки; правый плавающий сайлентблок',
      items: [
        ['oil_filter', 'Масло ДВС + масляный фильтр'],
        ['front_brake_discs', 'Передние тормозные диски'],
        ['front_brake_pads', 'Передние тормозные колодки'],
        ['control_arm_bushing', 'Правый плавающий сайлентблок']
      ]
    }
  ];

  window.createAvtoSeed = function () {
    const hyundaiVisits = hyundaiRaw.map(function (row, index) {
      return makeVisit('hyundai', index, row);
    });

    return {
      version: 1,
      selectedCarId: 'hyundai',
      forecastPercent: 5,
      cars: [
        {
          id: 'hyundai',
          make: 'Hyundai',
          model: 'i30',
          year: 2010,
          currentMileage: 300000,
          schedule: clone(window.AVTO_SCHEDULES.hyundai),
          visits: hyundaiVisits
        },
        {
          id: 'nissan',
          make: 'Nissan',
          model: 'Almera',
          year: 2004,
          currentMileage: 249000,
          schedule: clone(window.AVTO_SCHEDULES.nissan),
          visits: []
        }
      ]
    };
  };
})();
