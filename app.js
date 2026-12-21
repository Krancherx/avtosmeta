/* ==========================================================================
   Смета — логика приложения
   Чистый JavaScript, без сборки и внешних зависимостей.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'avtosmeta.v1';
  const SYNC_STORAGE_KEY = 'avtosmeta.sync.v1';
  const SYNC_CONFIG = {
    owner: 'Krancherx',
    repo: 'avtosmeta-sync',
    branch: 'main',
    path: 'sync-data.json'
  };
  const SYNC_POLL_MS = 20000;

  const viewRoot = document.getElementById('viewRoot');
  const garageList = document.getElementById('garageList');
  const garageCount = document.getElementById('garageCount');
  const mobileCarLabel = document.getElementById('mobileCarLabel');
  const navRecordCount = document.getElementById('navRecordCount');
  const modalRoot = document.getElementById('modalRoot');
  const toastRoot = document.getElementById('toastRoot');

  /* ---------- Иконки ---------- */

  const ICONS = {
    plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    car: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 15.5v2a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h9v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-2"/><path d="M3.5 15.5v-4l1.8-4.6A2 2 0 0 1 7.2 5.6h9.6a2 2 0 0 1 1.9 1.3l1.8 4.6v4h-17Z"/><path d="M5.5 11h13M7.5 15.5h.01M16.5 15.5h.01"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h10A2.5 2.5 0 0 1 19 7.5V9"/><path d="M4 7.5v9A2.5 2.5 0 0 0 6.5 19h11a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2h-12A1.5 1.5 0 0 1 4 8.5"/><circle cx="16" cy="14.5" r="1.1" fill="currentColor" stroke="none"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17M8 14h2.5M13.5 14H16M8 17h2.5"/></svg>',
    trend: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 16 5.2-5.2 3.6 3.6L20 7.5"/><path d="M15.5 7.5H20V12"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 10.7v5M12 7.7h.01"/></svg>',
    note: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 4h11A1.5 1.5 0 0 1 19 5.5v13A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5v-13A1.5 1.5 0 0 1 6.5 4Z"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.6 4.6L18 9.2l-4.4 1.6L12 15.5l-1.6-4.7L6 9.2l4.4-1.6L12 3Z"/><path d="m18.5 15 .7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z"/></svg>',
    edit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 19.5 4.2-.9L19 8.3a2.05 2.05 0 0 0-2.9-2.9L5.8 15.7l-1.3 3.8Z"/><path d="m14.7 6.8 2.9 2.9"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15M9 7V4.7h6V7M7 7l.8 12.3a1.7 1.7 0 0 0 1.7 1.6h5a1.7 1.7 0 0 0 1.7-1.6L17 7M10 11v6M14 11v6"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.4 4.4L19 7.4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19.5h14"/></svg>',
    calendarSmall: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17M8.5 14.5h2M14 14.5h1.5M8.5 17.5h2"/></svg>',
    list: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
    alert: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 3.5 19h17L12 4Z"/><path d="M12 9.5v4.5M12 16.6h.01"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.2 18.5h9.3a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6 3.3 3.3 0 0 0 1.6 6.4Z"/></svg>',
    cloudCheck: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.2 18.5h9.3a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6 3.3 3.3 0 0 0 1.6 6.4Z"/><path d="m9.2 13.2 1.9 1.9 3.7-3.9"/></svg>',
    cloudOff: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.2 18.5h8.3a4 4 0 0 0 2.4-7.2M15 7.1a6 6 0 0 0-8.6 3.2 3.4 3.4 0 0 0-2.1 5.8"/><path d="m4 4 16 16"/></svg>',
    sync: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 7.5V4m0 3.5h-3.5"/><path d="M19.2 11.4a7.5 7.5 0 0 0-12.6-3.9L4 10.2"/><path d="M4 16.5V20m0-3.5h3.5"/><path d="M4.8 12.6a7.5 7.5 0 0 0 12.6 3.9l2.6-2.7"/></svg>',
    external: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 5h6v6M19 5l-8 8"/><path d="M18 13.5v4A1.5 1.5 0 0 1 16.5 19h-10A1.5 1.5 0 0 1 5 17.5v-10A1.5 1.5 0 0 1 6.5 6h4"/></svg>',
    key: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="3.5"/><path d="m10.6 12.4 8.4-8.4M16.5 6.5 19 9M14 9l2 2"/></svg>'
  };

  /* ---------- Утилиты ---------- */

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function toInt(value) {
    if (value === null || value === undefined) return null;
    const digits = String(value).replace(/\D+/g, '');
    if (digits === '') return null;
    const number = Number(digits);
    return Number.isFinite(number) ? number : null;
  }

  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function normalizeText(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[–—−]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const numberFormatter = new Intl.NumberFormat('ru-RU');
  function fmtNum(n) { return numberFormatter.format(Number(n) || 0); }
  function fmtKm(n) { return fmtNum(n) + '\u00A0км'; }
  function fmtRub(n) { return fmtNum(Math.round(Number(n) || 0)) + '\u00A0₽'; }
  function kmFromNow(n) { return fmtNum(Math.abs(n)) + '\u00A0км'; }

  function plural(n, one, few, many) {
    const mod100 = Math.abs(n) % 100;
    const mod10 = mod100 % 10;
    if (mod100 > 10 && mod100 < 20) return many;
    if (mod10 === 1) return one;
    if (mod10 >= 2 && mod10 <= 4) return few;
    return many;
  }
  function worksWord(n) { return plural(n, 'работа', 'работы', 'работ'); }
  function worksGen(n) {
    const mod100 = Math.abs(n) % 100;
    return (mod100 % 10 === 1 && mod100 !== 11) ? 'работы' : 'работ';
  }
  function visitsWord(n) { return plural(n, 'визит', 'визита', 'визитов'); }
  function daysWord(n) { return plural(n, 'день', 'дня', 'дней'); }
  function pointsWord(n) { return plural(n, 'пункт', 'пункта', 'пунктов'); }
  function positionsWord(n) { return plural(n, 'позиция', 'позиции', 'позиций'); }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function isoToUtc(iso) {
    const parts = String(iso).split('-').map(Number);
    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
  }
  function formatDateISO(iso) {
    if (!iso) return '';
    const parts = String(iso).split('-');
    if (parts.length !== 3) return '';
    return parts[2] + '.' + parts[1] + '.' + parts[0];
  }
  function addMonthsISO(iso, months) {
    const parts = String(iso).split('-').map(Number);
    let year = parts[0];
    let month = parts[1] - 1 + months;
    year += Math.floor(month / 12);
    month = ((month % 12) + 12) % 12;
    const day = Math.min(parts[2], new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
    return year + '-' + pad2(month + 1) + '-' + pad2(day);
  }
  function daysFromToday(iso) {
    const d = new Date();
    const todayUtc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((isoToUtc(iso) - todayUtc) / 86400000);
  }
  function isValidISODate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
    const parts = value.split('-').map(Number);
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return d.getUTCFullYear() === parts[0] && d.getUTCMonth() === parts[1] - 1 && d.getUTCDate() === parts[2];
  }
  function carName(car) { return car.make + ' ' + car.model; }
  function carFullName(car) { return car.make + ' ' + car.model + ' ' + car.year; }

  /* ---------- Состояние ---------- */

  function normalizeState(raw) {
    if (!raw || !Array.isArray(raw.cars) || !raw.cars.length) return null;
    raw.forecastPercent = Number.isFinite(Number(raw.forecastPercent))
      ? Math.min(100, Math.max(0, Number(raw.forecastPercent)))
      : 5;
    raw.cars.forEach(function (car) {
      car.currentMileage = Math.max(0, toInt(car.currentMileage) || 0);
      car.schedule = Array.isArray(car.schedule) ? car.schedule.map(function (s, i) {
        return {
          id: String(s.id || ('rule_' + i)),
          name: String(s.name || 'Пункт регламента'),
          shortName: s.shortName ? String(s.shortName) : String(s.name || 'Пункт регламента'),
          intervalKm: Math.max(0, toInt(s.intervalKm) || 0),
          intervalMonths: Math.max(0, toInt(s.intervalMonths) || 0),
          custom: Boolean(s.custom)
        };
      }) : [];
      car.visits = Array.isArray(car.visits) ? car.visits.map(function (v, vi) {
        return {
          id: String(v.id || ('visit_' + vi)),
          mileage: Math.max(0, toInt(v.mileage) || 0),
          date: v.date && isValidISODate(v.date) ? v.date : null,
          dateEstimated: Boolean(v.dateEstimated),
          sourceText: v.sourceText ? String(v.sourceText) : '',
          importNote: v.importNote ? String(v.importNote) : '',
          items: Array.isArray(v.items) ? v.items.map(function (it, ii) {
            return {
              id: String(it.id || ('item_' + vi + '_' + ii)),
              categoryId: it.categoryId ? String(it.categoryId) : null,
              title: String(it.title || 'Работа'),
              partsCost: it.partsCost === null || it.partsCost === undefined || it.partsCost === '' ? null : Math.max(0, Number(it.partsCost) || 0),
              laborCost: it.laborCost === null || it.laborCost === undefined || it.laborCost === '' ? null : Math.max(0, Number(it.laborCost) || 0)
            };
          }) : []
        };
      }) : [];
    });
    if (!raw.cars.some(function (c) { return c.id === raw.selectedCarId; })) raw.selectedCarId = raw.cars[0].id;
    return raw;
  }

  function loadState() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const normalized = normalizeState(parsed);
        if (normalized) return normalized;
      }
    } catch (error) {
      console.warn('Не удалось прочитать сохранённые данные:', error);
    }
    return normalizeState(window.createAvtoSeed());
  }

  function saveState(options) {
    const opts = options || {};
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Не удалось сохранить данные:', error);
    }
    if (appReady && !opts.fromSync && !opts.selectionOnly && syncSettings.token) {
      syncSettings.lastLocalChangeAt = new Date().toISOString();
      saveSyncSettings();
      scheduleSyncPush(700);
    }
  }

  function loadSyncSettings() {
    const defaults = {
      token: null,
      login: null,
      remoteSha: null,
      base: null,
      lastSyncAt: null,
      lastLocalChangeAt: null,
      deviceId: uid('device')
    };
    try {
      const stored = window.localStorage.getItem(SYNC_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          return {
            token: parsed.token ? String(parsed.token) : null,
            login: parsed.login ? String(parsed.login) : null,
            remoteSha: parsed.remoteSha ? String(parsed.remoteSha) : null,
            base: parsed.base && typeof parsed.base === 'object' ? parsed.base : null,
            lastSyncAt: parsed.lastSyncAt || null,
            lastLocalChangeAt: parsed.lastLocalChangeAt || null,
            deviceId: parsed.deviceId ? String(parsed.deviceId) : defaults.deviceId
          };
        }
      }
    } catch (error) {
      console.warn('Не удалось прочитать настройки синхронизации:', error);
    }
    return defaults;
  }

  function saveSyncSettings() {
    try {
      window.localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(syncSettings));
    } catch (error) {
      console.warn('Не удалось сохранить настройки синхронизации:', error);
    }
  }

  let state = loadState();
  let syncSettings = loadSyncSettings();
  const syncUi = {
    syncing: false,
    pending: false,
    lastError: null,
    offline: false
  };
  let syncPushTimer = null;
  let syncPollTimer = null;
  let syncInFlight = null;
  let appReady = false;
  const ui = {
    view: 'smeta',
    expandedVisits: new Set(),
    search: '',
    historyFilter: 'all'
  };
  let activeModal = null;
  let lastModalFocus = null;

  function activeCar() {
    return state.cars.find(function (car) { return car.id === state.selectedCarId; }) || state.cars[0];
  }

  function currentForecastPercent() {
    return Math.max(0, Number(state.forecastPercent) || 0);
  }

  /* ---------- Доступ к данным ---------- */

  function sortVisitsDesc(car) {
    return car.visits.slice().sort(function (a, b) {
      return (b.mileage - a.mileage)
        || String(b.date || '').localeCompare(String(a.date || ''))
        || String(a.id).localeCompare(String(b.id));
    });
  }

  function findVisit(car, visitId) {
    return car.visits.find(function (visit) { return visit.id === visitId; }) || null;
  }

  function maxRecordedMileage(car) {
    return car.visits.reduce(function (max, visit) { return Math.max(max, visit.mileage); }, 0);
  }

  function latestVisitForCategory(car, categoryId) {
    if (!categoryId) return null;
    const visits = sortVisitsDesc(car);
    for (let i = 0; i < visits.length; i++) {
      const item = visits[i].items.find(function (it) { return it.categoryId === categoryId; });
      if (item) return { visit: visits[i], item: item };
    }
    return null;
  }

  function adjustForecast(value) {
    if (value === null || value === undefined) return null;
    return Math.round(Number(value) * (1 + currentForecastPercent() / 100));
  }

  function getCostSuggestion(car, categoryId, excludeVisitId) {
    if (!categoryId) return null;
    const visits = sortVisitsDesc(car);
    for (let i = 0; i < visits.length; i++) {
      const visit = visits[i];
      if (excludeVisitId && visit.id === excludeVisitId) continue;
      const item = visit.items.find(function (it) {
        return it.categoryId === categoryId && (it.partsCost !== null || it.laborCost !== null);
      });
      if (item) {
        const adjParts = adjustForecast(item.partsCost);
        const adjLabor = adjustForecast(item.laborCost);
        return {
          visit: visit,
          item: item,
          adjParts: adjParts,
          adjLabor: adjLabor,
          adjTotal: (adjParts === null ? 0 : adjParts) + (adjLabor === null ? 0 : adjLabor),
          baseTotal: (item.partsCost === null ? 0 : item.partsCost) + (item.laborCost === null ? 0 : item.laborCost)
        };
      }
    }
    return null;
  }

  function getForecastForCategory(car, categoryId) {
    return getCostSuggestion(car, categoryId, null);
  }

  function getVisitTotals(visit) {
    let partsSum = 0;
    let laborSum = 0;
    let hasParts = false;
    let hasLabor = false;
    let knownItems = 0;
    const fullyKnownItems = visit.items.filter(function (item) { return item.partsCost !== null && item.laborCost !== null; }).length;
    visit.items.forEach(function (item) {
      if (item.partsCost !== null) { partsSum += item.partsCost; hasParts = true; }
      if (item.laborCost !== null) { laborSum += item.laborCost; hasLabor = true; }
      if (item.partsCost !== null || item.laborCost !== null) knownItems += 1;
    });
    return {
      parts: hasParts ? partsSum : null,
      labor: hasLabor ? laborSum : null,
      total: knownItems ? partsSum + laborSum : null,
      knownItems: knownItems,
      totalItems: visit.items.length,
      fullyKnownItems: fullyKnownItems,
      complete: visit.items.length > 0 && fullyKnownItems === visit.items.length
    };
  }

  /* ---------- Расчёт регламента ---------- */

  function computeScheduleState(car, scheduleItem, lastVisit) {
    const intervalKm = Math.max(0, Number(scheduleItem.intervalKm) || 0);
    const intervalMonths = Math.max(0, Number(scheduleItem.intervalMonths) || 0);
    const nextMileage = intervalKm > 0 ? lastVisit.mileage + intervalKm : null;
    const nextDate = intervalMonths > 0 && lastVisit.date ? addMonthsISO(lastVisit.date, intervalMonths) : null;
    const remKm = nextMileage !== null ? nextMileage - car.currentMileage : null;
    const daysLeft = nextDate !== null ? daysFromToday(nextDate) : null;

    let status = 'nodata';
    let progress = 0;
    if (remKm !== null || daysLeft !== null) {
      const soonKm = intervalKm > 0 ? Math.max(500, Math.round(intervalKm * 0.15)) : 0;
      if ((remKm !== null && remKm <= 0) || (daysLeft !== null && daysLeft <= 0)) {
        status = 'overdue';
      } else if ((remKm !== null && remKm <= soonKm) || (daysLeft !== null && daysLeft <= 30)) {
        status = 'soon';
      } else {
        status = 'ok';
      }
      const ratios = [];
      if (remKm !== null && intervalKm > 0) ratios.push((car.currentMileage - lastVisit.mileage) / intervalKm);
      if (daysLeft !== null && nextDate && lastVisit.date) {
        const start = isoToUtc(lastVisit.date);
        const end = isoToUtc(nextDate);
        const now = isoToUtc(todayISO());
        if (end > start) ratios.push((now - start) / (end - start));
      }
      progress = Math.max(0, Math.min(1, ratios.length ? Math.max.apply(null, ratios) : 0));
    }

    return {
      schedule: scheduleItem,
      lastVisit: lastVisit,
      hasLast: true,
      intervalKm: intervalKm,
      intervalMonths: intervalMonths,
      nextMileage: nextMileage,
      nextDate: nextDate,
      remKm: remKm,
      daysLeft: daysLeft,
      status: status,
      progress: progress
    };
  }

  function planStatusRank(status) {
    if (status === 'overdue') return 0;
    if (status === 'soon') return 1;
    if (status === 'ok') return 2;
    return 3;
  }

  function urgencyNumber(info) {
    const byKm = info.remKm !== null ? info.remKm : Infinity;
    const byDays = info.daysLeft !== null ? info.daysLeft * 100 : Infinity;
    return Math.min(byKm, byDays);
  }

  function comparePlanItems(a, b) {
    const rankDiff = planStatusRank(a.status) - planStatusRank(b.status);
    if (rankDiff !== 0) return rankDiff;
    if (a.status === 'nodata') return a.index - b.index;
    return urgencyNumber(a) - urgencyNumber(b) || a.index - b.index;
  }

  function getPlanItems(car) {
    const items = car.schedule.map(function (scheduleItem, index) {
      const last = latestVisitForCategory(car, scheduleItem.id);
      if (!last) {
        return {
          index: index,
          schedule: scheduleItem,
          hasLast: false,
          lastVisit: null,
          status: 'nodata',
          progress: 0,
          nextMileage: null,
          nextDate: null,
          remKm: null,
          daysLeft: null,
          intervalKm: Math.max(0, Number(scheduleItem.intervalKm) || 0),
          intervalMonths: Math.max(0, Number(scheduleItem.intervalMonths) || 0)
        };
      }
      const info = computeScheduleState(car, scheduleItem, last.visit);
      info.index = index;
      return info;
    });
    items.sort(comparePlanItems);
    return items;
  }

  function planItemForVisit(visit, info) {
    return Boolean(info && info.hasLast && info.lastVisit && info.lastVisit.id === visit.id);
  }

  function getActiveDuesForVisit(car, visit, planItems) {
    const plan = planItems || getPlanItems(car);
    const byId = new Map();
    plan.forEach(function (info) { byId.set(info.schedule.id, info); });
    const active = [];
    const seen = new Set();
    visit.items.forEach(function (item) {
      if (!item.categoryId || seen.has(item.categoryId)) return;
      const info = byId.get(item.categoryId);
      if (info && planItemForVisit(visit, info)) {
        active.push(info);
        seen.add(item.categoryId);
      }
    });
    active.sort(comparePlanItems);
    return active;
  }

  function duePillLabel(info) {
    if (info.status === 'overdue') {
      const hardOverdue = (info.remKm !== null && info.remKm < 0) || (info.daysLeft !== null && info.daysLeft < 0);
      return hardOverdue ? 'Просрочено' : 'Пора менять';
    }
    if (info.status === 'soon') return 'Скоро';
    if (info.status === 'ok') return 'В запасе';
    return 'Нет данных';
  }

  function dueStatusText(info) {
    if (info.status === 'nodata') {
      if (info.hasLast && info.intervalMonths > 0 && info.intervalKm === 0 && !info.lastVisit.date) {
        return 'Нужна дата последней замены — без неё срок не рассчитать';
      }
      return 'Нет данных для расчёта';
    }

    const kmPart = info.remKm;
    const dayPart = info.daysLeft;

    if (info.status === 'overdue') {
      if (kmPart !== null && kmPart < 0 && dayPart !== null && dayPart < 0) {
        return 'Просрочено на ' + kmFromNow(kmPart) + ' и на ' + Math.abs(dayPart) + ' ' + daysWord(Math.abs(dayPart));
      }
      if (kmPart !== null && kmPart < 0) return 'Просрочено на ' + kmFromNow(kmPart);
      if (dayPart !== null && dayPart < 0) return 'Срок прошёл ' + Math.abs(dayPart) + ' ' + daysWord(Math.abs(dayPart)) + ' назад';
      if (kmPart === 0) return 'Пора менять — пробег подошёл';
      if (dayPart === 0) return 'Срок подошёл сегодня';
      return 'Пора менять';
    }

    if (info.status === 'soon') {
      const parts = [];
      if (kmPart !== null && kmPart > 0) parts.push('осталось ' + fmtKm(kmPart));
      if (dayPart !== null && dayPart > 0) parts.push('или ' + dayPart + ' ' + daysWord(dayPart));
      return parts.length ? parts.join(' ') : 'Скоро';
    }

    if (info.status === 'ok') {
      const parts = [];
      if (kmPart !== null && kmPart > 0) parts.push('через ' + fmtKm(kmPart));
      if (dayPart !== null) {
        if (kmPart !== null && kmPart > 0) {
          if (dayPart > 60) parts.push('до ' + formatDateISO(info.nextDate));
          else if (dayPart > 0) parts.push('или через ' + dayPart + ' ' + daysWord(dayPart));
          else if (dayPart === 0) parts.push('или сегодня');
        } else if (dayPart > 0) {
          parts.push('через ' + dayPart + ' ' + daysWord(dayPart));
        } else if (dayPart === 0) {
          parts.push('срок подошёл сегодня');
        }
      }
      return parts.join(' · ') || 'По регламенту';
    }

    return 'Нет данных для расчёта';
  }

  function compactDueText(info) {
    if (info.status === 'nodata') return '';
    const nextValue = info.nextMileage !== null ? fmtKm(info.nextMileage) : (info.nextDate ? formatDateISO(info.nextDate) : '');
    let suffix = '';
    if (info.status === 'overdue') {
      if (info.remKm !== null && info.remKm < 0) suffix = 'на ' + kmFromNow(info.remKm);
      else if (info.daysLeft !== null && info.daysLeft < 0) suffix = 'срок прошёл';
      else suffix = 'пора менять';
    } else if (info.status === 'soon') {
      if (info.remKm !== null && info.remKm > 0) suffix = 'осталось ' + fmtKm(info.remKm);
      else if (info.daysLeft !== null && info.daysLeft > 0) suffix = 'через ' + info.daysLeft + ' ' + daysWord(info.daysLeft);
    } else if (info.status === 'ok') {
      if (info.remKm !== null && info.remKm > 0) suffix = 'через ' + fmtKm(info.remKm);
      else if (info.daysLeft !== null && info.daysLeft > 0) suffix = 'через ' + info.daysLeft + ' ' + daysWord(info.daysLeft);
    }
    return nextValue + (suffix ? ' · ' + suffix : '');
  }

  function intervalNote(scheduleItem) {
    const km = Number(scheduleItem.intervalKm) || 0;
    const months = Number(scheduleItem.intervalMonths) || 0;
    if (km > 0 && months > 0) return 'Срабатывает то, что наступит раньше: пробег или срок.';
    if (km > 0 && months === 0) return 'Срок по дате не учитывается: только пробег.';
    if (km === 0 && months > 0) return 'Только по сроку: пробег не учитывается.';
    return 'Укажите хотя бы один интервал.';
  }

  function getMetrics(car, planItems) {
    const plan = planItems || getPlanItems(car);
    let partsSum = 0;
    let laborSum = 0;
    let knownWorks = 0;
    let totalWorks = 0;
    let completeWorks = 0;
    car.visits.forEach(function (visit) {
      visit.items.forEach(function (item) {
        totalWorks += 1;
        if (item.partsCost !== null && item.laborCost !== null) completeWorks += 1;
        let any = false;
        if (item.partsCost !== null) { partsSum += item.partsCost; any = true; }
        if (item.laborCost !== null) { laborSum += item.laborCost; any = true; }
        if (any) knownWorks += 1;
      });
    });
    const planned = plan.filter(function (info) { return info.status !== 'nodata'; });
    const overdue = planned.filter(function (info) { return info.status === 'overdue'; }).length;
    let forecastTotal = 0;
    let forecastCount = 0;
    planned.forEach(function (info) {
      const forecast = getForecastForCategory(car, info.schedule.id);
      if (forecast) { forecastTotal += forecast.adjTotal; forecastCount += 1; }
    });
    return {
      parts: knownWorks ? partsSum : null,
      labor: knownWorks ? laborSum : null,
      total: knownWorks ? partsSum + laborSum : null,
      knownWorks: knownWorks,
      completeWorks: completeWorks,
      totalWorks: totalWorks,
      planCount: planned.length,
      overdueCount: overdue,
      forecastTotal: forecastCount ? forecastTotal : null,
      forecastCount: forecastCount,
      planKnownCount: forecastCount
    };
  }

  /* ---------- Каталог и подсказки ---------- */

  function getAllCandidates(car) {
    const scheduledIds = new Set(car.schedule.map(function (s) { return s.id; }));
    const base = window.AVTO_CATALOG.map(function (entry) {
      return {
        id: entry.id,
        title: entry.title,
        aliases: entry.aliases || [],
        custom: false,
        scheduled: scheduledIds.has(entry.id),
        order: 0
      };
    });
    const extra = car.schedule.filter(function (s) {
      return !base.some(function (entry) { return entry.id === s.id; });
    }).map(function (s) {
      return {
        id: s.id,
        title: s.name,
        aliases: [],
        custom: true,
        scheduled: true,
        order: 1
      };
    });
    return base.concat(extra);
  }

  function candidateMeta(candidate) {
    if (candidate.custom) return 'свой пункт';
    if (candidate.scheduled) return 'регламент';
    if (candidate.id === 'other') return '';
    return 'ремонт';
  }

  function getSuggestions(car, query) {
    const normalizedQuery = normalizeText(query);
    const candidates = getAllCandidates(car);
    if (!normalizedQuery) {
      return candidates
        .filter(function (c) { return c.id !== 'other'; })
        .slice()
        .sort(function (a, b) {
          if (a.scheduled !== b.scheduled) return a.scheduled ? -1 : 1;
          if (a.custom !== b.custom) return a.custom ? -1 : 1;
          return 0;
        })
        .slice(0, 9)
        .map(function (c) { return { candidate: c, meta: candidateMeta(c) }; });
    }
    const tokens = normalizedQuery.split(' ').filter(Boolean);
    const scored = [];
    candidates.forEach(function (candidate, order) {
      const title = normalizeText(candidate.title);
      const aliases = candidate.aliases.map(normalizeText);
      const haystack = title + ' ' + aliases.join(' ');
      let score = -1;
      if (title === normalizedQuery) score = 0;
      else if (title.indexOf(normalizedQuery) === 0) score = 1;
      else if (title.indexOf(normalizedQuery) !== -1) score = 2;
      else if (aliases.indexOf(normalizedQuery) !== -1) score = 3;
      else if (aliases.some(function (a) { return a.indexOf(normalizedQuery) === 0; })) score = 4;
      else if (aliases.some(function (a) { return a.indexOf(normalizedQuery) !== -1; })) score = 5;
      else if (tokens.length > 1 && tokens.every(function (token) { return haystack.indexOf(token) !== -1; })) score = 6;
      if (score !== -1) scored.push({ candidate: candidate, score: score, order: order });
    });
    scored.sort(function (a, b) { return a.score - b.score || a.order - b.order; });
    return scored.slice(0, 8).map(function (x) { return { candidate: x.candidate, meta: candidateMeta(x.candidate) }; });
  }

  function resolveCategoryId(car, title) {
    const normalized = normalizeText(title);
    if (!normalized) return null;
    const candidates = getAllCandidates(car);
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      if (normalizeText(c.title) === normalized) return c.id;
      if (c.aliases.some(function (a) { return normalizeText(a) === normalized; })) return c.id;
    }
    return null;
  }

  function suggestionHtml(car, index, query) {
    const suggestions = getSuggestions(car, query);
    if (!suggestions.length) {
      return '<div class="suggestions-empty">Нет совпадений. Можно сохранить своё название.</div>';
    }
    return suggestions.map(function (entry) {
      const c = entry.candidate;
      return '<button class="suggestion" type="button" role="option" data-modal-action="pick-suggestion" data-index="' + index + '" data-category-id="' + esc(c.id) + '" data-title="' + esc(c.title) + '"><span>' + esc(c.title) + '</span>' + (entry.meta ? '<small>' + esc(entry.meta) + '</small>' : '') + '</button>';
    }).join('');
  }

  /* ---------- Отрисовка: сайдбар и каркас ---------- */

  function renderSidebar() {
    const car = activeCar();
    garageCount.textContent = String(state.cars.length);
    garageList.innerHTML = state.cars.map(function (item) {
      const active = item.id === car.id;
      return '<button class="garage-car' + (active ? ' is-active' : '') + '" type="button" data-action="switch-car" data-car-id="' + esc(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
        '<span class="garage-car-icon">' + ICONS.car + '</span>' +
        '<span class="garage-car-copy"><span class="garage-car-name">' + esc(item.make + ' ' + item.model) + '</span><span class="garage-car-meta">' + esc(item.year + ' · ' + fmtKm(item.currentMileage)) + '</span></span>' +
        '<span class="garage-car-indicator" aria-hidden="true"></span>' +
      '</button>';
    }).join('');

    mobileCarLabel.textContent = car.make + ' ' + car.model;
    navRecordCount.hidden = car.visits.length === 0;
    navRecordCount.textContent = String(car.visits.length);

    document.querySelectorAll('[data-nav]').forEach(function (button) {
      button.classList.toggle('is-active', button.dataset.nav === ui.view);
    });
  }

  function renderApp(options) {
    const opts = options || {};
    const previousScroll = window.scrollY;
    const active = document.activeElement;
    const restoreSearch = active && active.id === 'historySearch';
    const selectionStart = restoreSearch && typeof active.selectionStart === 'number' ? active.selectionStart : null;

    renderSidebar();
    if (ui.view === 'regulations') {
      viewRoot.innerHTML = renderRegulations(activeCar());
    } else {
      viewRoot.innerHTML = renderSmeta(activeCar());
    }
    renderSyncStatus();

    if (restoreSearch) {
      const input = document.getElementById('historySearch');
      if (input) {
        input.focus({ preventScroll: true });
        const caret = selectionStart === null ? input.value.length : selectionStart;
        try { input.setSelectionRange(caret, caret); } catch (error) { /* no-op */ }
      }
    }
    if (opts.focusSchedule) {
      const spec = opts.focusSchedule;
      const input = viewRoot.querySelector('.interval-input[data-schedule-id="' + String(spec.id).replace(/"/g, '\\"') + '"][data-schedule-field="' + spec.field + '"]');
      if (input) {
        input.focus({ preventScroll: true });
        if (typeof input.select === 'function') input.select();
      }
    }
    if (opts.keepScroll !== false) {
      // При перерисовке сохраняем позицию страницы, чтобы фильтр и раскрытие не «прыгали».
      window.scrollTo({ top: previousScroll, behavior: 'auto' });
    }
  }

  function renderSmeta(car) {
    const plan = getPlanItems(car);
    const metrics = getMetrics(car, plan);
    return renderPageHeadSmeta(car) +
      renderMetrics(car, metrics) +
      renderPlanPanel(car, plan, metrics) +
      renderHistoryPanel(car, plan);
  }

  function renderPageHeadSmeta(car) {
    const visitsCount = car.visits.length;
    const worksCount = car.visits.reduce(function (sum, visit) { return sum + visit.items.length; }, 0);
    return '<div class="page-head">' +
      '<div>' +
        '<div class="eyebrow">Сервисная смета</div>' +
        '<h1 class="page-title">' + esc(carName(car)) + ' <span class="year-pill">' + esc(car.year) + ' год</span></h1>' +
        '<p class="page-sub">' +
          '<span>Пробег: <strong>' + fmtKm(car.currentMileage) + '</strong></span>' +
          '<span class="sep">·</span>' +
          '<span>' + (visitsCount ? esc(visitsCount + ' ' + visitsWord(visitsCount)) : 'история пока пустая') + '</span>' +
          (worksCount ? '<span class="sep">·</span><span>' + esc(worksCount + ' ' + worksWord(worksCount)) + '</span>' : '') +
        '</p>' +
      '</div>' +
      '<div class="head-actions">' +
        '<button class="btn btn-secondary" type="button" data-action="export-data">Скачать копию</button>' +
        '<button class="btn btn-secondary" type="button" data-action="import-backup">Восстановить копию</button>' +
        '<button class="btn btn-primary hide-mobile" type="button" data-action="open-add">' + ICONS.plus + ' Добавить запись</button>' +
      '</div>' +
    '</div>';
  }

  function renderMetrics(car, metrics) {
    const fp = currentForecastPercent();
    const costEmpty = metrics.total === null;
    const costValue = costEmpty
      ? '<span class="metric-value is-empty">—</span>'
      : '<span class="metric-value"><span>' + fmtNum(metrics.total) + '</span><span class="unit">₽</span></span>';
    let costSub;
    if (costEmpty) {
      costSub = metrics.totalWorks
        ? 'Стоимость не внесена: ' + esc(metrics.totalWorks + ' ' + worksWord(metrics.totalWorks)) + ' без цены'
        : 'Стоимость появится после первой записи';
    } else {
      costSub = 'Запчасти ' + fmtRub(metrics.parts || 0) + ' · работа ' + fmtRub(metrics.labor || 0) +
        (metrics.completeWorks < metrics.totalWorks ? '<br>Полная цена: ' + metrics.completeWorks + ' из ' + metrics.totalWorks + ' ' + worksGen(metrics.totalWorks) + ' · сумма неполная' : '');
    }

    let planSub;
    if (metrics.planCount === 0) {
      planSub = car.visits.length ? 'Недостаточно данных для расчёта' : 'Добавьте первую замену — план появится';
    } else {
      planSub = esc(metrics.planCount + ' ' + positionsWord(metrics.planCount) + ' с историей');
      if (metrics.overdueCount) planSub += ' · <span class="accent-red">' + metrics.overdueCount + ' ' + plural(metrics.overdueCount, 'просрочено', 'просрочено', 'просрочено') + '</span>';
    }

    let forecastValue;
    let forecastSub;
    if (metrics.forecastTotal === null) {
      forecastValue = '<span class="metric-value is-empty">—</span>';
      forecastSub = metrics.planCount
        ? 'Появится после внесения стоимости прошлых замен'
        : (car.visits.length ? 'Нужны цены в истории' : 'Появится после первых цен');
    } else {
      forecastValue = '<span class="metric-value"><span>' + fmtNum(metrics.forecastTotal) + '</span><span class="unit">₽</span></span>';
      forecastSub = 'Позиций с ценой: ' + metrics.forecastCount + ' · +' + fmtNum(fp) + '% к прошлой цене';
    }

    return '<section class="metrics" aria-label="Сводка по автомобилю">' +
      '<article class="metric metric--mileage">' +
        '<div class="metric-top"><span class="metric-label">Пробег</span><span class="metric-icon">' + ICONS.car + '</span></div>' +
        '<div class="metric-value"><span>' + fmtNum(car.currentMileage) + '</span><span class="unit">км</span></div>' +
        '<div class="metric-sub"><button class="text-btn" type="button" data-action="update-mileage">Обновить пробег</button></div>' +
      '</article>' +
      '<article class="metric metric--costs">' +
        '<div class="metric-top"><span class="metric-label">Расходы</span><span class="metric-icon">' + ICONS.wallet + '</span></div>' +
        costValue +
        '<div class="metric-sub">' + costSub + '</div>' +
      '</article>' +
      '<article class="metric metric--plan">' +
        '<div class="metric-top"><span class="metric-label">План работ</span><span class="metric-icon">' + ICONS.calendar + '</span></div>' +
        '<div class="metric-value"><span>' + metrics.planCount + '</span></div>' +
        '<div class="metric-sub">' + planSub + '</div>' +
      '</article>' +
      '<article class="metric metric--forecast">' +
        '<div class="metric-top"><span class="metric-label">Прогноз</span><span class="metric-icon">' + ICONS.trend + '</span></div>' +
        forecastValue +
        '<div class="metric-sub">' + forecastSub + '</div>' +
      '</article>' +
    '</section>';
  }

  function renderPlanPanel(car, plan, metrics) {
    const withPlan = plan.filter(function (info) { return info.status !== 'nodata'; });
    const noHistory = plan.filter(function (info) { return !info.hasLast; });
    const filter = ui.planFilter || 'all';
    const visible = withPlan.filter(function (info) { return filter === 'all' || info.status === filter; });
    const filters = '<div class="panel-tools" aria-label="Фильтр плана">' +
      [['all','Все'], ['overdue','Просрочено'], ['soon','Скоро']].map(function (pair) {
        return '<button type="button" class="chip-btn" data-action="plan-filter" data-filter="' + pair[0] + '" aria-pressed="' + (filter === pair[0]) + '">' + pair[1] + '</button>';
      }).join('') + '</div>';
    let body = '';
    if (withPlan.length === 0) {
      body = renderPlanEmpty(car);
    } else {
      body = visible.length ? '<div class="plan-list">' + visible.map(function (info) { return renderPlanRow(car, info); }).join('') + '</div>' : '<p class="panel-sub">Нет работ по выбранному фильтру.</p>';
    }
    let foot = '';
    if (withPlan.length) {
      let note = 'Цены и сроки пересчитываются автоматически после каждой записи.';
      if (noHistory.length) {
        note = 'Ещё ' + noHistory.length + ' ' + pointsWord(noHistory.length) + ' регламента без истории — они появятся в плане после первой замены.';
      }
      foot = '<div class="panel-foot"><span>' + esc(note) + '</span><button class="link-btn" type="button" data-action="set-view" data-view="regulations">' + (noHistory.length ? 'Открыть регламент' : 'Настроить регламент') + ' ' + ICONS.arrow + '</button></div>';
    }
    return '<section class="panel plan-panel" aria-labelledby="planTitle">' +
      '<div class="panel-head">' +
        '<div>' +
          '<h2 class="panel-title" id="planTitle">План замен <span class="panel-title-count">' + withPlan.length + '</span></h2>' +
          '<p class="panel-sub">Ближайшие работы по регламенту · ' + esc(carName(car)) + ' ' + esc(car.year) + '</p>' +
        '</div>' +
        '<div class="panel-tools">' +
          '<button class="chip-btn" type="button" data-action="open-forecast" title="Настроить процент для прогноза цены">' + ICONS.trend + 'Прогноз: <b>+' + fmtNum(currentForecastPercent()) + '%</b></button>' +
          '<button class="link-btn" type="button" data-action="set-view" data-view="regulations">Весь регламент ' + ICONS.arrow + '</button>' +
        '</div>' +
      '</div>' +
      filters + body +
      foot +
    '</section>';
  }

  function renderPlanEmpty(car) {
    return '<div class="empty-state">' +
      '<div class="empty-icon">' + ICONS.calendarSmall + '</div>' +
      '<h3>' + (car.visits.length ? 'План пока не рассчитан' : 'Начните с первой записи') + '</h3>' +
      '<p>' + (car.visits.length
        ? 'В истории не хватает данных для расчёта следующей замены. Проверьте регламент или добавьте работу с датой и пробегом.'
        : 'Добавьте замену масла, колодок или любую другую работу — «Смета» рассчитает следующую замену, расходы и прогноз цены.') + '</p>' +
      '<div class="empty-actions">' +
        '<button class="btn btn-primary btn-sm" type="button" data-action="open-add">' + ICONS.plus + ' Добавить первую запись</button>' +
        '<button class="btn btn-secondary btn-sm" type="button" data-action="set-view" data-view="regulations">Открыть регламент</button>' +
      '</div>' +
    '</div>';
  }

  function renderPlanRow(car, info) {
    const s = info.schedule;
    const forecast = getForecastForCategory(car, s.id);
    const metaDate = info.lastVisit.date
      ? formatDateISO(info.lastVisit.date) + (info.lastVisit.dateEstimated ? ' (дата заметки)' : '')
      : 'дата не указана';
    const progressPct = Math.round(info.progress * 100);
    const priceHtml = forecast
      ? '<span class="plan-price-amount"><span class="approx-sign">≈</span> ' + fmtRub(forecast.adjTotal) + '</span><span class="plan-price-note">от ' + fmtRub(forecast.baseTotal) + ' +' + fmtNum(currentForecastPercent()) + '%</span>'
      : '<span class="plan-price-amount is-empty">—</span><span class="plan-price-note">цена не задана</span>';
    const nextValue = info.nextMileage !== null ? fmtKm(info.nextMileage) : (info.nextDate ? 'до ' + formatDateISO(info.nextDate) : '—');
    return '<article class="plan-row status-' + info.status + '">' +
      '<div class="plan-name">' +
        '<span class="status-dot ' + info.status + '" aria-hidden="true"></span>' +
        '<div><h3>' + esc(s.name) + '</h3><p class="plan-meta">Последняя замена: ' + fmtKm(info.lastVisit.mileage) + ' · ' + esc(metaDate) + '</p></div>' +
      '</div>' +
      '<div class="plan-due">' +
        '<div class="plan-due-top"><strong>' + esc(nextValue) + '</strong><span class="status-pill ' + info.status + '">' + esc(duePillLabel(info)) + '</span></div>' +
        '<p class="plan-due-note">' + esc(dueStatusText(info)) + '</p>' +
        '<div class="progress" aria-hidden="true"><span style="width:' + progressPct + '%"></span></div>' +
      '</div>' +
      '<div class="plan-price"><span class="plan-price-label">Цена следующей</span>' + priceHtml +
        '<button class="link-btn" type="button" data-action="open-add" data-schedule-id="' + esc(s.id) + '">Выполнено</button></div>' +
    '</article>';
  }

  /* ---------- История ---------- */

  function renderHistoryPanel(car, plan) {
    const visits = sortVisitsDesc(car);
    const totalVisits = visits.length;
    const totalWorks = visits.reduce(function (sum, visit) { return sum + visit.items.length; }, 0);
    const hasImported = visits.some(function (visit) { return Boolean(visit.sourceText); });
    const query = normalizeText(ui.search);
    const filtered = visits.filter(function (visit) {
      if (ui.historyFilter === 'priced' && getVisitTotals(visit).total === null) return false;
      if (ui.historyFilter === 'unpriced' && getVisitTotals(visit).total !== null) return false;
      if (!query) return true;
      const haystack = normalizeText(
        visit.sourceText + ' ' + visit.items.map(function (item) { return item.title; }).join(' ') + ' ' + visit.mileage
      );
      return haystack.indexOf(query) !== -1;
    });

    const subtitle = totalVisits
      ? totalVisits + ' ' + visitsWord(totalVisits) + ' · ' + totalWorks + ' ' + worksWord(totalWorks) + ' · пробег ' + fmtKm(car.currentMileage)
      : 'Здесь появятся все работы, запчасти, стоимость и следующие замены';

    let content = '';
    if (totalVisits === 0) {
      content = renderHistoryEmpty(car);
    } else {
      const tableHead = '<div class="table-head" aria-hidden="true">' +
        '<span>Дата</span><span>Пробег</span><span>Что сделано</span><span class="th-cost">Запчасти / работа</span><span class="th-right">Итого</span><span>След. замена</span><span class="th-right">Цена след.</span><span></span>' +
      '</div>';
      const body = filtered.length
        ? filtered.map(function (visit) { return renderVisitGroup(car, visit, plan); }).join('')
        : '<div class="empty-state"><div class="empty-icon">' + ICONS.search + '</div><h3>Ничего не найдено</h3><p>Попробуйте изменить запрос или выбрать другой фильтр по стоимости.</p><div class="empty-actions"><button class="btn btn-secondary btn-sm" type="button" data-action="reset-history-filters">Сбросить фильтры</button></div></div>';
      content = '<div class="history-table">' + tableHead + body + '</div>';
    }

    return '<section class="panel history-panel" aria-labelledby="historyTitle">' +
      '<div class="panel-head history-head">' +
        '<div>' +
          '<h2 class="panel-title" id="historyTitle">История обслуживания' + (totalVisits ? ' <span class="panel-title-count">' + totalVisits + '</span>' : '') + '</h2>' +
          '<p class="panel-sub">' + esc(subtitle) + '</p>' +
        '</div>' +
        (totalVisits ? '<div class="history-toolbar">' +
          '<label class="search-field"><span class="sr-only">Поиск по истории</span>' + ICONS.search + '<input class="search-input" id="historySearch" type="search" placeholder="Работа, узел, пробег…" value="' + esc(ui.search) + '" autocomplete="off"></label>' +
          '<label class="sr-only" for="historyFilter">Фильтр по стоимости</label>' +
          '<select class="filter-select" id="historyFilter">' +
            '<option value="all"' + (ui.historyFilter === 'all' ? ' selected' : '') + '>Все записи</option>' +
            '<option value="priced"' + (ui.historyFilter === 'priced' ? ' selected' : '') + '>С ценой</option>' +
            '<option value="unpriced"' + (ui.historyFilter === 'unpriced' ? ' selected' : '') + '>Без цены</option>' +
          '</select>' +
        '</div>' : '') +
      '</div>' +
      (hasImported ? '<div class="note-strip">' + ICONS.note + '<div><b>Импорт из заметки.</b> Даты и стоимость в исходной заметке отсутствовали — они не придуманы. Нажмите на нужную запись, чтобы дополнить её или отредактировать состав работ.</div></div>' : '') +
      content +
    '</section>';
  }

  function renderHistoryEmpty(car) {
    return '<div class="empty-state">' +
      '<div class="empty-icon">' + ICONS.list + '</div>' +
      '<h3>История пока пустая</h3>' +
      '<p>Добавьте первую замену или ремонт для ' + esc(carName(car)) + '. После этого появятся таблица расходов, план следующих замен и прогноз цены.</p>' +
      '<div class="empty-actions">' +
        '<button class="btn btn-primary btn-sm" type="button" data-action="open-add">' + ICONS.plus + ' Добавить первую запись</button>' +
        '<button class="btn btn-secondary btn-sm" type="button" data-action="set-view" data-view="regulations">Посмотреть регламент</button>' +
      '</div>' +
    '</div>';
  }

  function visitDateHtml(visit) {
    if (!visit.date) return '<span class="col-date is-empty">—</span>';
    return '<span class="col-date"' + (visit.dateEstimated ? ' title="Дата создания заметки; можно изменить в записи"' : '') + '>' + (visit.dateEstimated ? '<span class="approx">≈</span>' : '') + esc(formatDateISO(visit.date)) + '</span>';
  }

  function renderVisitSummaryInner(car, visit, plan) {
    const totals = getVisitTotals(visit);
    const active = getActiveDuesForVisit(car, visit, plan);
    let nextHtml = '<span class="due-none">—</span>';
    let forecastHtml = '<span class="col-forecast is-empty">—</span>';
    if (active.length) {
      const first = active[0];
      nextHtml = '<div class="due-main"><span class="status-dot ' + first.status + '" aria-hidden="true"></span><span class="due-title">' + esc(first.schedule.shortName || first.schedule.name) + '</span></div>' +
        '<div class="due-sub"><span class="status-pill ' + first.status + '">' + esc(duePillLabel(first)) + '</span><span class="due-detail">' + esc(compactDueText(first)) + '</span></div>' +
        (active.length > 1 ? '<div class="due-more">+ ещё ' + (active.length - 1) + '</div>' : '');
      const forecast = getForecastForCategory(car, first.schedule.id);
      if (forecast) {
        forecastHtml = '<span class="col-forecast" title="Прогноз для ближайшей позиции"><span class="approx-sign">≈</span> ' + fmtRub(forecast.adjTotal) + '</span>';
      }
    }
    const totalText = totals.total === null ? '—' : fmtRub(totals.total);
    const partsText = totals.parts === null ? '—' : fmtRub(totals.parts);
    const laborText = totals.labor === null ? '—' : fmtRub(totals.labor);
    return visitDateHtml(visit) +
      '<span class="col-mileage">' + fmtKm(visit.mileage) + '</span>' +
      '<span class="col-works"><span class="works-text">' + esc(visit.items.map(function (item) { return item.title; }).join(', ')) + '</span><span class="works-count">' + visit.items.length + ' ' + worksWord(visit.items.length) + '</span></span>' +
      '<span class="col-cost"><span class="cost-lines">' +
        '<span class="cost-line"><span>Запчасти</span><b' + (totals.parts === null ? ' class="is-empty"' : '') + '>' + partsText + '</b></span>' +
        '<span class="cost-line"><span>Работа</span><b' + (totals.labor === null ? ' class="is-empty"' : '') + '>' + laborText + '</b></span>' +
      '</span></span>' +
      '<span class="col-total' + (totals.total === null ? ' is-empty' : '') + '"><span class="mobile-label">Итого</span><span class="total-value">' + totalText + '</span></span>' +
      '<span class="col-next">' + nextHtml + '</span>' +
      forecastHtml +
      '<span class="col-chevron" aria-hidden="true"><span class="chevron-bubble">' + ICONS.chevron + '</span></span>';
  }

  function renderVisitGroup(car, visit, plan) {
    const isOpen = ui.expandedVisits.has(visit.id);
    return '<article class="visit-group' + (isOpen ? ' is-open' : '') + '" data-visit-id="' + esc(visit.id) + '">' +
      '<button class="visit-summary" type="button" data-action="toggle-visit" data-visit-id="' + esc(visit.id) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-controls="visit-details-' + esc(visit.id) + '">' +
        renderVisitSummaryInner(car, visit, plan) +
      '</button>' +
      (isOpen ? renderVisitDetails(car, visit, plan) : '') +
    '</article>';
  }

  function renderVisitDetails(car, visit, plan) {
    const planById = new Map();
    plan.forEach(function (info) { planById.set(info.schedule.id, info); });
    const totals = getVisitTotals(visit);
    const worksHtml = visit.items.map(function (item) { return renderDetailWork(car, visit, item, planById); }).join('');
    let costHint = '';
    if (totals.knownItems === 0) {
      costHint = '<div class="details-empty">Стоимость не внесена. Нажмите «Редактировать» и укажите, сколько стоили запчасти и работа — расходы и прогноз пересчитаются.</div>';
    } else if (!totals.complete) {
      costHint = '<div class="details-empty">Стоимость заполнена частично: полностью указана у ' + totals.fullyKnownItems + ' из ' + totals.totalItems + ' ' + worksGen(totals.totalItems) + '.</div>';
    }
    const sourceHtml = visit.sourceText
      ? '<div class="source-quote"><b>Из заметки</b><p>' + esc(visit.sourceText) + '</p>' + (visit.importNote ? '<p class="import-note">' + esc(visit.importNote) + '</p>' : '') + '</div>'
      : '<div class="source-quote"><b>Запись</b><p>Добавлена вручную' + (visit.date ? ' · ' + esc(formatDateISO(visit.date)) : '') + '</p></div>';
    return '<div class="visit-details" id="visit-details-' + esc(visit.id) + '">' +
      '<div class="details-topline">' +
        '<span class="details-kicker">Состав работ <span class="status-pill neutral">' + visit.items.length + ' ' + worksWord(visit.items.length) + '</span></span>' +
        '<span class="details-total-note">Стоимость по каждой работе — отдельно запчасти и работа</span>' +
      '</div>' +
      '<div class="detail-head" aria-hidden="true"><span>Работа</span><span class="th-right">Запчасти</span><span class="th-right">Работа</span><span class="th-right">Итого</span><span>След. замена</span><span class="th-right">Цена след.</span></div>' +
      worksHtml +
      costHint +
      '<div class="details-footer">' +
        sourceHtml +
        '<div class="details-actions">' +
          '<button class="btn btn-quiet" type="button" data-action="edit-visit" data-visit-id="' + esc(visit.id) + '">' + ICONS.edit + ' Редактировать</button>' +
          '<button class="btn btn-danger-quiet" type="button" data-action="delete-visit" data-visit-id="' + esc(visit.id) + '">' + ICONS.trash + ' Удалить</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderDetailWork(car, visit, item, planById) {
    const schedule = item.categoryId ? car.schedule.find(function (s) { return s.id === item.categoryId; }) : null;
    const totals = {
      parts: item.partsCost === null ? '—' : fmtRub(item.partsCost),
      labor: item.laborCost === null ? '—' : fmtRub(item.laborCost),
      total: (item.partsCost === null && item.laborCost === null) ? '—' : fmtRub((item.partsCost || 0) + (item.laborCost || 0))
    };
    let dueHtml = '<span class="dw-due"><span class="dw-due-none">Без регламента</span></span>';
    let priceHtml = '<span class="dw-price is-empty">—</span>';

    if (schedule) {
      const info = planById.get(schedule.id);
      if (info && planItemForVisit(visit, info)) {
        dueHtml = '<span class="dw-due"><span class="status-pill ' + info.status + '">' + esc(duePillLabel(info)) + '</span><span class="dw-due-text">' + esc(dueStatusText(info)) + '</span></span>';
        const forecast = getForecastForCategory(car, schedule.id);
        if (forecast) {
          priceHtml = '<span class="dw-price" title="Прогноз: последняя известная цена +' + fmtNum(currentForecastPercent()) + '%"><span class="approx-sign">≈</span> ' + fmtRub(forecast.adjTotal) + '</span>';
        }
      } else if (info && info.hasLast && info.lastVisit) {
        const later = info.lastVisit;
        dueHtml = '<span class="dw-due"><span class="status-pill neutral">Закрыто позже</span><span class="dw-due-text">Следующая замена: ' + fmtKm(later.mileage) + (later.date ? ' · ' + formatDateISO(later.date) : '') + '</span></span>';
      }
    }

    return '<div class="detail-work">' +
      '<div class="dw-name"><strong>' + esc(item.title) + '</strong>' + (schedule ? '<span class="dw-category">Пункт регламента: ' + esc(schedule.name) + '</span>' : '') + '</div>' +
      '<span class="dw-cost dw-parts' + (item.partsCost === null ? ' is-empty' : '') + '">' + totals.parts + '</span>' +
      '<span class="dw-cost dw-labor' + (item.laborCost === null ? ' is-empty' : '') + '">' + totals.labor + '</span>' +
      '<span class="dw-cost dw-total' + ((item.partsCost === null && item.laborCost === null) ? ' is-empty' : '') + '">' + totals.total + '</span>' +
      dueHtml +
      priceHtml +
    '</div>';
  }

  /* ---------- Регламент ---------- */

  function renderRegulations(car) {
    const plan = getPlanItems(car);
    const byId = new Map();
    plan.forEach(function (info) { byId.set(info.schedule.id, info); });
    const metrics = getMetrics(car, plan);
    const withHistoryCount = plan.filter(function (info) { return info.hasLast; }).length;
    const fp = currentForecastPercent();

    const rules = car.schedule.map(function (scheduleItem, index) {
      return renderRuleCard(car, scheduleItem, index, byId.get(scheduleItem.id));
    }).join('');

    return '<div class="page-head">' +
        '<div>' +
          '<div class="eyebrow">Настройки расчёта</div>' +
          '<h1 class="page-title page-title--plain">Регламент обслуживания</h1>' +
          '<p class="page-sub"><span>' + esc(carFullName(car)) + '</span><span class="sep">·</span><span>Пробег: <strong>' + fmtKm(car.currentMileage) + '</strong></span></p>' +
        '</div>' +
        '<div class="head-actions">' +
          '<button class="btn btn-secondary" type="button" data-action="add-schedule">' + ICONS.plus + ' Свой пункт</button>' +
        '</div>' +
      '</div>' +
      '<div class="info-callout">' +
        '<span class="info-callout-icon">' + ICONS.info + '</span>' +
        '<div><b>Стартовый регламент — предварительный.</b> Двигатель и условия эксплуатации не уточнены, поэтому взяты базовые сервисные интервалы для вашей модели. Сверьтесь с сервисной книжкой и поправьте значения: план замен и прогнозы пересчитаются сразу после изменения.</div>' +
      '</div>' +
      '<div class="rules-meta">' +
        '<span class="meta-chip">Пунктов: <b>' + car.schedule.length + '</b></span>' +
        '<span class="meta-chip"><span class="status-dot ' + (metrics.overdueCount ? 'overdue' : 'ok') + '"></span>Просрочено: <b data-meta-overdue>' + metrics.overdueCount + '</b></span>' +
        '<span class="meta-chip">С историей: <b>' + withHistoryCount + ' из ' + car.schedule.length + '</b></span>' +
        '<button class="chip-btn" type="button" data-action="open-forecast" title="Настроить процент для прогноза цены">' + ICONS.trend + 'Прогноз: <b>+' + fmtNum(fp) + '%</b></button>' +
      '</div>' +
      (car.schedule.length ? '<div class="rules-list">' + rules + '</div>' : '<div class="panel"><div class="empty-state"><div class="empty-icon">' + ICONS.calendarSmall + '</div><h3>В регламенте пока нет пунктов</h3><p>Добавьте замену масла, фильтров или другого расходника — укажите интервал в километрах или месяцах.</p><div class="empty-actions"><button class="btn btn-primary btn-sm" type="button" data-action="add-schedule">' + ICONS.plus + ' Добавить пункт</button></div></div></div>') +
      '<p class="panel-foot" style="margin-top:16px;border:1px solid var(--line);border-radius:16px;background:rgba(255,253,248,.55)"><span>Изменения интервалов сохраняются автоматически. «0» в поле «мес.» — срок по дате не учитывается.</span><span>Прогноз: последняя известная цена +' + fmtNum(fp) + '%</span></p>';
  }

  function renderRuleCard(car, scheduleItem, index, info) {
    const hasLast = Boolean(info && info.hasLast);
    const status = hasLast && info.status !== 'nodata' ? info.status : 'nodata';
    const forecast = getForecastForCategory(car, scheduleItem.id);
    const fp = currentForecastPercent();
    const lastText = hasLast
      ? 'Последняя замена: ' + fmtKm(info.lastVisit.mileage) + ' · ' + (info.lastVisit.date ? formatDateISO(info.lastVisit.date) + (info.lastVisit.dateEstimated ? ' (дата заметки)' : '') : 'дата не указана')
      : 'Последняя замена не указана';

    let nextHtml;
    if (hasLast && info.status !== 'nodata') {
      const nextValue = info.nextMileage !== null ? fmtKm(info.nextMileage) : (info.nextDate ? 'до ' + formatDateISO(info.nextDate) : '—');
      nextHtml = '<div class="rule-next-line"><span class="rule-next-km">' + esc(nextValue) + '</span><span class="status-pill ' + info.status + '">' + esc(duePillLabel(info)) + '</span></div>' +
        '<p class="rule-next-note">' + esc(dueStatusText(info)) + '</p>' +
        '<div class="progress" aria-hidden="true"><span style="width:' + Math.round(info.progress * 100) + '%"></span></div>';
    } else if (hasLast) {
      nextHtml = '<div class="rule-nodata">' + esc(dueStatusText(info)) + '. <button class="text-btn" type="button" data-action="edit-visit" data-visit-id="' + esc(info.lastVisit.id) + '">Указать дату</button></div>';
    } else {
      nextHtml = '<div class="rule-nodata">Нет данных для расчёта. <button class="text-btn" type="button" data-action="add-for-schedule" data-schedule-id="' + esc(scheduleItem.id) + '">Указать замену</button></div>';
    }

    let priceHtml;
    if (forecast) {
      priceHtml = '<div class="rule-price-main"><span class="approx-sign">≈</span> ' + fmtRub(forecast.adjTotal) + '</div>' +
        '<p class="rule-price-note">Последняя цена ' + fmtRub(forecast.baseTotal) + ' · +' + fmtNum(fp) + '% · ' + fmtKm(forecast.visit.mileage) + '</p>';
    } else {
      priceHtml = '<div class="rule-price-main is-empty">—</div>' +
        '<p class="rule-price-note">' + (hasLast ? 'Внесите стоимость прошлой замены — подсказка появится автоматически' : 'Появится после внесения стоимости замены') + '</p>';
    }

    const name = scheduleItem.name;
    return '<article class="rule-card status-' + status + '" data-rule-id="' + esc(scheduleItem.id) + '">' +
      '<div class="rule-top">' +
        '<div class="rule-title-wrap">' +
          '<span class="rule-index">' + pad2(index + 1) + '</span>' +
          '<div><h3>' + esc(scheduleItem.name) + '</h3><p class="rule-last">' + esc(lastText) + '</p></div>' +
        '</div>' +
        '<div class="rule-controls">' +
          '<button class="icon-btn icon-btn--danger" type="button" data-action="delete-schedule" data-schedule-id="' + esc(scheduleItem.id) + '" aria-label="Удалить пункт регламента: ' + esc(name) + '" title="Удалить пункт">' + ICONS.trash + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="rule-body">' +
        '<div class="rule-col">' +
          '<span class="rule-col-label">Интервал</span>' +
          '<div class="interval-row">' +
            '<label class="interval-part">каждые <input class="interval-input" type="text" inputmode="numeric" value="' + esc(String(scheduleItem.intervalKm)) + '" data-schedule-id="' + esc(scheduleItem.id) + '" data-schedule-field="intervalKm" aria-label="Интервал в километрах для пункта ' + esc(name) + '"> км</label>' +
            '<label class="interval-part">или <input class="interval-input" type="text" inputmode="numeric" value="' + esc(String(scheduleItem.intervalMonths)) + '" data-schedule-id="' + esc(scheduleItem.id) + '" data-schedule-field="intervalMonths" aria-label="Интервал в месяцах для пункта ' + esc(name) + '"> мес.</label>' +
          '</div>' +
          '<p class="rule-interval-note">' + esc(intervalNote(scheduleItem)) + '</p>' +
        '</div>' +
        '<div class="rule-col">' +
          '<span class="rule-col-label">Следующая замена</span>' +
          '<div class="rule-next-slot">' + nextHtml + '</div>' +
        '</div>' +
        '<div class="rule-col rule-col--price">' +
          '<span class="rule-col-label">Цена следующей</span>' +
          priceHtml +
        '</div>' +
      '</div>' +
    '</article>';
  }

  /* ==========================================================================
     Модальные окна
     ========================================================================== */

  function rememberFocus() {
    lastModalFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }

  function openModal(nextModal) {
    rememberFocus();
    activeModal = nextModal;
    document.body.classList.add('modal-open');
    renderModal();
  }

  function closeModal() {
    activeModal = null;
    modalRoot.innerHTML = '';
    modalRoot.onclick = null;
    modalRoot.oninput = null;
    modalRoot.onchange = null;
    modalRoot.onkeydown = null;
    modalRoot.onmousedown = null;
    modalRoot.onsubmit = null;
    document.body.classList.remove('modal-open');
    const target = lastModalFocus;
    lastModalFocus = null;
    if (target && document.contains(target) && typeof target.focus === 'function') {
      target.focus({ preventScroll: true });
    }
    if (appReady && syncSettings.token) scheduleSyncPush(500);
  }

  function modalFrame(options) {
    const opts = options;
    const sizeClass = opts.size ? ' modal--' + opts.size : '';
    return '<div class="modal-backdrop" data-modal-backdrop="true">' +
      '<div class="modal' + sizeClass + '" role="dialog" aria-modal="true" aria-labelledby="modalTitle">' +
        '<div class="modal-head">' +
          '<div>' +
            '<span class="modal-kicker">' + esc(opts.kicker || '') + '</span>' +
            '<h2 class="modal-title" id="modalTitle">' + esc(opts.title || '') + '</h2>' +
            (opts.subtitle ? '<p class="modal-sub">' + opts.subtitle + '</p>' : '') +
          '</div>' +
          '<button class="modal-close" type="button" data-modal-action="cancel" aria-label="Закрыть окно">' + ICONS.close + '</button>' +
        '</div>' +
        opts.content +
      '</div>' +
    '</div>';
  }

  function errorBlock(message) {
    return message ? '<div class="modal-error" role="alert">' + ICONS.alert + '<span>' + esc(message) + '</span></div>' : '';
  }

  function renderModal(options) {
    const opts = options || {};
    if (!activeModal) return;
    const oldBody = modalRoot.querySelector('.modal-body');
    const oldScroll = oldBody ? oldBody.scrollTop : 0;
    let markup = '';

    if (activeModal.type === 'confirm') markup = renderConfirmModal();
    else if (activeModal.type === 'mileage') markup = renderMileageModal();
    else if (activeModal.type === 'forecast') markup = renderForecastModal();
    else if (activeModal.type === 'schedule-add') markup = renderScheduleAddModal();
    else if (activeModal.type === 'car-menu') markup = renderCarMenuModal();
    else if (activeModal.type === 'sync') markup = renderSyncModal();
    else if (activeModal.type === 'visit') markup = renderVisitModal();

    modalRoot.innerHTML = markup;
    modalRoot.onclick = handleModalClick;
    modalRoot.oninput = handleModalInput;
    modalRoot.onchange = handleModalChange;
    modalRoot.onkeydown = handleModalKeydown;
    modalRoot.onsubmit = handleModalSubmit;
    modalRoot.onmousedown = handleModalMouseDown;

    const newBody = modalRoot.querySelector('.modal-body');
    if (newBody && oldScroll && !opts.resetScroll) newBody.scrollTop = oldScroll;

    let focusTarget = null;
    if (opts.focusSelector) {
      focusTarget = modalRoot.querySelector(opts.focusSelector);
    }
    if (!focusTarget && !opts.noAutofocus) {
      focusTarget = modalRoot.querySelector('[autofocus]') || modalRoot.querySelector('.modal-body input:not([type="hidden"]), .modal-body select, .modal-body textarea') || modalRoot.querySelector('.modal button');
    }
    if (focusTarget && typeof focusTarget.focus === 'function') {
      focusTarget.focus({ preventScroll: true });
      if (opts.select && typeof focusTarget.select === 'function') focusTarget.select();
    }
  }

  function modalButtons(options) {
    const opts = options || {};
    return '<div class="modal-foot">' +
      (opts.note ? '<span class="modal-foot-note">' + esc(opts.note) + '</span>' : '') +
      '<button class="btn btn-secondary" type="button" data-modal-action="cancel">' + esc(opts.cancelLabel || 'Отмена') + '</button>' +
      '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" type="submit">' + (opts.icon || '') + ' ' + esc(opts.submitLabel || 'Сохранить') + '</button>' +
    '</div>';
  }

  /* ---------- Подтверждение ---------- */

  function openConfirmModal(config) {
    openModal({
      type: 'confirm',
      title: config.title,
      kicker: config.kicker || 'Подтверждение',
      body: config.body,
      confirmLabel: config.confirmLabel || 'Удалить',
      danger: config.danger !== false,
      onConfirm: config.onConfirm
    });
  }

  function renderConfirmModal() {
    const m = activeModal;
    const content = '<form data-modal-form="confirm">' +
      '<div class="modal-body"><p class="modal-text">' + esc(m.body) + '</p></div>' +
      '<div class="modal-foot">' +
        '<button class="btn btn-secondary" type="button" data-modal-action="cancel">Отмена</button>' +
        '<button class="btn ' + (m.danger ? 'btn-danger' : 'btn-primary') + '" type="submit">' + esc(m.confirmLabel) + '</button>' +
      '</div>' +
    '</form>';
    return modalFrame({ size: 'sm', kicker: m.kicker, title: m.title, content: content });
  }

  /* ---------- Пробег ---------- */

  function openMileageModal() {
    const car = activeCar();
    openModal({
      type: 'mileage',
      carId: car.id,
      value: String(car.currentMileage),
      error: ''
    });
  }

  function renderMileageModal() {
    const m = activeModal;
    const car = state.cars.find(function (c) { return c.id === m.carId; }) || activeCar();
    const min = maxRecordedMileage(car);
    const content = '<form data-modal-form="mileage" novalidate>' +
      '<div class="modal-body">' +
        errorBlock(m.error) +
        '<div class="field">' +
          '<label class="field-label" for="mileageInput">Текущий пробег, км</label>' +
          '<div class="input-wrap"><input class="input has-suffix" id="mileageInput" type="text" inputmode="numeric" autocomplete="off" value="' + esc(m.value) + '" placeholder="Например, 300000"><span class="input-suffix">км</span></div>' +
          '<span class="field-hint">' + (min ? 'Минимум по последней записи: ' + fmtKm(min) + '. ' : '') + 'От этого значения считаются остатки до следующих замен.</span>' +
        '</div>' +
        '<div class="modal-callout">' + esc(car.make + ' ' + car.model + ' · ' + car.year) + '. Если пробег изменился после поездки — просто обновите его здесь.</div>' +
      '</div>' +
      modalButtons({ submitLabel: 'Сохранить пробег', icon: ICONS.check }) +
    '</form>';
    return modalFrame({ size: 'sm', kicker: 'Автомобиль', title: 'Обновить пробег', content: content, subtitle: 'Остатки по регламенту и статусы замен пересчитаются автоматически.' });
  }

  /* ---------- Процент прогноза ---------- */

  function openForecastModal() {
    openModal({
      type: 'forecast',
      value: String(currentForecastPercent()),
      error: ''
    });
  }

  function renderForecastModal() {
    const m = activeModal;
    const content = '<form data-modal-form="forecast" novalidate>' +
      '<div class="modal-body">' +
        errorBlock(m.error) +
        '<div class="field">' +
          '<label class="field-label" for="forecastInput">На сколько процентов дороже прошлой цена</label>' +
          '<div class="input-wrap"><input class="input has-suffix" id="forecastInput" type="number" inputmode="decimal" min="0" max="100" step="1" value="' + esc(m.value) + '" placeholder="5"><span class="input-suffix">%</span></div>' +
          '<span class="field-hint">Берём последнюю известную стоимость запчастей и работы по этой же работе и увеличиваем на выбранный процент. Подсказку всегда можно изменить вручную.</span>' +
        '</div>' +
        '<div class="modal-callout">Например, при прошлой цене 4 300 ₽ и прогнозе +5% приложение подскажет около ' + fmtRub(4300 * 1.05) + '.<br>Поставьте 0, если хотите видеть прошлую цену без увеличения.</div>' +
      '</div>' +
      modalButtons({ submitLabel: 'Сохранить процент', icon: ICONS.check }) +
    '</form>';
    return modalFrame({ size: 'sm', kicker: 'Автоподсказка цены', title: 'Настройка прогноза', content: content, subtitle: 'Используется для колонки «Цена следующей» и подсказок при вводе стоимости.' });
  }

  /* ---------- Свой пункт регламента ---------- */

  function openScheduleAddModal() {
    openModal({
      type: 'schedule-add',
      carId: activeCar().id,
      draft: { name: '', intervalKm: '15000', intervalMonths: '12' },
      error: ''
    });
  }

  function renderScheduleAddModal() {
    const m = activeModal;
    const d = m.draft;
    const content = '<form data-modal-form="schedule-add" novalidate>' +
      '<div class="modal-body">' +
        errorBlock(m.error) +
        '<div class="field">' +
          '<label class="field-label" for="ruleName">Название работы или расходника</label>' +
          '<input class="input" id="ruleName" type="text" autocomplete="off" placeholder="Например, Ремень ГРМ или Тормозные колодки" value="' + esc(d.name) + '" data-schedule-draft="name" autofocus>' +
          '<span class="field-hint">Название появится в регламенте, плане замен и в подсказках при добавлении записи.</span>' +
        '</div>' +
        '<div class="form-section-head"><h3 class="form-section-title">Периодичность</h3></div>' +
        '<div class="form-grid">' +
          '<div class="field">' + '<label class="field-label" for="ruleKm">Интервал по пробегу</label><div class="input-wrap"><input class="input has-suffix" id="ruleKm" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="' + esc(d.intervalKm) + '" data-schedule-draft="intervalKm"><span class="input-suffix">км</span></div><span class="field-hint">0 — не учитывать пробег.</span></div>' +
          '<div class="field">' + '<label class="field-label" for="ruleMonths">Интервал по времени</label><div class="input-wrap"><input class="input has-suffix" id="ruleMonths" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="' + esc(d.intervalMonths) + '" data-schedule-draft="intervalMonths"><span class="input-suffix">мес.</span></div><span class="field-hint">0 — не учитывать срок.</span></div>' +
        '</div>' +
        '<div class="modal-callout">Если указаны оба интервала, замена наступит по тому, что сработает раньше. Интервалы можно будет изменить в любой момент.</div>' +
      '</div>' +
      modalButtons({ submitLabel: 'Добавить пункт', icon: ICONS.plus }) +
    '</form>';
    return modalFrame({ size: 'md', kicker: 'Регламент', title: 'Свой пункт регламента', content: content, subtitle: 'Добавьте работу, которой нет в стартовом списке.' });
  }

  /* ---------- Меню автомобилей на мобильном ---------- */

  function openCarMenuModal() {
    openModal({ type: 'car-menu' });
  }

  function renderCarMenuModal() {
    const currentId = state.selectedCarId;
    const content = '<div class="modal-body">' +
      state.cars.map(function (car) {
        const active = car.id === currentId;
        const visits = car.visits.length;
        return '<button class="garage-car' + (active ? ' is-active' : '') + '" type="button" data-modal-action="choose-car" data-car-id="' + esc(car.id) + '" style="margin-bottom:7px;padding:11px 12px;border-color:var(--line);background:' + (active ? 'var(--forest-soft)' : 'var(--surface-soft)') + ';color:var(--ink);">' +
          '<span class="garage-car-icon" style="background:' + (active ? 'var(--forest)' : 'var(--surface-tint)') + ';color:' + (active ? '#fff5e2' : 'var(--muted)') + ';">' + ICONS.car + '</span>' +
          '<span class="garage-car-copy"><span class="garage-car-name" style="color:var(--ink);">' + esc(car.make + ' ' + car.model) + '</span><span class="garage-car-meta" style="color:var(--muted);">' + esc(car.year + ' · ' + fmtKm(car.currentMileage) + ' · ' + (visits ? visits + ' ' + visitsWord(visits) : 'записей пока нет')) + '</span></span>' +
          '<span class="garage-car-indicator" style="' + (active ? 'border-color:var(--accent);background:var(--accent);box-shadow:0 0 0 4px rgba(28,106,87,.11);' : '') + '"></span>' +
        '</button>';
      }).join('') +
      '</div>' +
      '<div class="modal-foot"><button class="btn btn-secondary" type="button" data-modal-action="cancel">Закрыть</button></div>';
    return modalFrame({ size: 'sm', kicker: 'Гараж', title: 'Выберите автомобиль', content: content });
  }

  /* ---------- Форма записи ---------- */

  function emptyDraftItem(categoryId, title) {
    return { id: null, categoryId: categoryId || null, title: title || '', partsCost: '', laborCost: '' };
  }

  function openVisitModal(options) {
    const opts = options || {};
    const car = activeCar();
    if (opts.visitId) {
      const visit = findVisit(car, opts.visitId);
      if (!visit) return;
      const draft = {
        date: visit.date || '',
        mileage: String(visit.mileage),
        items: visit.items.map(function (item) {
          return {
            id: item.id,
            categoryId: item.categoryId || null,
            title: item.title,
            partsCost: item.partsCost === null ? '' : String(item.partsCost),
            laborCost: item.laborCost === null ? '' : String(item.laborCost)
          };
        })
      };
      if (!draft.items.length) draft.items.push(emptyDraftItem(null, ''));
      activeModal = {
        type: 'visit',
        mode: 'edit',
        visitId: visit.id,
        draft: draft,
        originalVisit: visit,
        error: ''
      };
      rememberFocus();
      document.body.classList.add('modal-open');
      const firstMissingCost = draft.items.findIndex(function (it) { return it.partsCost === '' || it.laborCost === ''; });
      const focusIndex = firstMissingCost === -1 ? 0 : firstMissingCost;
      const focusSelector = firstMissingCost !== -1
        ? '.work-edit[data-index="' + focusIndex + '"] [data-work-field="partsCost"]'
        : '.work-title-input[data-index="0"]';
      renderModal({ focusSelector: focusSelector });
    } else {
      let categoryId = opts.categoryId || null;
      let title = '';
      const schedule = categoryId ? car.schedule.find(function (s) { return s.id === categoryId; }) : null;
      if (schedule) title = schedule.name;
      const item = emptyDraftItem(categoryId, title);
      if (categoryId) {
        const suggestion = getCostSuggestion(car, categoryId, null);
        if (suggestion) {
          if (suggestion.adjParts !== null) item.partsCost = String(suggestion.adjParts);
          if (suggestion.adjLabor !== null) item.laborCost = String(suggestion.adjLabor);
        }
      }
      activeModal = {
        type: 'visit',
        mode: 'new',
        visitId: null,
        draft: { date: todayISO(), mileage: String(car.currentMileage), items: [item] },
        originalVisit: null,
        error: ''
      };
      rememberFocus();
      document.body.classList.add('modal-open');
      const focusSelector = categoryId ? '[data-work-field="partsCost"]' : '.work-title-input[data-index="0"]';
      renderModal({ focusSelector: focusSelector, select: !categoryId });
    }
  }

  function parseCost(value) {
    if (value === null || value === undefined) return null;
    const digits = String(value).replace(/[^\d]/g, '');
    if (digits === '') return null;
    return Number(digits);
  }

  function draftTotals(draft) {
    let parts = 0;
    let labor = 0;
    let known = 0;
    draft.items.forEach(function (item) {
      const p = parseCost(item.partsCost);
      const l = parseCost(item.laborCost);
      if (p !== null) parts += p;
      if (l !== null) labor += l;
      if (p !== null || l !== null) known += 1;
    });
    return { parts: parts, labor: labor, total: parts + labor, known: known };
  }

  function draftItemsCount(draft) {
    return draft.items.filter(function (item) {
      return item.title.trim() !== '' || parseCost(item.partsCost) !== null || parseCost(item.laborCost) !== null;
    }).length;
  }

  function renderAutoHint(car, m, item, index) {
    if (!item.categoryId) return '<div class="auto-hint-slot" data-auto-hint="' + index + '"></div>';
    const suggestion = getCostSuggestion(car, item.categoryId, m.mode === 'edit' ? m.visitId : null);
    if (!suggestion) {
      return '<div class="auto-hint-slot" data-auto-hint="' + index + '"><div class="auto-hint is-muted">' + ICONS.spark + ' Подсказка появится, когда будет внесена стоимость этой работы хотя бы в одной записи.</div></div>';
    }
    const adjPartsText = suggestion.adjParts === null ? '—' : fmtRub(suggestion.adjParts);
    const adjLaborText = suggestion.adjLabor === null ? '—' : fmtRub(suggestion.adjLabor);
    const actualParts = parseCost(item.partsCost);
    const actualLabor = parseCost(item.laborCost);
    const partsMatch = suggestion.adjParts === null ? actualParts === null : actualParts === suggestion.adjParts;
    const laborMatch = suggestion.adjLabor === null ? actualLabor === null : actualLabor === suggestion.adjLabor;
    const fp = fmtNum(currentForecastPercent());
    if (partsMatch && laborMatch) {
      return '<div class="auto-hint-slot" data-auto-hint="' + index + '"><div class="auto-hint">' + ICONS.spark + '<span><b>Подставлено</b> из прошлой замены (' + fmtKm(suggestion.visit.mileage) + '): запчасти ' + adjPartsText + ', работа ' + adjLaborText + ' · +' + fp + '% к прошлой цене. Проверьте фактическую сумму.</span></div></div>';
    }
    return '<div class="auto-hint-slot" data-auto-hint="' + index + '"><div class="auto-hint">' + ICONS.spark + '<span><b>Подсказка</b> по прошлой замене (' + fmtKm(suggestion.visit.mileage) + '): запчасти ' + adjPartsText + ', работа ' + adjLaborText + ' · +' + fp + '%.</span><button class="auto-apply" type="button" data-modal-action="apply-suggestion" data-index="' + index + '">Подставить</button></div></div>';
  }

  function renderDraftItem(car, m, item, index) {
    const suggestion = item.categoryId ? getCostSuggestion(car, item.categoryId, m.mode === 'edit' ? m.visitId : null) : null;
    const partsPlaceholder = suggestion && suggestion.adjParts !== null ? fmtNum(suggestion.adjParts) : '0';
    const laborPlaceholder = suggestion && suggestion.adjLabor !== null ? fmtNum(suggestion.adjLabor) : '0';
    return '<div class="work-edit" data-index="' + index + '">' +
      '<div class="work-edit-head">' +
        '<span class="work-edit-num">Работа ' + pad2(index + 1) + '</span>' +
        '<button class="work-remove" type="button" data-modal-action="remove-item" data-index="' + index + '" aria-label="Удалить работу ' + (index + 1) + '" title="Удалить работу"' + (activeModal.draft.items.length === 1 ? ' disabled' : '') + '>' + ICONS.trash + '</button>' +
      '</div>' +
      '<div class="work-fields">' +
        '<label class="work-field work-field--title"><span>Работа или запчасть</span>' +
          '<div class="work-suggest-wrap">' +
            '<input class="input work-title-input" type="text" inputmode="text" autocomplete="off" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="suggestions-' + index + '" placeholder="Например, масло ДВС + фильтр" value="' + esc(item.title) + '" data-index="' + index + '" data-work-field="title">' +
            '<div class="suggestions" id="suggestions-' + index + '" data-suggestions="' + index + '" role="listbox"></div>' +
          '</div>' +
        '</label>' +
        '<label class="work-field"><span>Запчасти, ₽</span><input class="input" type="text" inputmode="numeric" autocomplete="off" value="' + esc(item.partsCost) + '" placeholder="' + esc(partsPlaceholder) + '" data-index="' + index + '" data-work-field="partsCost"></label>' +
        '<label class="work-field"><span>Работа, ₽</span><input class="input" type="text" inputmode="numeric" autocomplete="off" value="' + esc(item.laborCost) + '" placeholder="' + esc(laborPlaceholder) + '" data-index="' + index + '" data-work-field="laborCost"></label>' +
      '</div>' +
      renderAutoHint(car, m, item, index) +
    '</div>';
  }

  function renderVisitModal() {
    const m = activeModal;
    const car = state.cars.find(function (c) { return c.id === activeCar().id; }) || activeCar();
    const d = m.draft;
    const isEdit = m.mode === 'edit';
    const totals = draftTotals(d);
    const originalDate = isEdit && m.originalVisit ? m.originalVisit.date : null;
    const dateHint = isEdit && m.originalVisit && !originalDate
      ? 'В исходной заметке даты не было. Можно оставить пустым или указать дату.'
      : 'По умолчанию сегодня. Для исторической записи можно изменить.';
    const mileageHint = 'Сейчас на одометре: ' + fmtKm(car.currentMileage) + '. Если пробег больше — он обновится автоматически.';
    const works = d.items.map(function (item, index) { return renderDraftItem(car, m, item, index); }).join('');
    const partsText = fmtRub(totals.parts) + ' запчасти';
    const laborText = fmtRub(totals.labor) + ' работа';
    const content = '<form data-modal-form="visit" novalidate>' +
      '<div class="modal-body">' +
        errorBlock(m.error) +
        '<div class="form-grid">' +
          '<div class="field">' +
            '<label class="field-label" for="visitDate">Дата</label>' +
            '<input class="input" id="visitDate" type="date" value="' + esc(d.date) + '" data-draft-field="date">' +
            '<span class="field-hint' + (isEdit && m.originalVisit && !originalDate ? ' is-warn' : '') + '">' + esc(dateHint) + '</span>' +
          '</div>' +
          '<div class="field">' +
            '<label class="field-label" for="visitMileage">Пробег, км</label>' +
            '<div class="input-wrap"><input class="input has-suffix" id="visitMileage" type="text" inputmode="numeric" autocomplete="off" value="' + esc(d.mileage) + '" data-draft-field="mileage" placeholder="300000"><span class="input-suffix">км</span></div>' +
            '<span class="field-hint">' + esc(mileageHint) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="form-section-head"><h3 class="form-section-title">Что сделано</h3><button class="add-work-btn" type="button" data-modal-action="add-item">' + ICONS.plus + ' Ещё работа</button></div>' +
        '<div class="work-list">' + works + '</div>' +
        '<div class="draft-total">' +
          '<div class="draft-total-copy"><span class="draft-total-label">Итого по записи</span><span class="draft-total-split" id="draftTotalSplit">' + partsText + ' · ' + laborText + '</span></div>' +
          '<div class="draft-total-value" id="draftTotalValue">' + fmtRub(totals.total) + '</div>' +
        '</div>' +
        '<div class="field-hint" style="margin-top:9px;">Стоимость можно оставить пустой и заполнить позже. Подсказка цены работает по последней стоимости этой же работы.</div>' +
      '</div>' +
      '<div class="modal-foot">' +
        '<span class="modal-foot-note">' + (isEdit ? 'Изменения сразу пересчитают план и расходы' : 'Валюта — рубли. Данные сохранятся в браузере') + '</span>' +
        '<button class="btn btn-secondary" type="button" data-modal-action="cancel">Отмена</button>' +
        '<button class="btn btn-primary" type="submit">' + ICONS.check + ' ' + (isEdit ? 'Сохранить изменения' : 'Добавить запись') + '</button>' +
      '</div>' +
    '</form>';
    return modalFrame({
      size: 'wide',
      kicker: isEdit ? 'Редактирование записи' : 'Новая запись',
      title: isEdit ? 'Редактировать обслуживание' : 'Добавить обслуживание',
      subtitle: esc(carName(car)) + ' · ' + esc(car.year) + ' · ' + fmtKm(car.currentMileage) + ' на одометре',
      content: content
    });
  }

  function getVisitDraftItem(index) {
    if (!activeModal || activeModal.type !== 'visit') return null;
    return activeModal.draft.items[index] || null;
  }

  function closeAllSuggestions() {
    modalRoot.querySelectorAll('.suggestions.is-open').forEach(function (el) { el.classList.remove('is-open'); });
    modalRoot.querySelectorAll('.work-title-input').forEach(function (el) { el.setAttribute('aria-expanded', 'false'); });
  }

  function updateSuggestions(car, index, query) {
    const box = modalRoot.querySelector('.suggestions[data-suggestions="' + index + '"]');
    const input = modalRoot.querySelector('.work-title-input[data-index="' + index + '"]');
    if (!box || !input) return;
    box.innerHTML = suggestionHtml(car, index, query);
    box.classList.add('is-open');
    input.setAttribute('aria-expanded', 'true');
  }

  function updateDraftTotalDom() {
    if (!activeModal || activeModal.type !== 'visit') return;
    const totals = draftTotals(activeModal.draft);
    const valueEl = modalRoot.querySelector('#draftTotalValue');
    const splitEl = modalRoot.querySelector('#draftTotalSplit');
    if (valueEl) valueEl.textContent = fmtRub(totals.total);
    if (splitEl) splitEl.textContent = fmtRub(totals.parts) + ' запчасти · ' + fmtRub(totals.labor) + ' работа';
  }

  function refreshAutoHint(index) {
    if (!activeModal || activeModal.type !== 'visit') return;
    const car = activeCar();
    const item = getVisitDraftItem(index);
    if (!item) return;
    const slot = modalRoot.querySelector('.auto-hint-slot[data-auto-hint="' + index + '"]');
    if (slot) slot.innerHTML = renderAutoHint(car, activeModal, item, index);
    const partsInput = modalRoot.querySelector('[data-work-field="partsCost"][data-index="' + index + '"]');
    const laborInput = modalRoot.querySelector('[data-work-field="laborCost"][data-index="' + index + '"]');
    const suggestion = item.categoryId ? getCostSuggestion(car, item.categoryId, activeModal.mode === 'edit' ? activeModal.visitId : null) : null;
    if (partsInput) partsInput.placeholder = suggestion && suggestion.adjParts !== null ? fmtNum(suggestion.adjParts) : '0';
    if (laborInput) laborInput.placeholder = suggestion && suggestion.adjLabor !== null ? fmtNum(suggestion.adjLabor) : '0';
  }

  function autoFillItemFromSuggestion(index) {
    const car = activeCar();
    const item = getVisitDraftItem(index);
    if (!item || !item.categoryId) return false;
    const suggestion = getCostSuggestion(car, item.categoryId, activeModal.mode === 'edit' ? activeModal.visitId : null);
    if (!suggestion) return false;
    item.partsCost = suggestion.adjParts === null ? '' : String(suggestion.adjParts);
    item.laborCost = suggestion.adjLabor === null ? '' : String(suggestion.adjLabor);
    return true;
  }

  function pickSuggestion(index, categoryId, title) {
    const item = getVisitDraftItem(index);
    if (!item) return;
    item.categoryId = categoryId || null;
    item.title = title || '';
    if (item.partsCost.trim() === '' && item.laborCost.trim() === '') {
      autoFillItemFromSuggestion(index);
    }
    updateDraftTotalDom();
    renderModal({ focusSelector: '[data-work-field="partsCost"][data-index="' + index + '"]', select: true });
  }

  function addDraftItem() {
    activeModal.draft.items.push(emptyDraftItem(null, ''));
    renderModal({ focusSelector: '.work-title-input[data-index="' + (activeModal.draft.items.length - 1) + '"]' });
  }

  function removeDraftItem(index) {
    if (activeModal.draft.items.length <= 1) return;
    activeModal.draft.items.splice(index, 1);
    const focusIndex = Math.max(0, Math.min(index, activeModal.draft.items.length - 1));
    renderModal({ focusSelector: '.work-title-input[data-index="' + focusIndex + '"]' });
  }

  function validateVisitDraft(draft, mode, originalVisit) {
    const mileage = parseCost(draft.mileage);
    if (mileage === null || !Number.isFinite(mileage)) return { error: 'Укажите пробег целым числом.' };
    if (mileage < 0 || mileage > 9999999) return { error: 'Проверьте пробег: допустимо от 0 до 9 999 999 км.' };
    if (draft.date && !isValidISODate(draft.date)) return { error: 'Проверьте дату: используйте формат ДД.ММ.ГГГГ.' };
    if (mode === 'new' && !draft.date) return { error: 'Укажите дату обслуживания.' };
    const cleanItems = [];
    for (let i = 0; i < draft.items.length; i++) {
      const item = draft.items[i];
      const title = item.title.trim();
      const parts = parseCost(item.partsCost);
      const labor = parseCost(item.laborCost);
      if (!title && parts === null && labor === null) continue;
      if (!title) return { error: 'Укажите название работы в строке ' + (i + 1) + ' или удалите пустую строку.', focusIndex: i };
      if (parts !== null && parts > 99999999) return { error: 'Слишком большая стоимость запчастей в строке ' + (i + 1) + '.' };
      if (labor !== null && labor > 99999999) return { error: 'Слишком большая стоимость работы в строке ' + (i + 1) + '.' };
      cleanItems.push({ id: item.id || null, categoryId: item.categoryId || null, title: title, partsCost: parts, laborCost: labor });
    }
    if (!cleanItems.length) return { error: 'Добавьте хотя бы одну работу или замену.' };
    return { mileage: mileage, cleanItems: cleanItems };
  }

  function submitVisitForm() {
    if (!activeModal || activeModal.type !== 'visit') return;
    const m = activeModal;
    const car = activeCar();
    const validation = validateVisitDraft(m.draft, m.mode, m.originalVisit);
    if (validation.error) {
      m.error = validation.error;
      const focusSelector = validation.focusIndex !== undefined
        ? '.work-title-input[data-index="' + validation.focusIndex + '"]'
        : null;
      renderModal({ focusSelector: focusSelector, noAutofocus: !focusSelector });
      return;
    }
    const isEdit = m.mode === 'edit';
    const original = m.originalVisit;
    const visitId = isEdit ? original.id : uid('visit');
    const dateChanged = !original || (m.draft.date || '') !== (original.date || '');
    const dateEstimated = isEdit && original.dateEstimated && !dateChanged;
    const items = validation.cleanItems.map(function (item, index) {
      return {
        id: item.id || uid('item'),
        categoryId: item.categoryId || null,
        title: item.title,
        partsCost: item.partsCost,
        laborCost: item.laborCost
      };
    });
    const visit = {
      id: visitId,
      mileage: validation.mileage,
      date: m.draft.date || null,
      dateEstimated: dateEstimated,
      sourceText: isEdit && original ? original.sourceText || '' : '',
      importNote: isEdit && original ? original.importNote || '' : '',
      items: items
    };
    if (isEdit) {
      const index = car.visits.findIndex(function (v) { return v.id === visitId; });
      if (index !== -1) car.visits[index] = visit;
    } else {
      car.visits.push(visit);
    }
    let mileageUpdated = false;
    if (visit.mileage > car.currentMileage) {
      car.currentMileage = visit.mileage;
      mileageUpdated = true;
    }
    saveState();
    ui.expandedVisits.add(visitId);
    if (ui.historyFilter === 'priced' && getVisitTotals(visit).total === null) ui.historyFilter = 'all';
    if (ui.search) ui.search = '';
    closeModal();
    if (ui.view !== 'smeta') ui.view = 'smeta';
    renderApp({ keepScroll: false });
    if (mileageUpdated) {
      showToast('Запись сохранена. Пробег обновлён до ' + fmtKm(car.currentMileage));
    } else {
      showToast(isEdit ? 'Изменения сохранены' : 'Запись добавлена');
    }
    const justSaved = viewRoot.querySelector('.visit-group[data-visit-id="' + visitId + '"]');
    if (justSaved) justSaved.scrollIntoView({ block: 'center', behavior: 'auto' });
  }

  /* ---------- Обработчики модальных окон ---------- */

  function findDraftItemFromTarget(target) {
    const field = target.closest('[data-work-field]');
    if (!field || !activeModal || activeModal.type !== 'visit') return null;
    const index = Number(field.dataset.index);
    const item = getVisitDraftItem(index);
    if (!item) return null;
    return { field: field, index: index, item: item, key: field.dataset.workField };
  }

  function handleModalMouseDown(event) {
    if (event.target.closest('.suggestion')) event.preventDefault();
  }

  function handleModalClick(event) {
    const backdrop = event.target.closest('[data-modal-backdrop]');
    if (backdrop && event.target === backdrop) {
      closeModal();
      return;
    }
    const actionEl = event.target.closest('[data-modal-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.modalAction;
    if (action === 'cancel') {
      closeModal();
      return;
    }
    if (action === 'choose-car') {
      const id = actionEl.dataset.carId;
      closeModal();
      switchCar(id);
      return;
    }
    if (activeModal && activeModal.type === 'sync') {
      if (action === 'sync-now') {
        manualSyncFromModal();
        return;
      }
      if (action === 'sync-disconnect') {
        disconnectSyncFromModal();
        return;
      }
    }
    if (!activeModal) return;
    if (activeModal.type === 'visit') {
      if (action === 'pick-suggestion') {
        event.preventDefault();
        pickSuggestion(Number(actionEl.dataset.index), actionEl.dataset.categoryId, actionEl.dataset.title);
        return;
      }
      if (action === 'add-item') {
        addDraftItem();
        return;
      }
      if (action === 'remove-item') {
        removeDraftItem(Number(actionEl.dataset.index));
        return;
      }
      if (action === 'apply-suggestion') {
        const index = Number(actionEl.dataset.index);
        if (autoFillItemFromSuggestion(index)) {
          renderModal({ focusSelector: '[data-work-field="partsCost"][data-index="' + index + '"]', select: true });
          showToast('Подсказка подставлена — проверьте фактическую сумму');
        }
        return;
      }
    }
  }

  function handleModalInput(event) {
    const t = event.target;
    if (!activeModal) return;
    if (activeModal.type === 'sync' && t.id === 'syncTokenInput') {
      activeModal.tokenDraft = t.value;
      activeModal.error = '';
      return;
    }
    if (activeModal.type === 'mileage' && t.id === 'mileageInput') {
      const digits = t.value.replace(/\D+/g, '');
      if (digits !== t.value) t.value = digits;
      activeModal.value = digits;
      activeModal.error = '';
      return;
    }
    if (activeModal.type === 'forecast' && t.id === 'forecastInput') {
      activeModal.value = t.value;
      activeModal.error = '';
      return;
    }
    if (activeModal.type === 'schedule-add' && t.dataset.scheduleDraft) {
      if (t.dataset.scheduleDraft === 'name') {
        activeModal.draft.name = t.value;
      } else {
        const digits = t.value.replace(/\D+/g, '');
        if (digits !== t.value) t.value = digits;
        activeModal.draft[t.dataset.scheduleDraft] = digits;
      }
      activeModal.error = '';
      return;
    }
    if (activeModal.type !== 'visit') return;
    const draftField = t.dataset.draftField;
    if (draftField === 'date') {
      activeModal.draft.date = t.value;
      activeModal.error = '';
      return;
    }
    if (draftField === 'mileage') {
      const digits = t.value.replace(/\D+/g, '');
      if (digits !== t.value) t.value = digits;
      activeModal.draft.mileage = digits;
      activeModal.error = '';
      return;
    }
    const found = findDraftItemFromTarget(t);
    if (!found) return;
    const car = activeCar();
    if (found.key === 'title') {
      if (found.item.categoryId && normalizeText(t.value) !== normalizeText(found.item.title)) {
        found.item.categoryId = null;
        refreshAutoHint(found.index);
      }
      found.item.title = t.value;
      activeModal.error = '';
      updateSuggestions(car, found.index, t.value);
    } else if (found.key === 'partsCost' || found.key === 'laborCost') {
      const digits = t.value.replace(/\D+/g, '');
      if (digits !== t.value) t.value = digits;
      found.item[found.key] = digits;
      activeModal.error = '';
      updateDraftTotalDom();
      refreshAutoHint(found.index);
    }
  }

  function handleModalChange(event) {
    const t = event.target;
    if (!activeModal || activeModal.type !== 'visit') return;
    if (!t.matches || !t.matches('.work-title-input')) return;
    const index = Number(t.dataset.index);
    const item = getVisitDraftItem(index);
    if (!item) return;
    const resolved = resolveCategoryId(activeCar(), t.value);
    if (resolved && resolved !== item.categoryId) {
      item.categoryId = resolved;
      if (item.partsCost === '' && item.laborCost === '') autoFillItemFromSuggestion(index);
      updateDraftTotalDom();
      refreshAutoHint(index);
      const partsInput = modalRoot.querySelector('[data-work-field="partsCost"][data-index="' + index + '"]');
      if (partsInput) partsInput.value = item.partsCost;
      const laborInput = modalRoot.querySelector('[data-work-field="laborCost"][data-index="' + index + '"]');
      if (laborInput) laborInput.value = item.laborCost;
    }
  }

  function handleModalFocusIn(event) {
    const t = event.target;
    if (!activeModal || activeModal.type !== 'visit') return;
    if (t.matches && t.matches('.work-title-input')) {
      const index = Number(t.dataset.index);
      updateSuggestions(activeCar(), index, t.value);
    }
  }

  function handleModalFocusOut(event) {
    const t = event.target;
    if (!activeModal || activeModal.type !== 'visit') return;
    if (t.matches && t.matches('.work-title-input')) {
      window.setTimeout(function () {
        if (!activeModal || activeModal.type !== 'visit') return;
        const active = document.activeElement;
        if (!active || !active.closest || !active.closest('.work-suggest-wrap')) closeAllSuggestions();
      }, 130);
    }
  }

  function handleModalKeydown(event) {
    if (event.key === 'Escape') {
      if (modalRoot.querySelector('.suggestions.is-open')) {
        event.preventDefault();
        closeAllSuggestions();
      } else if (activeModal) {
        event.preventDefault();
        closeModal();
      }
      return;
    }
    if (!activeModal || activeModal.type !== 'visit') return;
    const t = event.target;
    if (!t.matches || !t.matches('.work-title-input')) return;
    const index = Number(t.dataset.index);
    const box = modalRoot.querySelector('.suggestions[data-suggestions="' + index + '"]');
    if (!box) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!box.classList.contains('is-open')) updateSuggestions(activeCar(), index, t.value);
      const items = Array.from(box.querySelectorAll('.suggestion'));
      if (!items.length) return;
      event.preventDefault();
      let current = items.findIndex(function (el) { return el.classList.contains('is-active'); });
      if (current === -1) current = event.key === 'ArrowDown' ? -1 : 0;
      let next = event.key === 'ArrowDown' ? current + 1 : current - 1;
      if (next >= items.length) next = 0;
      if (next < 0) next = items.length - 1;
      items.forEach(function (el) { el.classList.remove('is-active'); });
      items[next].classList.add('is-active');
      items[next].scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      if (!box.classList.contains('is-open')) return;
      const chosen = box.querySelector('.suggestion.is-active') || box.querySelector('.suggestion');
      if (chosen) {
        event.preventDefault();
        chosen.click();
      }
    }
  }

  function handleModalSubmit(event) {
    event.preventDefault();
    if (!activeModal) return;
    const form = event.target.closest('[data-modal-form]');
    if (!form) return;
    const formName = form.dataset.modalForm;

    if (formName === 'sync-connect') {
      connectSyncFromModal();
      return;
    }

    if (formName === 'confirm') {
      const callback = activeModal.onConfirm;
      if (typeof callback === 'function') callback();
      return;
    }

    if (formName === 'mileage') {
      const m = activeModal;
      const car = state.cars.find(function (c) { return c.id === m.carId; }) || activeCar();
      const value = parseCost(m.value);
      const min = maxRecordedMileage(car);
      if (value === null) {
        m.error = 'Введите пробег целым числом.';
        renderModal({ focusSelector: '#mileageInput', select: true });
        return;
      }
      if (value < min) {
        m.error = 'Пробег не может быть меньше последней записи в истории (' + fmtKm(min) + ').';
        renderModal({ focusSelector: '#mileageInput', select: true });
        return;
      }
      if (value > 9999999) {
        m.error = 'Слишком большое значение. Проверьте пробег.';
        renderModal({ focusSelector: '#mileageInput', select: true });
        return;
      }
      car.currentMileage = value;
      saveState();
      closeModal();
      renderApp();
      showToast('Пробег обновлён: ' + fmtKm(value));
      return;
    }

    if (formName === 'forecast') {
      const m = activeModal;
      const raw = String(m.value).replace(',', '.').trim();
      const value = Number(raw);
      if (raw === '' || !Number.isFinite(value) || value < 0 || value > 100) {
        m.error = 'Введите процент от 0 до 100.';
        renderModal({ focusSelector: '#forecastInput', select: true });
        return;
      }
      state.forecastPercent = Math.round(value * 10) / 10;
      saveState();
      closeModal();
      renderApp();
      showToast('Прогноз цены: +' + fmtNum(state.forecastPercent) + '% к прошлой стоимости');
      return;
    }

    if (formName === 'schedule-add') {
      const m = activeModal;
      const car = state.cars.find(function (c) { return c.id === m.carId; }) || activeCar();
      const name = m.draft.name.trim();
      const km = parseCost(m.draft.intervalKm) || 0;
      const months = parseCost(m.draft.intervalMonths) || 0;
      if (!name) {
        m.error = 'Введите название работы или расходника.';
        renderModal({ focusSelector: '#ruleName' });
        return;
      }
      if (km === 0 && months === 0) {
        m.error = 'Укажите хотя бы один интервал: в километрах или месяцах.';
        renderModal({ focusSelector: '#ruleKm', select: true });
        return;
      }
      if (km > 1000000 || months > 240) {
        m.error = 'Слишком большой интервал. Проверьте значение.';
        renderModal();
        return;
      }
      const id = uid('custom');
      car.schedule.push({ id: id, name: name, shortName: name, intervalKm: km, intervalMonths: months, custom: true });
      saveState();
      closeModal();
      renderApp();
      showToast('Пункт регламента добавлен');
      return;
    }

    if (formName === 'visit') {
      submitVisitForm();
    }
  }

  /* ---------- Основные действия ---------- */

  function switchCar(carId) {
    if (!state.cars.some(function (car) { return car.id === carId; })) return;
    if (state.selectedCarId === carId) return;
    state.selectedCarId = carId;
    ui.expandedVisits.clear();
    ui.search = '';
    ui.historyFilter = 'all';
    saveState({ selectionOnly: true });
    renderApp({ keepScroll: false });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function setView(view) {
    ui.view = view === 'regulations' ? 'regulations' : 'smeta';
    renderApp({ keepScroll: false });
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (view !== 'smeta') {
      // keep focus on the page for keyboard users without forcing scroll
      const main = document.getElementById('mainContent');
      if (main) main.focus({ preventScroll: true });
    }
  }

  function openDeleteVisitConfirm(visitId) {
    const car = activeCar();
    const visit = findVisit(car, visitId);
    if (!visit) return;
    const worksCount = visit.items.length;
    openConfirmModal({
      kicker: 'Удаление записи',
      title: 'Удалить запись?',
      body: 'Вы уверены, что хотите удалить визит от ' + fmtKm(visit.mileage) + (visit.date ? ' (' + formatDateISO(visit.date) + ')' : '') + '? В нём ' + worksCount + ' ' + worksWord(worksCount) + '. План замен и расходы пересчитаются, отменить действие будет нельзя.',
      confirmLabel: 'Удалить запись',
      onConfirm: function () {
        car.visits = car.visits.filter(function (v) { return v.id !== visitId; });
        ui.expandedVisits.delete(visitId);
        saveState();
        closeModal();
        renderApp();
        showToast('Запись удалена');
      }
    });
  }

  function openDeleteScheduleConfirm(scheduleId) {
    const car = activeCar();
    const schedule = car.schedule.find(function (s) { return s.id === scheduleId; });
    if (!schedule) return;
    const usedByVisits = car.visits.some(function (visit) {
      return visit.items.some(function (item) { return item.categoryId === scheduleId; });
    });
    openConfirmModal({
      kicker: 'Регламент',
      title: 'Удалить пункт?',
      body: 'Удалить «' + schedule.name + '» из регламента? ' + (usedByVisits ? 'Записи в истории останутся, но перестанут учитываться в плане замен и прогнозе по этому пункту.' : 'Пункт исчезнет из плана замен и подсказок.'),
      confirmLabel: 'Удалить пункт',
      onConfirm: function () {
        car.schedule = car.schedule.filter(function (s) { return s.id !== scheduleId; });
        saveState();
        closeModal();
        renderApp();
        showToast('Пункт регламента удалён');
      }
    });
  }

  function updateScheduleInterval(input) {
    const car = activeCar();
    const schedule = car.schedule.find(function (s) { return s.id === input.dataset.scheduleId; });
    if (!schedule) return;
    const field = input.dataset.scheduleField;
    if (field !== 'intervalKm' && field !== 'intervalMonths') return;
    const raw = input.value.replace(/\D+/g, '');
    const value = raw === '' ? 0 : Number(raw);
    const max = field === 'intervalKm' ? 1000000 : 240;
    if (!Number.isFinite(value) || value < 0 || value > max) {
      showToast(field === 'intervalKm' ? 'Интервал по пробегу: от 0 до 1 000 000 км' : 'Интервал по времени: от 0 до 240 месяцев');
      input.value = String(schedule[field]);
      return;
    }
    const nextKm = field === 'intervalKm' ? value : schedule.intervalKm;
    const nextMonths = field === 'intervalMonths' ? value : schedule.intervalMonths;
    if (nextKm === 0 && nextMonths === 0) {
      showToast('Хотя бы один интервал должен быть больше нуля');
      input.value = String(schedule[field]);
      return;
    }
    input.value = String(value);
    if (schedule[field] === value) return;
    schedule[field] = value;
    saveState();
    refreshScheduleRuleDom(car, schedule);
    showToast('Регламент обновлён');
  }

  // Обновляем только расчётные части карточки регламента, не перерисовывая поле ввода:
  // так курсор и фокус остаются там, где печатает пользователь.
  function refreshScheduleRuleDom(car, schedule) {
    const index = car.schedule.indexOf(schedule);
    if (index === -1) return;
    const plan = getPlanItems(car);
    const info = plan.find(function (p) { return p.schedule.id === schedule.id; });
    const holder = document.createElement('div');
    holder.innerHTML = renderRuleCard(car, schedule, index, info);
    const fresh = holder.firstElementChild;
    const cards = Array.from(viewRoot.querySelectorAll('.rule-card'));
    const old = cards.find(function (el) { return el.dataset.ruleId === schedule.id; });
    if (!old || !fresh) return;
    old.className = fresh.className;
    const oldNext = old.querySelector('.rule-next-slot');
    const freshNext = fresh.querySelector('.rule-next-slot');
    if (oldNext && freshNext) oldNext.innerHTML = freshNext.innerHTML;
    const oldNote = old.querySelector('.rule-interval-note');
    const freshNote = fresh.querySelector('.rule-interval-note');
    if (oldNote && freshNote) oldNote.textContent = freshNote.textContent;
    const oldPrice = old.querySelector('.rule-col--price');
    const freshPrice = fresh.querySelector('.rule-col--price');
    if (oldPrice && freshPrice) oldPrice.innerHTML = freshPrice.innerHTML;
    const metrics = getMetrics(car, plan);
    const overdueValue = viewRoot.querySelector('[data-meta-overdue]');
    if (overdueValue) overdueValue.textContent = String(metrics.overdueCount);
    const metaDot = viewRoot.querySelector('.rules-meta .status-dot');
    if (metaDot) metaDot.className = 'status-dot ' + (metrics.overdueCount ? 'overdue' : 'ok');
  }

  // Restore only complete application backups; never overwrite on a parse error.
  async function importBackup(file) {
    try {
      if (!file || file.size > 20 * 1024 * 1024) throw new Error('Файл отсутствует или слишком большой');
      const raw = JSON.parse(await file.text());
      if (!raw || !Array.isArray(raw.cars) || !raw.cars.length) throw new Error('Нет автомобилей');
      const ids = new Set();
      raw.cars.forEach(function (car) {
        if (!car || typeof car.id !== 'string' || !car.id || ids.has(car.id) ||
            !Array.isArray(car.visits) || !Array.isArray(car.schedule)) throw new Error('Некорректная структура гаража');
        ids.add(car.id);
        car.visits.forEach(function (v) {
          if (!v || !Array.isArray(v.items) || v.items.some(function (it) { return !it || typeof it !== 'object'; })) throw new Error('Некорректная история');
        });
        if (car.schedule.some(function (r) { return !r || typeof r !== 'object'; })) throw new Error('Некорректный регламент');
      });
      const restored = normalizeState(raw);
      if (!restored) throw new Error('Не удалось прочитать копию');
      if (!window.confirm('Восстановить копию? Текущий гараж будет заменён. При включённой синхронизации изменения могут передаться на другие устройства. Сначала скачайте текущую копию.')) return;
      const previous = state;
      state = restored;
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
      catch (error) { state = previous; throw error; }
      saveState();
      renderApp();
      showToast('Резервная копия восстановлена');
    } catch (error) {
      window.alert('Не удалось восстановить копию: ' + error.message);
    }
  }

  function exportData() {
    try {
      const payload = JSON.stringify(state, null, 2);
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'avtosmeta-backup-' + todayISO() + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      showToast('Резервная копия данных скачана');
    } catch (error) {
      console.warn('Не удалось экспортировать данные:', error);
      showToast('Не удалось скачать копию данных');
    }
  }

  /* ==========================================================================
     Автоматическая синхронизация через приватный репозиторий GitHub
     ========================================================================== */

  function syncError(code, message) {
    const error = new Error(message);
    error.syncCode = code;
    return error;
  }

  function cloneJson(value) {
    if (value === null || value === undefined) return value;
    return JSON.parse(JSON.stringify(value));
  }

  function jsonEqual(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function sleep(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function utf8ToBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return window.btoa(binary);
  }

  function base64ToUtf8(value) {
    const clean = String(value || '').replace(/\s+/g, '');
    const binary = window.atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /* ----- Снимок данных для облака и слияние изменений ----- */

  function syncDataFromState(source) {
    const src = source || state;
    return {
      version: src.version || 1,
      forecastPercent: src.forecastPercent,
      cars: cloneJson(src.cars)
    };
  }

  let cachedSeedSyncData = null;
  function getSeedSyncData() {
    if (!cachedSeedSyncData) {
      const seedState = normalizeState(window.createAvtoSeed());
      cachedSeedSyncData = syncDataFromState(seedState);
    }
    return cloneJson(cachedSeedSyncData);
  }

  function applySyncDataToLocal(data) {
    const nextState = normalizeState({
      version: data.version || 1,
      selectedCarId: state.selectedCarId,
      forecastPercent: data.forecastPercent,
      cars: cloneJson(data.cars)
    });
    if (!nextState) throw syncError('bad_remote', 'Не удалось прочитать данные синхронизации.');
    state = nextState;
  }

  function pick3(baseValue, localValue, remoteValue, preferLocal) {
    if (jsonEqual(localValue, remoteValue)) return cloneJson(localValue);
    const localChanged = !jsonEqual(localValue, baseValue);
    const remoteChanged = !jsonEqual(remoteValue, baseValue);
    if (localChanged && !remoteChanged) return cloneJson(localValue);
    if (remoteChanged && !localChanged) return cloneJson(remoteValue);
    return cloneJson(preferLocal ? localValue : remoteValue);
  }

  function mergeKeyedArray(baseArr, localArr, remoteArr, preferLocal, mergeFn) {
    const bMap = new Map();
    const lMap = new Map();
    const rMap = new Map();
    (baseArr || []).forEach(function (x) { if (x && x.id) bMap.set(x.id, x); });
    (localArr || []).forEach(function (x) { if (x && x.id) lMap.set(x.id, x); });
    (remoteArr || []).forEach(function (x) { if (x && x.id) rMap.set(x.id, x); });
    const ids = [];
    (localArr || []).forEach(function (x) { if (x && x.id && ids.indexOf(x.id) === -1) ids.push(x.id); });
    (remoteArr || []).forEach(function (x) { if (x && x.id && ids.indexOf(x.id) === -1) ids.push(x.id); });
    (baseArr || []).forEach(function (x) { if (x && x.id && ids.indexOf(x.id) === -1) ids.push(x.id); });

    const result = [];
    ids.forEach(function (id) {
      const b = bMap.get(id) || null;
      const l = lMap.get(id) || null;
      const r = rMap.get(id) || null;
      if (l && r) {
        if (b) {
          const lc = !jsonEqual(l, b);
          const rc = !jsonEqual(r, b);
          if (lc && rc && typeof mergeFn === 'function') result.push(mergeFn(b, l, r, preferLocal));
          else if (lc && !rc) result.push(cloneJson(l));
          else if (rc && !lc) result.push(cloneJson(r));
          else if (lc && rc) result.push(cloneJson(preferLocal ? l : r));
          else result.push(cloneJson(l));
        } else {
          result.push(cloneJson(preferLocal ? l : r));
        }
      } else if (l && !r) {
        if (!b) result.push(cloneJson(l));
        else if (!jsonEqual(l, b) && preferLocal) result.push(cloneJson(l));
      } else if (!l && r) {
        if (!b) result.push(cloneJson(r));
        else if (!jsonEqual(r, b) && !preferLocal) result.push(cloneJson(r));
      }
    });
    return result;
  }

  function mergeWorkItem(b, l, r, preferLocal) {
    return {
      id: l.id,
      categoryId: pick3(b.categoryId, l.categoryId, r.categoryId, preferLocal),
      title: pick3(b.title, l.title, r.title, preferLocal),
      partsCost: pick3(b.partsCost, l.partsCost, r.partsCost, preferLocal),
      laborCost: pick3(b.laborCost, l.laborCost, r.laborCost, preferLocal)
    };
  }

  function mergeVisit(b, l, r, preferLocal) {
    return {
      id: l.id,
      mileage: pick3(b.mileage, l.mileage, r.mileage, preferLocal),
      date: pick3(b.date, l.date, r.date, preferLocal),
      dateEstimated: pick3(b.dateEstimated, l.dateEstimated, r.dateEstimated, preferLocal),
      sourceText: pick3(b.sourceText, l.sourceText, r.sourceText, preferLocal),
      importNote: pick3(b.importNote, l.importNote, r.importNote, preferLocal),
      items: mergeKeyedArray(b.items || [], l.items || [], r.items || [], preferLocal, mergeWorkItem)
    };
  }

  function mergeScheduleItem(b, l, r, preferLocal) {
    return {
      id: l.id,
      name: pick3(b.name, l.name, r.name, preferLocal),
      shortName: pick3(b.shortName, l.shortName, r.shortName, preferLocal),
      intervalKm: pick3(b.intervalKm, l.intervalKm, r.intervalKm, preferLocal),
      intervalMonths: pick3(b.intervalMonths, l.intervalMonths, r.intervalMonths, preferLocal),
      custom: pick3(b.custom, l.custom, r.custom, preferLocal)
    };
  }

  function mergeCar(b, l, r, preferLocal) {
    return {
      id: l.id,
      make: pick3(b.make, l.make, r.make, preferLocal),
      model: pick3(b.model, l.model, r.model, preferLocal),
      year: pick3(b.year, l.year, r.year, preferLocal),
      currentMileage: pick3(b.currentMileage, l.currentMileage, r.currentMileage, preferLocal),
      schedule: mergeKeyedArray(b.schedule || [], l.schedule || [], r.schedule || [], preferLocal, mergeScheduleItem),
      visits: mergeKeyedArray(b.visits || [], l.visits || [], r.visits || [], preferLocal, mergeVisit)
    };
  }

  function mergeSyncData(base, local, remote, preferLocal) {
    return {
      version: remote.version || local.version || 1,
      forecastPercent: pick3(base.forecastPercent, local.forecastPercent, remote.forecastPercent, preferLocal),
      cars: mergeKeyedArray(base.cars || [], local.cars || [], remote.cars || [], preferLocal, mergeCar)
    };
  }

  /* ----- GitHub Contents API ----- */

  async function githubRequest(path, options) {
    const opts = options || {};
    const token = opts.token || syncSettings.token;
    const headers = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      Authorization: 'Bearer ' + token
    };
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    let response;
    try {
      response = await window.fetch('https://api.github.com' + path, {
        method: opts.method || 'GET',
        headers: headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        cache: 'no-store'
      });
    } catch (error) {
      throw syncError('offline', 'Нет связи с GitHub. Синхронизация возобновится автоматически.');
    }
    if (opts.allow404 && response.status === 404) return { status: 404, data: null };
    if (response.status === 409 || response.status === 422) {
      throw syncError('conflict', 'Файл синхронизации изменился во время запроса. Повторяем…');
    }
    let data = null;
    try { data = await response.json(); } catch (error) { /* not JSON */ }
    if (!response.ok) {
      if (response.status === 401) {
        throw syncError('http_401', 'GitHub не принял токен. Проверьте, что он не истёк и скопирован целиком.');
      }
      if (response.status === 403 || response.status === 429) {
        throw syncError('http_' + response.status, 'У токена нет нужного доступа или превышен лимит запросов GitHub. Попробуйте позже.');
      }
      if (response.status === 404) {
        throw syncError('http_404', 'Репозиторий или файл синхронизации недоступен. Убедитесь, что токен выдан для ' + SYNC_CONFIG.owner + '/' + SYNC_CONFIG.repo + '.');
      }
      throw syncError('http_' + response.status, 'GitHub ответил ошибкой ' + response.status + '. Попробуем ещё раз позже.');
    }
    return { status: response.status, data: data };
  }

  function syncRepoPath(suffix) {
    return '/repos/' + SYNC_CONFIG.owner + '/' + SYNC_CONFIG.repo + (suffix || '');
  }

  async function fetchRemoteSync(token) {
    const path = syncRepoPath('/contents/' + encodeURIComponent(SYNC_CONFIG.path) + '?ref=' + encodeURIComponent(SYNC_CONFIG.branch) + '&t=' + Date.now());
    const response = await githubRequest(path, { token: token, allow404: true });
    if (response.status === 404) return { exists: false, sha: null, doc: null };
    const file = response.data;
    if (!file || file.type !== 'file' || typeof file.content !== 'string') {
      throw syncError('bad_remote', 'Файл синхронизации имеет неожиданный формат.');
    }
    let doc;
    try {
      doc = JSON.parse(base64ToUtf8(file.content));
    } catch (error) {
      throw syncError('bad_remote', 'Не удалось прочитать файл синхронизации. Возможно, он повреждён.');
    }
    if (!doc || doc.schema !== 1 || !doc.data || !Array.isArray(doc.data.cars)) {
      throw syncError('bad_remote', 'Файл синхронизации создан другой версией приложения или повреждён.');
    }
    return { exists: true, sha: file.sha, doc: doc };
  }

  async function putRemoteSync(token, data, sha) {
    const doc = {
      schema: 1,
      app: 'avtosmeta',
      updatedAt: new Date().toISOString(),
      deviceId: syncSettings.deviceId,
      data: cloneJson(data)
    };
    const body = {
      message: 'sync: обновление данных',
      content: utf8ToBase64(JSON.stringify(doc)),
      branch: SYNC_CONFIG.branch
    };
    if (sha) body.sha = sha;
    const response = await githubRequest(syncRepoPath('/contents/' + encodeURIComponent(SYNC_CONFIG.path)), {
      method: 'PUT',
      token: token,
      body: body
    });
    if (!response.data || !response.data.content || !response.data.content.sha) {
      throw syncError('bad_response', 'GitHub не подтвердил сохранение данных. Попробуем ещё раз позже.');
    }
    return { sha: response.data.content.sha, doc: doc };
  }

  /* ----- Подключение и отключение ----- */

  async function connectSync(token) {
    syncUi.syncing = true;
    syncUi.lastError = null;
    syncUi.offline = false;
    renderSyncStatus();
    try {
      let user;
      try {
        user = await githubRequest('/user', { token: token });
      } catch (error) {
        if (error.syncCode === 'http_401') throw syncError('bad_token', 'GitHub не принял токен. Проверьте, что он скопирован целиком и не истёк.');
        throw error;
      }
      const login = user.data && user.data.login ? String(user.data.login) : '';
      if (login.toLowerCase() !== SYNC_CONFIG.owner.toLowerCase()) {
        throw syncError('wrong_user', 'Токен выдан для другого аккаунта GitHub. Нужен аккаунт ' + SYNC_CONFIG.owner + '.');
      }
      const repoInfo = await githubRequest(syncRepoPath(''), { token: token });
      if (repoInfo.data && repoInfo.data.permissions && repoInfo.data.permissions.push === false) {
        throw syncError('no_write', 'У токена нет права записи. В настройках токена включите Contents: Read and write.');
      }

      let succeeded = false;
      for (let attempt = 0; attempt < 4 && !succeeded; attempt++) {
        try {
          const remote = await fetchRemoteSync(token);
          const localData = syncDataFromState(state);
          let merged = localData;
          let remoteSha = null;
          let needsPush = false;
          if (remote.exists) {
            merged = mergeSyncData(getSeedSyncData(), localData, remote.doc.data, true);
            remoteSha = remote.sha;
            needsPush = !jsonEqual(merged, remote.doc.data);
          } else {
            needsPush = true;
          }
          if (!jsonEqual(merged, localData)) {
            applySyncDataToLocal(merged);
            saveState({ fromSync: true });
            renderApp();
          }
          if (needsPush) {
            const pushed = await putRemoteSync(token, merged, remoteSha);
            remoteSha = pushed.sha;
          }
          syncSettings.token = token;
          syncSettings.login = login;
          syncSettings.remoteSha = remoteSha;
          syncSettings.base = cloneJson(merged);
          syncSettings.lastSyncAt = new Date().toISOString();
          syncSettings.lastLocalChangeAt = null;
          saveSyncSettings();
          syncUi.offline = false;
          syncUi.lastError = null;
          succeeded = true;
        } catch (error) {
          if (error && error.syncCode === 'conflict' && attempt < 3) {
            await sleep(350);
            continue;
          }
          throw error;
        }
      }
      if (!succeeded) throw syncError('conflict', 'Не удалось согласовать данные при подключении. Попробуйте ещё раз.');
      return { ok: true, login: login };
    } finally {
      syncUi.syncing = false;
      renderSyncStatus();
    }
  }

  function disconnectSync() {
    if (syncPushTimer) { window.clearTimeout(syncPushTimer); syncPushTimer = null; }
    syncSettings.token = null;
    syncSettings.login = null;
    syncSettings.remoteSha = null;
    syncSettings.base = null;
    syncSettings.lastSyncAt = null;
    syncSettings.lastLocalChangeAt = null;
    saveSyncSettings();
    syncUi.syncing = false;
    syncUi.pending = false;
    syncUi.lastError = null;
    syncUi.offline = false;
    renderSyncStatus();
  }

  /* ----- Автоматическая отправка и получение ----- */

  function scheduleSyncPush(delay) {
    if (!syncSettings.token) return;
    if (syncUi.syncing) { syncUi.pending = true; return; }
    if (syncPushTimer) window.clearTimeout(syncPushTimer);
    syncPushTimer = window.setTimeout(function () {
      syncPushTimer = null;
      if (!syncSettings.token) return;
      if (activeModal && activeModal.type !== 'sync') { syncUi.pending = true; return; }
      syncNow({ silent: true });
    }, typeof delay === 'number' ? delay : 700);
  }

  function pollSync() {
    if (!syncSettings.token || syncUi.syncing) return;
    if (activeModal && activeModal.type !== 'sync') return;
    syncNow({ silent: true });
  }

  function syncNow(options) {
    const opts = options || {};
    if (!syncSettings.token) return Promise.resolve({ ok: false, error: 'Синхронизация не подключена.' });
    if (syncInFlight) {
      syncUi.pending = true;
      return syncInFlight;
    }
    if (navigator.onLine === false) {
      syncUi.offline = true;
      renderSyncStatus();
      return Promise.resolve({ ok: false, offline: true, error: 'Нет сети' });
    }

    syncInFlight = (async function () {
      syncUi.syncing = true;
      syncUi.lastError = null;
      syncUi.offline = false;
      renderSyncStatus();
      let ok = false;
      try {
        const token = syncSettings.token;
        for (let attempt = 0; attempt < 6; attempt++) {
          const localSnapshot = syncDataFromState(state);
          const remote = await fetchRemoteSync(token);

          if (!remote.exists) {
            const created = await putRemoteSync(token, localSnapshot, null);
            syncSettings.base = cloneJson(localSnapshot);
            syncSettings.remoteSha = created.sha;
            syncSettings.lastSyncAt = new Date().toISOString();
            saveSyncSettings();
            ok = true;
            break;
          }

          const remoteData = remote.doc.data;
          const baseData = syncSettings.base || getSeedSyncData();
          const remoteChanged = !syncSettings.base || remote.sha !== syncSettings.remoteSha;

          if (!remoteChanged) {
            if (jsonEqual(localSnapshot, baseData)) {
              syncSettings.base = cloneJson(remoteData);
              syncSettings.remoteSha = remote.sha;
              syncSettings.lastSyncAt = new Date().toISOString();
              saveSyncSettings();
              ok = true;
              break;
            }
            const pushed = await putRemoteSync(token, localSnapshot, remote.sha);
            syncSettings.base = cloneJson(localSnapshot);
            syncSettings.remoteSha = pushed.sha;
            syncSettings.lastSyncAt = new Date().toISOString();
            saveSyncSettings();
            ok = true;
            break;
          }

          const localStamp = syncSettings.lastLocalChangeAt || '';
          const remoteStamp = remote.doc.updatedAt || '';
          const preferLocal = Boolean(localStamp && (!remoteStamp || localStamp > remoteStamp));
          const merged = mergeSyncData(baseData, localSnapshot, remoteData, preferLocal);

          if (!jsonEqual(syncDataFromState(state), localSnapshot)) {
            await sleep(150);
            continue;
          }

          const localNeedsUpdate = !jsonEqual(merged, localSnapshot);
          const remoteNeedsUpdate = !jsonEqual(merged, remoteData);

          if (localNeedsUpdate) {
            applySyncDataToLocal(merged);
            saveState({ fromSync: true });
            renderApp();
          }

          if (remoteNeedsUpdate) {
            try {
              const pushed = await putRemoteSync(token, merged, remote.sha);
              syncSettings.base = cloneJson(merged);
              syncSettings.remoteSha = pushed.sha;
            } catch (error) {
              if (error && error.syncCode === 'conflict') {
                // Сохраняем уже влитые изменения как новую базу и повторяем слияние.
                if (localNeedsUpdate) {
                  syncSettings.base = cloneJson(merged);
                  syncSettings.remoteSha = null;
                } else {
                  syncSettings.base = cloneJson(remoteData);
                  syncSettings.remoteSha = remote.sha;
                }
                saveSyncSettings();
                await sleep(280);
                continue;
              }
              throw error;
            }
          } else {
            syncSettings.base = cloneJson(remoteData);
            syncSettings.remoteSha = remote.sha;
          }
          syncSettings.lastSyncAt = new Date().toISOString();
          saveSyncSettings();
          ok = true;
          break;
        }
        if (!ok) throw syncError('conflict', 'Не удалось согласовать изменения. Попробуем ещё раз автоматически.');
        syncUi.lastError = null;
        syncUi.offline = false;
      } catch (error) {
        ok = false;
        if (error && error.syncCode === 'offline') {
          syncUi.offline = true;
          syncUi.lastError = null;
        } else {
          syncUi.offline = false;
          syncUi.lastError = error && error.message ? error.message : 'Не удалось синхронизировать данные.';
        }
      } finally {
        syncUi.syncing = false;
        syncInFlight = null;
        renderSyncStatus();
        if (syncSettings.token) {
          const localNow = syncDataFromState(state);
          const baseNow = syncSettings.base;
          if (!baseNow || !jsonEqual(localNow, baseNow) || syncUi.pending) {
            syncUi.pending = false;
            scheduleSyncPush(700);
          }
        }
      }
      if (ok) {
        if (opts.manual && !opts.silent) showToast('Синхронизация завершена');
        return { ok: true };
      }
      const message = syncUi.lastError || (syncUi.offline ? 'Нет сети' : 'Ошибка синхронизации');
      if (opts.manual && !opts.silent) showToast(message === 'Нет сети' ? 'Нет сети — синхронизируем позже' : 'Не удалось синхронизировать: ' + message);
      return { ok: false, error: message, offline: syncUi.offline };
    })();
    return syncInFlight;
  }

  /* ----- Статус в интерфейсе ----- */

  function syncTimeLabel(iso) {
    if (!iso) return 'ещё не выполнялась';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    const diff = Math.max(0, Date.now() - d.getTime());
    if (diff < 60000) return 'только что';
    if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return minutes + ' ' + plural(minutes, 'минуту', 'минуты', 'минут') + ' назад';
    }
    const now = new Date();
    const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    if (d.toDateString() === now.toDateString()) return 'сегодня, ' + time;
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) + ', ' + time;
  }

  function getSyncDescriptor() {
    if (syncUi.syncing) {
      return { key: 'syncing', tone: 'blue', dot: 'blue', icon: ICONS.sync, title: 'Синхронизация…', sub: 'Сверяем изменения' };
    }
    if (!syncSettings.token) {
      return { key: 'disabled', tone: 'muted', dot: '', icon: ICONS.cloud, title: 'Синхронизация выключена', sub: 'Настроить' };
    }
    if (syncUi.lastError) {
      return { key: 'error', tone: 'error', dot: 'red', icon: ICONS.cloudOff, title: 'Ошибка синхронизации', sub: 'Нажмите, чтобы проверить' };
    }
    if (syncUi.offline || navigator.onLine === false) {
      return { key: 'offline', tone: 'offline', dot: 'amber', icon: ICONS.cloudOff, title: 'Нет сети', sub: 'Синхронизируем автоматически' };
    }
    return { key: 'synced', tone: 'synced', dot: 'green', icon: ICONS.cloudCheck, title: 'Синхронизировано', sub: syncTimeLabel(syncSettings.lastSyncAt) };
  }

  function renderSyncStatus() {
    const d = getSyncDescriptor();
    const side = document.getElementById('syncSideButton');
    if (side) {
      side.dataset.tone = d.tone;
      side.dataset.syncState = d.key;
      const icon = side.querySelector('.sync-icon');
      if (icon) icon.innerHTML = d.icon;
      const title = side.querySelector('.sync-title');
      const sub = side.querySelector('.sync-sub');
      if (title) title.textContent = d.title;
      if (sub) sub.textContent = d.sub;
      const dot = side.querySelector('.sync-dot');
      if (dot) dot.className = 'sync-dot' + (d.dot ? ' ' + d.dot : '');
      side.setAttribute('aria-label', d.title + '. ' + d.sub + '. Открыть синхронизацию');
    }
    const mobile = document.getElementById('mobileSyncButton');
    if (mobile) {
      mobile.dataset.tone = d.tone;
      mobile.dataset.syncState = d.key;
      const icon = mobile.querySelector('.mobile-sync-icon');
      if (icon) icon.innerHTML = d.icon;
      const dot = mobile.querySelector('.sync-dot');
      if (dot) dot.className = 'sync-dot' + (d.dot ? ' ' + d.dot : '');
      const label = d.title + '. ' + d.sub;
      mobile.setAttribute('aria-label', label);
      mobile.title = label;
    }
  }

  /* ----- Окно синхронизации ----- */

  function openSyncModal() {
    openModal({ type: 'sync', tokenDraft: '', error: '', busy: false });
  }

  function deviceIdShort(id) {
    const raw = String(id || '').replace(/^device_/, '');
    return '…' + raw.slice(-4).toUpperCase();
  }

  function renderSyncModal() {
    const m = activeModal;
    if (!syncSettings.token) {
      const content = '<form data-modal-form="sync-connect" novalidate>' +
        '<div class="modal-body">' +
          errorBlock(m.error) +
          '<div class="sync-intro">' +
            '<span class="sync-intro-icon">' + ICONS.cloud + '</span>' +
            '<div><strong>Один журнал на всех устройствах</strong><p>После подключения изменения автоматически отправляются в ваш приватный репозиторий на GitHub и подтягиваются на других устройствах.</p></div>' +
          '</div>' +
          '<ol class="sync-steps">' +
            '<li><span class="sync-step-num">1</span><div><b>Создайте токен на GitHub.</b> Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token. Название — <code>avtosmeta-sync</code>.</div></li>' +
            '<li><span class="sync-step-num">2</span><div><b>Repository access:</b> «Only select repositories» → <code>' + esc(SYNC_CONFIG.owner + '/' + SYNC_CONFIG.repo) + '</code>.</div></li>' +
            '<li><span class="sync-step-num">3</span><div><b>Repository permissions:</b> <code>Contents</code> → <b>Read and write</b>. Остальные права не нужны.</div></li>' +
            '<li><span class="sync-step-num">4</span><div><b>Скопируйте токен</b> и вставьте сюда. Он останется только в этом браузере и не попадёт в код сайта.</div></li>' +
          '</ol>' +
          '<div class="sync-resource-row">' +
            '<a class="btn btn-secondary btn-sm" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">' + ICONS.key + ' Создать токен ' + ICONS.external + '</a>' +
            '<a class="link-btn" href="https://github.com/' + esc(SYNC_CONFIG.owner + '/' + SYNC_CONFIG.repo) + '" target="_blank" rel="noopener">Репозиторий синхронизации ' + ICONS.external + '</a>' +
          '</div>' +
          '<div class="field sync-token-field">' +
            '<label class="field-label" for="syncTokenInput">Токен доступа GitHub</label>' +
            '<input class="input sync-token-input" id="syncTokenInput" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="github_pat_…" value="' + esc(m.tokenDraft || '') + '"' + (m.busy ? ' disabled' : '') + '>' +
            '<span class="field-hint">Токен с доступом только к приватному репозиторию синхронизации. Он хранится только в этом браузере.</span>' +
          '</div>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button class="btn btn-secondary" type="button" data-modal-action="cancel">Закрыть</button>' +
          '<button class="btn btn-primary" type="submit"' + (m.busy ? ' disabled' : '') + '>' + (m.busy ? 'Подключаем…' : ICONS.check + ' Подключить синхронизацию') + '</button>' +
        '</div>' +
      '</form>';
      return modalFrame({
        size: 'md',
        kicker: 'Синхронизация',
        title: 'Подключить синхронизацию',
        subtitle: 'Автоматическая синхронизация через приватный репозиторий GitHub.',
        content: content
      });
    }

    const d = getSyncDescriptor();
    const isError = Boolean(syncUi.lastError);
    const isOffline = d.key === 'offline';
    const isSyncing = d.key === 'syncing';
    const statusClass = 'sync-status-card' + (isError ? ' is-error' : isOffline ? ' is-offline' : isSyncing ? ' is-idle' : '');
    const title = isError ? 'Нужно проверить синхронизацию' : isOffline ? 'Нет связи с GitHub' : isSyncing ? 'Идёт синхронизация…' : 'Синхронизация включена';
    const text = isError
      ? syncUi.lastError
      : isOffline
        ? 'Изменения сохранены на этом устройстве. Они отправятся автоматически, когда появится интернет.'
        : isSyncing
          ? 'Сверяем данные с облаком…'
          : 'Изменения сохраняются автоматически. Открывайте приложение на другом устройстве — данные подтянутся.';
    const statusIcon = (isError || isOffline) ? ICONS.cloudOff : isSyncing ? ICONS.sync : ICONS.cloudCheck;
    const content = '<div class="modal-body">' +
        '<div class="' + statusClass + '">' +
          '<div class="sync-status-icon">' + statusIcon + '</div>' +
          '<div><span class="sync-status-title">' + esc(title) + '</span><p class="sync-status-text">' + esc(text) + '</p></div>' +
        '</div>' +
        '<div class="sync-info-grid">' +
          '<div class="sync-info-item"><span>Аккаунт</span><b>' + esc(syncSettings.login || 'GitHub') + '</b></div>' +
          '<div class="sync-info-item"><span>Хранилище</span><b>' + esc(SYNC_CONFIG.owner + '/' + SYNC_CONFIG.repo) + '</b></div>' +
          '<div class="sync-info-item"><span>Последняя синхронизация</span><b>' + esc(syncTimeLabel(syncSettings.lastSyncAt)) + '</b></div>' +
          '<div class="sync-info-item"><span>Это устройство</span><b>' + esc(deviceIdShort(syncSettings.deviceId)) + '</b></div>' +
        '</div>' +
        '<p class="sync-note"><b>Чтобы подключить второе устройство,</b> откройте там приложение, нажмите иконку синхронизации и вставьте тот же токен. После этого всё будет происходить автоматически.</p>' +
        '<p class="sync-note">Токен хранится только в этом браузере. Если отключить синхронизацию, данные останутся на устройстве.</p>' +
      '</div>' +
      '<div class="modal-foot">' +
        '<button class="btn btn-danger-quiet" type="button" data-modal-action="sync-disconnect"' + (m.busy ? ' disabled' : '') + '>Отключить</button>' +
        '<button class="btn btn-secondary" type="button" data-modal-action="sync-now"' + (m.busy ? ' disabled' : '') + '>' + (m.busy ? 'Синхронизируем…' : ICONS.sync + ' Синхронизировать сейчас') + '</button>' +
        '<button class="btn btn-primary" type="button" data-modal-action="cancel">Готово</button>' +
      '</div>';
    return modalFrame({
      size: 'md',
      kicker: 'Синхронизация',
      title: 'Синхронизация с GitHub',
      subtitle: 'Приватный репозиторий · только по вашему токену',
      content: content
    });
  }

  function connectSyncFromModal() {
    if (!activeModal || activeModal.type !== 'sync' || activeModal.busy) return;
    const token = String(activeModal.tokenDraft || '').trim();
    if (!token) {
      activeModal.error = 'Вставьте токен GitHub.';
      renderModal({ focusSelector: '#syncTokenInput' });
      return;
    }
    activeModal.tokenDraft = token;
    activeModal.error = '';
    activeModal.busy = true;
    renderModal({ noAutofocus: true });
    connectSync(token).then(function () {
      if (!activeModal || activeModal.type !== 'sync') return;
      activeModal.busy = false;
      activeModal.tokenDraft = '';
      activeModal.error = '';
      renderSyncStatus();
      renderApp();
      renderModal({ noAutofocus: true });
      showToast('Синхронизация включена');
    }).catch(function (error) {
      if (!activeModal || activeModal.type !== 'sync') return;
      activeModal.busy = false;
      activeModal.error = error && error.message ? error.message : 'Не удалось подключить синхронизацию.';
      renderSyncStatus();
      renderModal({ focusSelector: '#syncTokenInput' });
    });
  }

  function manualSyncFromModal() {
    if (!activeModal || activeModal.type !== 'sync' || activeModal.busy) return;
    activeModal.busy = true;
    activeModal.error = '';
    renderModal({ noAutofocus: true });
    syncNow({ silent: true }).then(function (result) {
      if (!activeModal || activeModal.type !== 'sync') return;
      activeModal.busy = false;
      activeModal.error = result && result.ok ? '' : ((result && result.error) || 'Не удалось синхронизировать данные.');
      renderSyncStatus();
      renderModal({ noAutofocus: true });
      if (result && result.ok) showToast('Синхронизация завершена');
      else showToast(result && result.offline ? 'Нет сети — синхронизируем позже' : 'Не удалось синхронизировать: ' + activeModal.error);
    });
  }

  function disconnectSyncFromModal() {
    if (!activeModal || activeModal.type !== 'sync' || activeModal.busy) return;
    disconnectSync();
    activeModal.tokenDraft = '';
    activeModal.error = '';
    renderModal({ noAutofocus: true });
    showToast('Синхронизация отключена на этом устройстве');
  }

  function initSync() {
    window.addEventListener('online', function () {
      syncUi.offline = false;
      renderSyncStatus();
      if (syncSettings.token) syncNow({ silent: true });
    });
    window.addEventListener('offline', function () {
      syncUi.offline = true;
      renderSyncStatus();
    });
    window.addEventListener('focus', function () {
      if (!document.hidden) pollSync();
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) pollSync();
    });
    if (syncPollTimer) window.clearInterval(syncPollTimer);
    syncPollTimer = window.setInterval(function () {
      if (!document.hidden) pollSync();
    }, SYNC_POLL_MS);
    if (syncSettings.token) {
      syncNow({ silent: true, startup: true });
    }
  }

  /* ---------- События страницы ---------- */

  document.addEventListener('click', function (event) {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'set-view') {
      setView(target.dataset.view);
      return;
    }
    if (action === 'switch-car') {
      switchCar(target.dataset.carId);
      return;
    }
    if (action === 'open-add') {
      openVisitModal({ categoryId: target.dataset.scheduleId || null });
      return;
    }
    if (action === 'toggle-visit') {
      const visitId = target.dataset.visitId;
      if (ui.expandedVisits.has(visitId)) ui.expandedVisits.delete(visitId);
      else ui.expandedVisits.add(visitId);
      renderApp();
      return;
    }
    if (action === 'edit-visit') {
      const visitId = target.dataset.visitId;
      // Если кнопка внутри раскрытых деталей — открываем форму редактирования.
      openVisitModal({ visitId: visitId });
      return;
    }
    if (action === 'delete-visit') {
      openDeleteVisitConfirm(target.dataset.visitId);
      return;
    }
    if (action === 'update-mileage') {
      openMileageModal();
      return;
    }
    if (action === 'open-forecast') {
      openForecastModal();
      return;
    }
    if (action === 'add-schedule') {
      openScheduleAddModal();
      return;
    }
    if (action === 'add-for-schedule') {
      openVisitModal({ categoryId: target.dataset.scheduleId || null });
      return;
    }
    if (action === 'delete-schedule') {
      openDeleteScheduleConfirm(target.dataset.scheduleId);
      return;
    }
    if (action === 'open-car-menu') {
      openCarMenuModal();
      return;
    }
    if (action === 'open-sync') {
      openSyncModal();
      return;
    }
    if (action === 'import-backup') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.onchange = function () { if (input.files[0]) importBackup(input.files[0]); };
      input.click();
      return;
    }
    if (action === 'plan-filter') {
      ui.planFilter = target.dataset.filter || 'all';
      renderApp();
      return;
    }
    if (action === 'export-data') {
      exportData();
      return;
    }
    if (action === 'reset-history-filters') {
      ui.search = '';
      ui.historyFilter = 'all';
      renderApp();
      return;
    }
  });

  document.addEventListener('input', function (event) {
    if (event.target && event.target.id === 'historySearch') {
      ui.search = event.target.value;
      renderApp();
    }
  });

  document.addEventListener('change', function (event) {
    const t = event.target;
    if (!t) return;
    if (t.id === 'historyFilter') {
      ui.historyFilter = t.value;
      renderApp();
      return;
    }
    if (t.matches && t.matches('.interval-input')) {
      updateScheduleInterval(t);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (!activeModal) return;
    if (event.key === 'Tab') {
      const focusables = Array.from(modalRoot.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null || el.getClientRects().length > 0; });
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- Уведомления ---------- */

  function showToast(message) {
    if (!toastRoot) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = ICONS.check + '<span>' + esc(message) + '</span>';
    toastRoot.appendChild(toast);
    window.setTimeout(function () {
      toast.classList.add('is-leaving');
      window.setTimeout(function () { toast.remove(); }, 240);
    }, 2900);
  }

  /* ---------- Старт ---------- */

  // focusin / focusout не во всех браузерах доступны как IDL-свойства,
  // поэтому подписываемся на них через addEventListener.
  modalRoot.addEventListener('focusin', handleModalFocusIn);
  modalRoot.addEventListener('focusout', handleModalFocusOut);

  renderApp();
  saveState();
  appReady = true;
  initSync();
})();
