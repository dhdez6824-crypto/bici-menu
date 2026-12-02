(function () {
  'use strict';

  /* ==================== CONSTANTS & STORAGE KEYS ==================== */
  const KEYS = {
    theme: 'bm_theme_v1',
    tab: 'bm_tab_v1',
    weight: 'bm_weight_kg_v1',
    routes: 'bm_bike_routes_v1',
    menu: 'bm_weekly_menu_v1',
    weekTitle: 'bm_week_title_v1'
  };

  const DAYS = [
    { id: 'lunes', name: 'Lunes', short: '01' },
    { id: 'martes', name: 'Martes', short: '02' },
    { id: 'miercoles', name: 'Miércoles', short: '03' },
    { id: 'jueves', name: 'Jueves', short: '04' },
    { id: 'viernes', name: 'Viernes', short: '05' },
    { id: 'sabado', name: 'Sábado', short: '06' },
    { id: 'domingo', name: 'Domingo', short: '07' }
  ];

  const MEAL_SLOTS = [
    { key: 'desayuno', label: 'Desayuno', icon: '☕', placeholder: 'Ej. Avena con manzana, canela y café de olla' },
    { key: 'comida', label: 'Comida', icon: '🍽️', placeholder: 'Ej. Pechuga a la plancha, arroz rojo y ensalada fresca' },
    { key: 'cena', label: 'Cena', icon: '🌙', placeholder: 'Ej. Sincronizadas integrales con pico de gallo' },
    { key: 'colacion', label: 'Colación', icon: '🍎', placeholder: 'Ej. Yogur griego con nueces y frutos rojos' }
  ];

  const SAMPLE_MENU = {
    lunes: {
      desayuno: 'Chilaquiles verdes ligeros con huevo estrellado y café americano',
      comida: 'Pechuga asada al limón, arroz blanco y ensalada de espinaca con aguacate',
      cena: 'Tostadas de atún con jitomate, cilantro y limón',
      colacion: 'Manzana verde con crema de cacahuate natural'
    },
    martes: {
      desayuno: 'Avena cocida con plátano, nuez picada y toque de canela',
      comida: 'Bistec a la mexicana con frijoles de la olla y tortillas de maíz',
      cena: 'Quesadillas de flor de calabaza y champiñones con té de manzanilla',
      colacion: 'Yogur natural con semillas de chía y fresas'
    },
    miercoles: {
      desayuno: 'Omelette de espinacas y queso panela con pan integral tostado',
      comida: 'Filete de pescado empapelado con verduras al vapor y puré de papa',
      cena: 'Crema de calabacita con crutones caseros',
      colacion: 'Jícama y pepino con limón y chile piquín'
    },
    jueves: {
      desayuno: 'Molletes integrales con pico de gallo y jugo de naranja natural',
      comida: 'Pollo en salsa verde con calabacitas y arroz integral',
      cena: 'Sándwich tibio de pavo, panela y aguacate',
      colacion: 'Puñado de almendras tostadas y una pera'
    },
    viernes: {
      desayuno: 'Hot cakes de avena y plátano con frutos rojos y miel de abeja',
      comida: 'Pasta al pesto con pollo grillado y tomates cherry',
      cena: 'Tacos suaves de pollo deshebrado con lechuga y salsa casera',
      colacion: 'Palomitas naturales caseras y té helado sin azúcar'
    },
    sabado: {
      desayuno: 'Huevos revueltos a la mexicana con frijoles refritos y café de olla',
      comida: 'Carne asada, nopales al carbón, guacamole y cebollitas cambray',
      cena: 'Ensalada templada de garbanzos, pepino y queso fresco',
      colacion: 'Licuado de mango con avena y leche'
    },
    domingo: {
      desayuno: 'Pan francés artesanal con canela, fruta de temporada y café',
      comida: 'Caldo tlalpeño casero con pollo, garbanzo, aguacate y chipotle',
      cena: 'Pan integral con aguacate, huevo cocido y té de hierbabuena',
      colacion: 'Uvas frescas y cuadrito de chocolate amargo'
    }
  };

  /* ==================== SAFE STORAGE HELPERS ==================== */
  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeStore(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  /* ==================== TOAST ==================== */
  const elToast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elToast.classList.remove('show'), 2600);
  }

  /* ==================== THEME & NAVIGATION ==================== */
  const elHtml = document.documentElement;
  const elMetaTheme = document.getElementById('meta-theme-color');
  const elThemeBtn = document.getElementById('btn-theme');
  const elThemeIcon = document.getElementById('theme-icon');
  const elHeaderTitle = document.getElementById('header-title');
  const elHeaderSubtitle = document.getElementById('header-subtitle');
  const elViewBike = document.getElementById('view-bike');
  const elViewMenu = document.getElementById('view-menu');
  const navTabs = document.querySelectorAll('.nav-tab');

  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    elHtml.setAttribute('data-theme', t);
    elThemeIcon.innerHTML = t === 'dark' ? '&#9728;&#65039;' : '&#127769;';
    elMetaTheme.setAttribute('content', t === 'dark' ? '#101316' : '#165B44');
    writeStore(KEYS.theme, t);
    drawRouteCanvas();
  }

  elThemeBtn.addEventListener('click', () => {
    const next = elHtml.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  function switchTab(tab) {
    const target = tab === 'menu' ? 'menu' : 'bike';
    elViewBike.hidden = target !== 'bike';
    elViewMenu.hidden = target !== 'menu';

    navTabs.forEach((btn) => {
      const active = btn.dataset.tab === target;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (target === 'bike') {
      elHeaderTitle.textContent = 'Monitor en Bici';
      elHeaderSubtitle.textContent = 'GPS en vivo y métricas';
      drawRouteCanvas();
    } else {
      elHeaderTitle.textContent = 'Menú Semanal';
      elHeaderSubtitle.textContent = 'Organizador editorial';
    }
    writeStore(KEYS.tab, target);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  navTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  /* ==================== PWA SERVICE WORKER & INSTALL ==================== */
  let deferredInstallPrompt = null;
  const elInstallBtn = document.getElementById('btn-install');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    elInstallBtn.hidden = false;
  });

  elInstallBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const res = await deferredInstallPrompt.userChoice;
    if (res && res.outcome === 'accepted') {
      showToast('App instalada correctamente');
    }
    deferredInstallPrompt = null;
    elInstallBtn.hidden = true;
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  /* ==================== SECTION 1: BIKE ROUTE TRACKER ==================== */
  const elGpsDot = document.getElementById('gps-dot');
  const elGpsText = document.getElementById('gps-status-text');
  const elWeightInput = document.getElementById('input-weight');
  const elWeightDec = document.getElementById('btn-weight-dec');
  const elWeightInc = document.getElementById('btn-weight-inc');
  const elToggleSim = document.getElementById('toggle-sim');

  const elValDist = document.getElementById('val-distance');
  const elValTime = document.getElementById('val-time');
  const elValSpeed = document.getElementById('val-speed');
  const elValAvgSpeed = document.getElementById('val-avg-speed');
  const elValCalories = document.getElementById('val-calories');
  const elValPoints = document.getElementById('val-points');
  const elRouteCanvas = document.getElementById('route-canvas');

  const elBtnStart = document.getElementById('btn-start');
  const elBtnStartText = document.getElementById('btn-start-text');
  const elBtnPause = document.getElementById('btn-pause');
  const elBtnFinish = document.getElementById('btn-finish');

  const elHistoryList = document.getElementById('history-list');
  const elBtnClearHistory = document.getElementById('btn-clear-history');
  const elSumRoutes = document.getElementById('sum-routes');
  const elSumKm = document.getElementById('sum-km');
  const elSumKcal = document.getElementById('sum-kcal');

  const bike = {
    status: 'idle', // 'idle' | 'running' | 'paused'
    isSimulated: false,
    weightKg: 70,
    distanceKm: 0,
    currentSpeedKmh: 0,
    calories: 0,
    elapsedMs: 0,
    segmentStartMs: 0,
    lastPoint: null,
    points: [],
    watchId: null,
    timerId: null,
    simId: null,
    simStep: 0,
    simLat: 20.0912,
    simLon: -99.2185,
    simHeading: 0.4
  };

  function setWeight(kg) {
    const clamped = Math.max(30, Math.min(200, Math.round(Number(kg) || 70)));
    bike.weightKg = clamped;
    elWeightInput.value = String(clamped);
    writeStore(KEYS.weight, clamped);
  }

  elWeightDec.addEventListener('click', () => setWeight(bike.weightKg - 1));
  elWeightInc.addEventListener('click', () => setWeight(bike.weightKg + 1));
  elWeightInput.addEventListener('change', () => setWeight(elWeightInput.value));

  // Haversine formula in kilometers
  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Cycling MET estimate based on speed (km/h)
  function getCyclingMET(speedKmh) {
    if (speedKmh < 3) return 1.5;
    if (speedKmh < 16) return 4.0;
    if (speedKmh < 19) return 6.8;
    if (speedKmh < 22.5) return 8.0;
    if (speedKmh < 25.5) return 10.0;
    return 12.0;
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  }

  function getTotalElapsedMs() {
    if (bike.status === 'running') {
      return bike.elapsedMs + (Date.now() - bike.segmentStartMs);
    }
    return bike.elapsedMs;
  }

  function setGpsIndicator(mode, text) {
    elGpsDot.className = 'status-dot' + (mode ? ' ' + mode : '');
    elGpsText.textContent = text;
  }

  function updateBikeUI() {
    const totalMs = getTotalElapsedMs();
    const hours = totalMs / 3600000;
    const avgSpeed = hours > 0.00027 ? bike.distanceKm / hours : 0;

    elValDist.textContent = bike.distanceKm.toFixed(2);
    elValTime.textContent = formatDuration(totalMs);
    elValSpeed.textContent = bike.currentSpeedKmh.toFixed(1);
    elValAvgSpeed.textContent = avgSpeed.toFixed(1);
    elValCalories.textContent = String(Math.round(bike.calories));
    elValPoints.textContent = bike.points.length + (bike.points.length === 1 ? ' punto' : ' puntos');

    drawRouteCanvas();
  }

  function drawRouteCanvas() {
    if (!elRouteCanvas) return;
    const ctx = elRouteCanvas.getContext('2d');
    const w = elRouteCanvas.width;
    const h = elRouteCanvas.height;
    const isDark = elHtml.getAttribute('data-theme') === 'dark';

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = isDark ? '#1D2228' : '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // Subtle grid lines
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(22,96,71,0.06)';
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 36; y < h; y += 44) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    if (bike.points.length < 2) {
      ctx.fillStyle = isDark ? '#8B928D' : '#767E78';
      ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        bike.status === 'running'
          ? 'Capturando trayectoria...'
          : 'Inicia una ruta o activa Simulación para ver el trazado',
        w / 2,
        h / 2
      );
      return;
    }

    let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
    for (const pt of bike.points) {
      if (pt.lat < minLat) minLat = pt.lat;
      if (pt.lat > maxLat) maxLat = pt.lat;
      if (pt.lon < minLon) minLon = pt.lon;
      if (pt.lon > maxLon) maxLon = pt.lon;
    }

    const pad = 26;
    const spanLat = Math.max(maxLat - minLat, 0.0005);
    const spanLon = Math.max(maxLon - minLon, 0.0005);
    const scale = Math.min((w - pad * 2) / spanLon, (h - pad * 2) / spanLat);
    const offsetX = (w - spanLon * scale) / 2;
    const offsetY = (h - spanLat * scale) / 2;

    const toXY = (pt) => ({
      x: offsetX + (pt.lon - minLon) * scale,
      y: h - (offsetY + (pt.lat - minLat) * scale)
    });

    // Draw polyline
    ctx.beginPath();
    bike.points.forEach((pt, idx) => {
      const { x, y } = toXY(pt);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = bike.isSimulated ? (isDark ? '#E5A93B' : '#C87F19') : (isDark ? '#34B383' : '#166047');
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Start marker
    const first = toXY(bike.points[0]);
    ctx.beginPath();
    ctx.arc(first.x, first.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#ECEAE4' : '#1D211E';
    ctx.fill();

    // Current position marker
    const last = toXY(bike.points[bike.points.length - 1]);
    ctx.beginPath();
    ctx.arc(last.x, last.y, 13, 0, Math.PI * 2);
    ctx.fillStyle = bike.isSimulated ? 'rgba(229,169,59,0.28)' : 'rgba(22,96,71,0.28)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(last.x, last.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = bike.isSimulated ? '#E5A93B' : '#166047';
    ctx.fill();
  }

  function processCoordinate(lat, lon, speedMs, accuracy, timestamp) {
    if (bike.status !== 'running') return;

    // Filter poor real GPS fixes
    if (!bike.isSimulated && typeof accuracy === 'number' && accuracy > 50) {
      setGpsIndicator('live', 'Señal GPS débil (±' + Math.round(accuracy) + ' m)');
      return;
    }

    const now = timestamp || Date.now();

    if (bike.lastPoint) {
      const dtSec = (now - bike.lastPoint.ts) / 1000;
      if (dtSec <= 0.1) return;

      const dKm = haversineKm(bike.lastPoint.lat, bike.lastPoint.lon, lat, lon);

      // Ignore micro GPS drift (< 2 meters) or impossible spikes (> 90 km/h)
      const calcSpeed = dKm / (dtSec / 3600);
      if (!bike.isSimulated && (dKm < 0.002 || calcSpeed > 90)) {
        bike.currentSpeedKmh = typeof speedMs === 'number' && speedMs >= 0 ? speedMs * 3.6 : 0;
        updateBikeUI();
        return;
      }

      bike.distanceKm += dKm;
      bike.currentSpeedKmh =
        typeof speedMs === 'number' && !isNaN(speedMs) && speedMs >= 0
          ? speedMs * 3.6
          : calcSpeed;

      // Incremental calorie burn using speed-dependent MET
      const met = getCyclingMET(bike.currentSpeedKmh);
      bike.calories += met * bike.weightKg * (dtSec / 3600);
    }

    bike.lastPoint = { lat, lon, ts: now };
    bike.points.push({ lat, lon });

    if (bike.isSimulated) {
      setGpsIndicator('sim', 'Simulación activa · ' + bike.currentSpeedKmh.toFixed(1) + ' km/h');
    } else {
      const accTxt = typeof accuracy === 'number' ? ' (±' + Math.round(accuracy) + ' m)' : '';
      setGpsIndicator('live', 'GPS activo' + accTxt);
    }

    updateBikeUI();
  }

  function startRealGps() {
    if (!('geolocation' in navigator)) {
      setGpsIndicator('err', 'Tu navegador no soporta GPS (usa Simulación)');
      showToast('GPS no disponible; activa Modo Simulación para probar.');
      return false;
    }
    setGpsIndicator('live', 'Buscando señal GPS de alta precisión...');
    bike.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const c = pos.coords;
        processCoordinate(c.latitude, c.longitude, c.speed, c.accuracy, pos.timestamp || Date.now());
      },
      (err) => {
        const msgs = {
          1: 'Permiso de ubicación denegado',
          2: 'Señal GPS no disponible',
          3: 'Tiempo de espera agotado'
        };
        setGpsIndicator('err', msgs[err.code] || 'Error de GPS');
        showToast((msgs[err.code] || 'Error de GPS') + '. Puedes probar con Modo Simulación.');
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 15000
      }
    );
    return true;
  }

  function startSimulation() {
    setGpsIndicator('sim', 'Simulación activa (recorrido de prueba)');
    if (bike.points.length === 0) {
      bike.simStep = 0;
      bike.simLat = 20.0912;
      bike.simLon = -99.2185;
      bike.simHeading = 0.35;
      processCoordinate(bike.simLat, bike.simLon, 0, 5, Date.now());
    }

    bike.simId = setInterval(() => {
      if (bike.status !== 'running') return;
      bike.simStep++;
      // Scenic curvy route between ~18 and ~26 km/h
      const speedKmh = 21.5 + Math.sin(bike.simStep * 0.25) * 3.8 + Math.cos(bike.simStep * 0.11) * 1.4;
      const speedMs = speedKmh / 3.6;
      const distMeters = speedMs * 1.0; // 1 second tick

      // Gentle curve forming a scenic loop
      bike.simHeading += 0.055 + Math.sin(bike.simStep * 0.18) * 0.04;
      const dLat = (distMeters * Math.cos(bike.simHeading)) / 111320;
      const dLon = (distMeters * Math.sin(bike.simHeading)) / (111320 * Math.cos((bike.simLat * Math.PI) / 180));

      bike.simLat += dLat;
      bike.simLon += dLon;
      processCoordinate(bike.simLat, bike.simLon, speedMs, 4, Date.now());
    }, 1000);
  }

  function stopSensors() {
    if (bike.watchId !== null) {
      navigator.geolocation.clearWatch(bike.watchId);
      bike.watchId = null;
    }
    if (bike.simId !== null) {
      clearInterval(bike.simId);
      bike.simId = null;
    }
    if (bike.timerId !== null) {
      clearInterval(bike.timerId);
      bike.timerId = null;
    }
  }

  function startOrResumeRoute() {
    if (bike.status === 'running') return;

    const isFresh = bike.status === 'idle';
    if (isFresh) {
      bike.isSimulated = elToggleSim.checked;
      bike.distanceKm = 0;
      bike.currentSpeedKmh = 0;
      bike.calories = 0;
      bike.elapsedMs = 0;
      bike.lastPoint = null;
      bike.points = [];
      elToggleSim.disabled = true;
    } else {
      // Clear lastPoint when resuming so distance moved while paused isn't counted
      bike.lastPoint = null;
    }

    bike.status = 'running';
    bike.segmentStartMs = Date.now();

    if (bike.isSimulated) {
      startSimulation();
    } else {
      const ok = startRealGps();
      if (!ok) {
        bike.status = 'idle';
        elToggleSim.disabled = false;
        return;
      }
    }

    bike.timerId = setInterval(updateBikeUI, 500);

    elBtnStart.disabled = true;
    elBtnStartText.textContent = 'Ruta en curso...';
    elBtnPause.disabled = false;
    elBtnFinish.disabled = false;
    updateBikeUI();
    showToast(isFresh ? (bike.isSimulated ? 'Simulación iniciada' : 'Ruta GPS iniciada') : 'Ruta reanudada');
  }

  function pauseRoute() {
    if (bike.status !== 'running') return;
    bike.elapsedMs += Date.now() - bike.segmentStartMs;
    bike.status = 'paused';
    bike.currentSpeedKmh = 0;
    stopSensors();

    elBtnStart.disabled = false;
    elBtnStartText.textContent = 'Reanudar Ruta';
    elBtnPause.disabled = true;
    elBtnFinish.disabled = false;
    setGpsIndicator('', 'Ruta en pausa');
    updateBikeUI();
    showToast('Ruta pausada');
  }

  function finishAndSaveRoute() {
    if (bike.status === 'idle') return;
    if (bike.status === 'running') {
      bike.elapsedMs += Date.now() - bike.segmentStartMs;
    }
    stopSensors();

    const totalMs = bike.elapsedMs;
    const hours = totalMs / 3600000;
    const avgSpeed = hours > 0.00027 ? bike.distanceKm / hours : 0;

    const record = {
      id: 'r_' + Date.now(),
      dateIso: new Date().toISOString(),
      distanceKm: Number(bike.distanceKm.toFixed(2)),
      durationMs: totalMs,
      avgSpeedKmh: Number(avgSpeed.toFixed(1)),
      calories: Math.round(bike.calories),
      weightKg: bike.weightKg,
      simulated: bike.isSimulated
    };

    const routes = readStore(KEYS.routes, []);
    routes.unshift(record);
    writeStore(KEYS.routes, routes);

    // Reset live state
    bike.status = 'idle';
    bike.distanceKm = 0;
    bike.currentSpeedKmh = 0;
    bike.calories = 0;
    bike.elapsedMs = 0;
    bike.lastPoint = null;
    bike.points = [];

    elToggleSim.disabled = false;
    elBtnStart.disabled = false;
    elBtnStartText.textContent = 'Iniciar Ruta';
    elBtnPause.disabled = true;
    elBtnFinish.disabled = true;
    setGpsIndicator('', elToggleSim.checked ? 'Modo simulación listo' : 'GPS listo para iniciar');

    updateBikeUI();
    renderHistory();
    showToast('Ruta guardada en tu historial (' + record.distanceKm.toFixed(2) + ' km)');
  }

  elBtnStart.addEventListener('click', startOrResumeRoute);
  elBtnPause.addEventListener('click', pauseRoute);
  elBtnFinish.addEventListener('click', finishAndSaveRoute);

  elToggleSim.addEventListener('change', () => {
    if (bike.status === 'idle') {
      setGpsIndicator('', elToggleSim.checked ? 'Modo simulación listo' : 'GPS listo para iniciar');
    }
  });

  function formatRouteDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('es-MX', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }) + ' · ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return iso;
    }
  }

  function renderHistory() {
    const routes = readStore(KEYS.routes, []);
    let totalKm = 0;
    let totalKcal = 0;
    routes.forEach((r) => {
      totalKm += Number(r.distanceKm) || 0;
      totalKcal += Number(r.calories) || 0;
    });

    elSumRoutes.textContent = String(routes.length);
    elSumKm.textContent = totalKm.toFixed(2);
    elSumKcal.textContent = String(Math.round(totalKcal));
    elBtnClearHistory.hidden = routes.length === 0;

    if (routes.length === 0) {
      elHistoryList.innerHTML =
        '<div class="empty-state">Aún no tienes rutas guardadas.<br>Inicia una ruta con GPS o prueba el <strong>Modo Simulación</strong> para guardar tu primer recorrido.</div>';
      return;
    }

    elHistoryList.innerHTML = '';
    routes.forEach((r) => {
      const card = document.createElement('article');
      card.className = 'route-item';

      const badgeClass = r.simulated ? 'sim' : 'gps';
      const badgeLabel = r.simulated ? 'Simulación' : 'GPS';

      card.innerHTML = `
        <div class="route-item-top">
          <span class="route-date">${escapeHtml(formatRouteDate(r.dateIso))}</span>
          <div class="route-badges">
            <span class="tag-pill ${badgeClass}">${badgeLabel}</span>
            <button type="button" class="delete-route-btn" data-id="${escapeHtml(r.id)}" aria-label="Eliminar ruta" title="Eliminar">&times;</button>
          </div>
        </div>
        <div class="route-stats">
          <div class="route-stat"><strong>${Number(r.distanceKm).toFixed(2)}</strong><span>km</span></div>
          <div class="route-stat"><strong>${formatDuration(r.durationMs)}</strong><span>tiempo</span></div>
          <div class="route-stat"><strong>${Number(r.avgSpeedKmh).toFixed(1)}</strong><span>km/h prom</span></div>
          <div class="route-stat"><strong>${Math.round(r.calories)}</strong><span>kcal</span></div>
        </div>
      `;
      elHistoryList.appendChild(card);
    });
  }

  elHistoryList.addEventListener('click', (e) => {
    const btn = e.target.closest('.delete-route-btn');
    if (!btn) return;
    const id = btn.dataset.id;
    const routes = readStore(KEYS.routes, []).filter((r) => r.id !== id);
    writeStore(KEYS.routes, routes);
    renderHistory();
    showToast('Ruta eliminada');
  });

  elBtnClearHistory.addEventListener('click', () => {
    if (!confirm('¿Seguro que quieres borrar todo el historial de rutas?')) return;
    writeStore(KEYS.routes, []);
    renderHistory();
    showToast('Historial borrado');
  });

  /* ==================== SECTION 2: WEEKLY EDITORIAL MENU PLANNER ==================== */
  const elWeekTitle = document.getElementById('input-week-title');
  const elModeEditorial = document.getElementById('mode-editorial');
  const elModeEditor = document.getElementById('mode-editor');
  const elEditorialContainer = document.getElementById('menu-editorial-container');
  const elEditorContainer = document.getElementById('menu-editor-container');
  const elBtnFillSample = document.getElementById('btn-fill-sample');
  const elBtnClearMenu = document.getElementById('btn-clear-menu');
  const elBtnExportMenu = document.getElementById('btn-export-menu');

  const elDayModal = document.getElementById('day-modal');
  const elDayModalTitle = document.getElementById('day-modal-title');
  const elDayModalFields = document.getElementById('day-modal-fields');
  const elDayModalClose = document.getElementById('btn-day-modal-close');
  const elDayModalDone = document.getElementById('btn-day-modal-done');

  const elExportModal = document.getElementById('export-modal');
  const elExportClose = document.getElementById('btn-export-close');
  const elExportImg = document.getElementById('export-preview-img');
  const elBtnDownloadPng = document.getElementById('btn-download-png');
  const elBtnSharePng = document.getElementById('btn-share-png');

  function createEmptyMenu() {
    const m = {};
    DAYS.forEach((d) => {
      m[d.id] = { desayuno: '', comida: '', cena: '', colacion: '' };
    });
    return m;
  }

  let menuData = createEmptyMenu();
  let lastExportDataUrl = null;
  let lastExportBlob = null;

  function loadMenu() {
    const saved = readStore(KEYS.menu, null);
    const base = createEmptyMenu();
    if (saved && typeof saved === 'object') {
      DAYS.forEach((d) => {
        if (saved[d.id]) {
          MEAL_SLOTS.forEach((s) => {
            base[d.id][s.key] = typeof saved[d.id][s.key] === 'string' ? saved[d.id][s.key] : '';
          });
        }
      });
    }
    menuData = base;

    const savedTitle = readStore(KEYS.weekTitle, '');
    elWeekTitle.value = savedTitle || 'Semana Saludable · Lunes a Domingo';
  }

  function saveMenu() {
    writeStore(KEYS.menu, menuData);
    writeStore(KEYS.weekTitle, elWeekTitle.value.trim());
  }

  elWeekTitle.addEventListener('input', saveMenu);

  function setMenuMode(mode) {
    const isEditorial = mode !== 'editor';
    elEditorialContainer.hidden = !isEditorial;
    elEditorContainer.hidden = isEditorial;
    elModeEditorial.classList.toggle('active', isEditorial);
    elModeEditorial.setAttribute('aria-selected', String(isEditorial));
    elModeEditor.classList.toggle('active', !isEditorial);
    elModeEditor.setAttribute('aria-selected', String(!isEditorial));
    if (isEditorial) renderEditorialMenu();
    else renderEditorMenu();
  }

  elModeEditorial.addEventListener('click', () => setMenuMode('editorial'));
  elModeEditor.addEventListener('click', () => setMenuMode('editor'));

  function renderEditorialMenu() {
    elEditorialContainer.innerHTML = '';
    DAYS.forEach((day) => {
      const card = document.createElement('article');
      card.className = 'editorial-card';
      const mealsHtml = MEAL_SLOTS.map((slot) => {
        const raw = (menuData[day.id][slot.key] || '').trim();
        const textHtml = raw
          ? `<p class="meal-dish-text">${escapeHtml(raw)}</p>`
          : `<p class="meal-dish-text empty">Toca «Editar» para añadir ${slot.label.toLowerCase()}…</p>`;
        return `
          <div class="meal-row">
            <div class="meal-icon" aria-hidden="true">${slot.icon}</div>
            <div class="meal-content">
              <span class="meal-slot-label">${slot.label}</span>
              ${textHtml}
            </div>
          </div>
        `;
      }).join('');

      card.innerHTML = `
        <div class="editorial-card-head">
          <div class="editorial-day-wrap">
            <span class="editorial-day-num">${day.short}</span>
            <h3 class="editorial-day-name">${day.name}</h3>
          </div>
          <button type="button" class="edit-day-btn" data-day="${day.id}">&#9998; Editar</button>
        </div>
        <div class="editorial-meals">${mealsHtml}</div>
      `;
      elEditorialContainer.appendChild(card);
    });
  }

  function renderEditorMenu() {
    elEditorContainer.innerHTML = '';
    DAYS.forEach((day) => {
      const card = document.createElement('div');
      card.className = 'editor-day-card';
      const fieldsHtml = MEAL_SLOTS.map((slot) => `
        <div class="meal-field">
          <label for="ed-${day.id}-${slot.key}">${slot.icon} ${slot.label}</label>
          <textarea id="ed-${day.id}-${slot.key}" data-day="${day.id}" data-slot="${slot.key}" placeholder="${escapeHtml(slot.placeholder)}">${escapeHtml(menuData[day.id][slot.key] || '')}</textarea>
        </div>
      `).join('');

      card.innerHTML = `<h3>${day.short} · ${day.name}</h3>${fieldsHtml}`;
      elEditorContainer.appendChild(card);
    });
  }

  elEditorContainer.addEventListener('input', (e) => {
    const ta = e.target;
    if (ta.tagName !== 'TEXTAREA') return;
    const dayId = ta.dataset.day;
    const slotKey = ta.dataset.slot;
    if (menuData[dayId]) {
      menuData[dayId][slotKey] = ta.value;
      saveMenu();
    }
  });

  // Quick edit modal from Editorial cards
  function openDayModal(dayId) {
    const dayObj = DAYS.find((d) => d.id === dayId);
    if (!dayObj) return;
    elDayModalTitle.textContent = 'Menú del ' + dayObj.name;
    elDayModalFields.innerHTML = MEAL_SLOTS.map((slot) => `
      <div class="meal-field">
        <label for="md-${dayId}-${slot.key}">${slot.icon} ${slot.label}</label>
        <textarea id="md-${dayId}-${slot.key}" data-day="${dayId}" data-slot="${slot.key}" placeholder="${escapeHtml(slot.placeholder)}">${escapeHtml(menuData[dayId][slot.key] || '')}</textarea>
      </div>
    `).join('');
    elDayModal.hidden = false;
  }

  function closeDayModal() {
    elDayModal.hidden = true;
    renderEditorialMenu();
    saveMenu();
  }

  elEditorialContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.edit-day-btn');
    if (!btn) return;
    openDayModal(btn.dataset.day);
  });

  elDayModalFields.addEventListener('input', (e) => {
    const ta = e.target;
    if (ta.tagName !== 'TEXTAREA') return;
    menuData[ta.dataset.day][ta.dataset.slot] = ta.value;
    saveMenu();
  });

  elDayModalClose.addEventListener('click', closeDayModal);
  elDayModalDone.addEventListener('click', closeDayModal);
  elDayModal.addEventListener('click', (e) => {
    if (e.target === elDayModal) closeDayModal();
  });

  elBtnFillSample.addEventListener('click', () => {
    DAYS.forEach((d) => {
      menuData[d.id] = { ...SAMPLE_MENU[d.id] };
    });
    saveMenu();
    renderEditorialMenu();
    renderEditorMenu();
    showToast('Menú de ejemplo cargado');
  });

  elBtnClearMenu.addEventListener('click', () => {
    if (!confirm('¿Limpiar todas las comidas de la semana?')) return;
    menuData = createEmptyMenu();
    saveMenu();
    renderEditorialMenu();
    renderEditorMenu();
    showToast('Semana limpiada');
  });

  /* ==================== NATIVE CANVAS EDITORIAL IMAGE EXPORT ==================== */
  function wrapTextLines(ctx, text, maxWidth) {
    const clean = (text || '').trim();
    if (!clean) return ['—'];
    const paragraphs = clean.split(/\r?\n/);
    const lines = [];
    for (const para of paragraphs) {
      const words = para.split(/\s+/).filter(Boolean);
      if (words.length === 0) continue;
      let current = words[0];
      for (let i = 1; i < words.length; i++) {
        const candidate = current + ' ' + words[i];
        if (ctx.measureText(candidate).width <= maxWidth) {
          current = candidate;
        } else {
          lines.push(current);
          current = words[i];
        }
      }
      lines.push(current);
    }
    return lines.length ? lines : ['—'];
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function generateEditorialMenuCanvas() {
    const W = 1080;
    const outerPad = 48;
    const colGap = 24;
    const colW = (W - outerPad * 2 - colGap) / 2;
    const cardPadX = 24;
    const cardPadY = 22;
    const lineH = 26;
    const slotGap = 14;

    const measureCanvas = document.createElement('canvas');
    const mctx = measureCanvas.getContext('2d');

    function measureDayCard(day, cardWidth) {
      const textMaxW = cardWidth - cardPadX * 2;
      mctx.font = '400 20px Georgia, "Palatino Linotype", serif';
      let bodyH = 0;
      const wrappedSlots = MEAL_SLOTS.map((slot) => {
        const val = (menuData[day.id][slot.key] || '').trim();
        const lines = wrapTextLines(mctx, val || 'Sin definir', textMaxW);
        const h = 22 + lines.length * lineH + slotGap;
        bodyH += h;
        return { slot, lines, isEmpty: !val };
      });
      const headerH = 54;
      return {
        day,
        wrappedSlots,
        height: cardPadY + headerH + bodyH + cardPadY - slotGap
      };
    }

    // Measure 3 rows of 2 cards (Mon-Sat) + 1 full-width Sunday card
    const pairs = [
      [measureDayCard(DAYS[0], colW), measureDayCard(DAYS[1], colW)],
      [measureDayCard(DAYS[2], colW), measureDayCard(DAYS[3], colW)],
      [measureDayCard(DAYS[4], colW), measureDayCard(DAYS[5], colW)]
    ];
    const rowHeights = pairs.map(([a, b]) => Math.max(a.height, b.height));
    const sundayCard = measureDayCard(DAYS[6], W - outerPad * 2);

    const headerBlockH = 205;
    const footerBlockH = 74;
    const totalGridH =
      rowHeights.reduce((acc, v) => acc + v, 0) +
      colGap * 3 +
      sundayCard.height;
    const H = Math.max(1450, headerBlockH + totalGridH + footerBlockH + outerPad);

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Warm editorial paper background
    ctx.fillStyle = '#F9F5EC';
    ctx.fillRect(0, 0, W, H);

    // Subtle outer decorative border
    ctx.strokeStyle = '#DFD4C0';
    ctx.lineWidth = 2;
    drawRoundRect(ctx, 20, 20, W - 40, H - 40, 26);
    ctx.stroke();

    // Masthead
    ctx.textAlign = 'center';
    ctx.fillStyle = '#B5542E';
    ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('PLANIFICADOR CULINARIO', W / 2, 74);

    ctx.fillStyle = '#1D211E';
    ctx.font = '700 54px Georgia, "Palatino Linotype", serif';
    ctx.fillText('Menú Semanal', W / 2, 134);

    const subtitle = elWeekTitle.value.trim() || 'De Lunes a Domingo';
    ctx.fillStyle = '#6A655C';
    ctx.font = 'italic 23px Georgia, "Palatino Linotype", serif';
    ctx.fillText(subtitle, W / 2, 172);

    // Ornamental divider line
    ctx.strokeStyle = '#D5C6AE';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, 194);
    ctx.lineTo(W / 2 + 140, 194);
    ctx.stroke();

    function paintDayCard(cardInfo, x, y, w, h) {
      // Soft card shadow
      ctx.save();
      ctx.shadowColor = 'rgba(29, 33, 30, 0.07)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      drawRoundRect(ctx, x, y, w, h, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      // Card border
      drawRoundRect(ctx, x, y, w, h, 20);
      ctx.strokeStyle = '#E6DDD0';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Top editorial accent bar
      ctx.save();
      drawRoundRect(ctx, x, y, w, h, 20);
      ctx.clip();
      const grad = ctx.createLinearGradient(x, y, x + w, y);
      grad.addColorStop(0, '#B5542E');
      grad.addColorStop(1, '#166047');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, 6);
      ctx.restore();

      // Day heading
      let curY = y + cardPadY + 26;
      ctx.textAlign = 'left';

      // Day number pill
      drawRoundRect(ctx, x + cardPadX, y + cardPadY + 3, 40, 26, 13);
      ctx.fillStyle = 'rgba(181, 84, 46, 0.12)';
      ctx.fill();
      ctx.fillStyle = '#B5542E';
      ctx.font = '700 14px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(cardInfo.day.short, x + cardPadX + 20, y + cardPadY + 21);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#1D211E';
      ctx.font = '700 28px Georgia, "Palatino Linotype", serif';
      ctx.fillText(cardInfo.day.name, x + cardPadX + 52, curY);

      // Dashed rule under day name
      curY += 16;
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#E1D7C7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + cardPadX, curY);
      ctx.lineTo(x + w - cardPadX, curY);
      ctx.stroke();
      ctx.restore();

      curY += 24;

      // Meal slots
      for (const item of cardInfo.wrappedSlots) {
        ctx.fillStyle = '#166047';
        ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(item.slot.icon + '  ' + item.slot.label.toUpperCase(), x + cardPadX, curY);
        curY += 24;

        ctx.fillStyle = item.isEmpty ? '#9B958C' : '#262926';
        ctx.font = item.isEmpty
          ? 'italic 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
          : '400 20px Georgia, "Palatino Linotype", serif';

        for (const ln of item.lines) {
          ctx.fillText(ln, x + cardPadX, curY);
          curY += lineH;
        }
        curY += slotGap - 2;
      }
    }

    let cursorY = headerBlockH + 14;
    pairs.forEach(([leftCard, rightCard], idx) => {
      const rh = rowHeights[idx];
      paintDayCard(leftCard, outerPad, cursorY, colW, rh);
      paintDayCard(rightCard, outerPad + colW + colGap, cursorY, colW, rh);
      cursorY += rh + colGap;
    });

    // Full-width Sunday card
    paintDayCard(sundayCard, outerPad, cursorY, W - outerPad * 2, sundayCard.height);

    // Footer stamp
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8A8377';
    ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Bici & Menú · Planificador Semanal', W / 2, H - 36);

    return canvas;
  }

  function triggerDownload(dataUrl) {
    const a = document.createElement('a');
    a.href = dataUrl;
    const slug = (elWeekTitle.value.trim() || 'menu_semanal')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 32);
    a.download = (slug || 'menu_semanal') + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  elBtnExportMenu.addEventListener('click', () => {
    const canvas = generateEditorialMenuCanvas();
    lastExportDataUrl = canvas.toDataURL('image/png');
    elExportImg.src = lastExportDataUrl;

    canvas.toBlob((blob) => {
      lastExportBlob = blob;
      const canShareFiles =
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        blob &&
        navigator.canShare({ files: [new File([blob], 'menu_semanal.png', { type: 'image/png' })] });
      elBtnSharePng.hidden = !canShareFiles;
    }, 'image/png');

    elExportModal.hidden = false;
    triggerDownload(lastExportDataUrl);
    showToast('Imagen del menú generada y descargada');
  });

  elBtnDownloadPng.addEventListener('click', () => {
    if (lastExportDataUrl) {
      triggerDownload(lastExportDataUrl);
      showToast('Descargando imagen PNG...');
    }
  });

  elBtnSharePng.addEventListener('click', async () => {
    if (!lastExportBlob || typeof navigator.share !== 'function') return;
    try {
      const file = new File([lastExportBlob], 'menu_semanal.png', { type: 'image/png' });
      await navigator.share({
        title: 'Mi Menú Semanal',
        text: elWeekTitle.value.trim() || 'Menú Semanal',
        files: [file]
      });
    } catch (_) {}
  });

  elExportClose.addEventListener('click', () => { elExportModal.hidden = true; });
  elExportModal.addEventListener('click', (e) => {
    if (e.target === elExportModal) elExportModal.hidden = true;
  });

  /* ==================== UTILS & BOOT ==================== */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Boot app state
  applyTheme(readStore(KEYS.theme, 'light'));
  setWeight(readStore(KEYS.weight, 70));
  loadMenu();
  renderEditorialMenu();
  renderEditorMenu();
  renderHistory();
  updateBikeUI();
  switchTab(readStore(KEYS.tab, 'bike'));
})();
