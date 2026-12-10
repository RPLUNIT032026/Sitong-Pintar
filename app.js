// =========================================================================
// 1. STATE & DATA MODEL (SESUAI DIAGRAM UML SI TONG PINTAR + LINGKUNGAN KOTA)
// =========================================================================
const state = {
  authenticated: false,
  user: null, // { username, role: 'petugas' | 'admin' }
  score: 0,
  combo: 1,
  emptiedCount: 0,
  simSpeed: 1, // 0 = paused, 1 = normal, 2 = fast, 5 = turbo
  autoDispatch: false,
  festivalTimer: 0,
  thresholds: {
    warn: 70, // % Hampir Penuh
    full: 90  // % Penuh
  },
  selectedBinId: 'T-01',
  bins: [
    {
      id: 'T-01',
      name: 'Plaza Utama',
      x: 230,
      y: 170,
      heightCm: 100,
      distanceCm: 78,
      fillPct: 22,
      status: 'Normal',
      history: [15, 17, 19, 20, 22],
      lastUpdate: new Date().toLocaleTimeString('id-ID'),
      sonarPulse: 0
    },
    {
      id: 'T-02',
      name: 'Kantin Sentral',
      x: 560,
      y: 165,
      heightCm: 100,
      distanceCm: 24,
      fillPct: 76,
      status: 'Hampir Penuh',
      history: [45, 52, 61, 70, 76],
      lastUpdate: new Date().toLocaleTimeString('id-ID'),
      sonarPulse: 0
    },
    {
      id: 'T-03',
      name: 'Taman Fakultas',
      x: 360,
      y: 350,
      heightCm: 100,
      distanceCm: 42,
      fillPct: 58,
      status: 'Normal',
      history: [30, 38, 45, 51, 58],
      lastUpdate: new Date().toLocaleTimeString('id-ID'),
      sonarPulse: 0
    },
    {
      id: 'T-04',
      name: 'Halte Timur',
      x: 690,
      y: 345,
      heightCm: 100,
      distanceCm: 85,
      fillPct: 15,
      status: 'Normal',
      history: [5, 8, 10, 12, 15],
      lastUpdate: new Date().toLocaleTimeString('id-ID'),
      sonarPulse: 0
    }
  ],
  trees: [
    { x: 115, y: 105, scale: 1.05, style: 'round' },
    { x: 395, y: 98, scale: 0.9, style: 'pine' },
    { x: 745, y: 105, scale: 1.1, style: 'round' },
    { x: 95, y: 270, scale: 0.95, style: 'pine' },
    { x: 475, y: 262, scale: 1.0, style: 'round' },
    { x: 785, y: 255, scale: 0.92, style: 'pine' },
    { x: 185, y: 418, scale: 1.08, style: 'round' },
    { x: 530, y: 415, scale: 0.96, style: 'round' },
    { x: 775, y: 412, scale: 1.05, style: 'pine' }
  ],
  bushes: [
    { x: 155, y: 145 },
    { x: 440, y: 140 },
    { x: 635, y: 142 },
    { x: 260, y: 318 },
    { x: 595, y: 318 },
    { x: 445, y: 392 }
  ],
  buildings: [
    { x: 295, y: 62, w: 86, h: 34, label: 'KAMPUS A' },
    { x: 545, y: 62, w: 94, h: 34, label: 'KANTIN' },
    { x: 235, y: 404, w: 88, h: 34, label: 'PERPUS' }
  ],
  truck: {
    x: 130,
    y: 260,
    vx: 1,
    vy: 0,
    targetBinId: null,
    manualTarget: null,
    speed: 135, // px per second
    emptyingTimer: 0,
    wheelPhase: 0
  },
  citizens: [],
  particles: [],
  floatingTexts: [],
  sequenceLogs: [],
  notifications: []
};

function initCitizens() {
  state.citizens = Array.from({ length: 8 }, (_, idx) => {
    const startX = 150 + ((idx * 93) % 610);
    const startY = 120 + ((idx * 67) % 260);
    const angle = (idx * 0.9) % (Math.PI * 2);
    return {
      id: 'W-' + (idx + 1),
      x: startX,
      y: startY,
      vx: Math.cos(angle) * 34,
      vy: Math.sin(angle) * 34,
      walkPhase: idx * 1.1,
      trashCooldown: 3 + Math.random() * 6,
      shirtColor: ['#38bdf8', '#f472b6', '#facc15', '#c084fc', '#4ade80', '#fb923c'][idx % 6],
      pantsColor: ['#1e293b', '#334155', '#0f172a', '#27272a'][idx % 4]
    };
  });
}

// =========================================================================
// 2. AUTHENTICATION & ROLE MANAGEMENT (Use Case: Login & Aktor)
// =========================================================================
let selectedRolePresetName = 'petugas';

function selectRolePreset(role) {
  selectedRolePresetName = role;
  document.getElementById('loginUsername').value = role;
  document.getElementById('loginPassword').value = '123';
  document.getElementById('loginError').classList.add('hidden');

  const cardPetugas = document.getElementById('roleCardPetugas');
  const cardAdmin = document.getElementById('roleCardAdmin');

  if (role === 'petugas') {
    cardPetugas.className = cardPetugas.className.replace('border-slate-800 bg-slate-900/55', 'border-2 border-cyan-400/60 bg-slate-900/75');
    cardAdmin.className = cardAdmin.className.replace('border-2 border-amber-400/60 bg-slate-900/75', 'border border-slate-800 bg-slate-900/55');
  } else {
    cardAdmin.className = cardAdmin.className.replace('border-slate-800 bg-slate-900/55', 'border-2 border-amber-400/60 bg-slate-900/75');
    cardPetugas.className = cardPetugas.className.replace('border-2 border-cyan-400/60 bg-slate-900/75', 'border border-slate-800 bg-slate-900/55');
  }
}

function handleLogin(e) {
  e.preventDefault();
  const u = document.getElementById('loginUsername').value.trim().toLowerCase();
  const p = document.getElementById('loginPassword').value.trim();

  if ((u === 'petugas' || u === 'admin') && p === '123') {
    state.authenticated = true;
    state.user = { username: u, role: u };
    document.getElementById('loginError').classList.add('hidden');
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');

    const badge = document.getElementById('userRoleBadge');
    if (u === 'admin') {
      badge.textContent = 'ADMIN';
      badge.className = 'text-[10px] font-mono-code uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/40';
    } else {
      badge.textContent = 'PETUGAS';
      badge.className = 'text-[10px] font-mono-code uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/40';
    }

    syncAdminAccessUI();
    logSequence('User', 'Dashboard', `login(${u}) → validasiLogin() = TRUE`);
    renderAllUI();
    showToast(`Selamat datang, ${u.toUpperCase()}! Simulator aktif.`, 'cyan');
  } else {
    document.getElementById('loginError').classList.remove('hidden');
  }
}

function handleLogout() {
  state.authenticated = false;
  state.user = null;
  document.getElementById('appShell').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
}

function quickSwitchToAdmin() {
  state.user = { username: 'admin', role: 'admin' };
  const badge = document.getElementById('userRoleBadge');
  badge.textContent = 'ADMIN';
  badge.className = 'text-[10px] font-mono-code uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/40';
  syncAdminAccessUI();
  logSequence('Admin', 'Modul Pengelolaan', 'Switch role ke ADMIN');
  showToast('Mode Admin diaktifkan!', 'amber');
}

function syncAdminAccessUI() {
  const isAdmin = state.user && state.user.role === 'admin';
  const notice = document.getElementById('adminLockNotice');
  const grid = document.getElementById('adminControlsGrid');
  if (isAdmin) {
    notice.classList.add('hidden');
    grid.classList.remove('opacity-50', 'pointer-events-none');
  } else {
    notice.classList.remove('hidden');
    grid.classList.add('opacity-50', 'pointer-events-none');
  }
}

// =========================================================================
// 3. CORE IOT MONITORING & STATE MACHINE ENGINE (Sequence & State Diagram)
// =========================================================================
function logSequence(from, to, message) {
  const time = new Date().toLocaleTimeString('id-ID', { hour12: false });
  state.sequenceLogs.unshift({ time, from, to, message });
  if (state.sequenceLogs.length > 45) state.sequenceLogs.pop();
  renderSequenceLogs();
}

function clearSequenceLogs() {
  state.sequenceLogs = [];
  renderSequenceLogs();
}

function ingestSensorReading(bin, newDistanceCm, sourceLabel = 'Sensor') {
  if (!bin) return;
  if (bin.status === 'Menunggu Pengosongan') return;

  const clampedDist = Math.max(0, Math.min(bin.heightCm, Number(newDistanceCm)));
  bin.distanceCm = clampedDist;
  bin.sonarPulse = 1.0;

  const rawPct = Math.round(((bin.heightCm - clampedDist) / bin.heightCm) * 100);
  const pct = Math.max(0, Math.min(100, rawPct));
  bin.fillPct = pct;
  bin.lastUpdate = new Date().toLocaleTimeString('id-ID');

  bin.history.push(pct);
  if (bin.history.length > 24) bin.history.shift();

  const prevStatus = bin.status;
  let nextStatus = 'Normal';
  if (pct >= state.thresholds.full) {
    nextStatus = 'Penuh';
  } else if (pct >= state.thresholds.warn) {
    nextStatus = 'Hampir Penuh';
  }

  bin.status = nextStatus;

  if (sourceLabel === 'ManualSlider' || prevStatus !== nextStatus) {
    logSequence('Sensor', 'Sistem', `bacaDataSensor(${bin.id}) → ${clampedDist}cm`);
    logSequence('Sistem', 'Sistem', `hitungPersentase() = ${pct}% → tentukanStatusTong() = ${nextStatus}`);
    logSequence('Sistem', 'Digital Twin', `perbaruiDigitalTwin(${bin.id}, ${pct}%, "${nextStatus}")`);
  }

  if (nextStatus === 'Penuh' && prevStatus !== 'Penuh') {
    pushNotification(bin);
    logSequence('Sistem', 'Modul Notifikasi', `kirimNotifikasi("Tong ${bin.id} PENUH (${pct}%)")`);
    addFloatingText(bin.x, bin.y - 44, 'TONG PENUH!', '#f43f5e');
  }

  if (bin.id === state.selectedBinId) {
    renderInspector();
    renderHistoryChart();
  }
  renderBinStrip();
  updateAlertBanner();
}

function pushNotification(bin) {
  const time = new Date().toLocaleTimeString('id-ID', { hour12: false });
  state.notifications.unshift({
    id: Date.now() + Math.random(),
    binId: bin.id,
    binName: bin.name,
    pct: bin.fillPct,
    time
  });
  if (state.notifications.length > 20) state.notifications.pop();
  renderNotifications();
}

function startEmptyingBin(bin) {
  if (!bin) return;
  bin.status = 'Menunggu Pengosongan';
  bin.lastUpdate = new Date().toLocaleTimeString('id-ID');
  logSequence('Petugas', 'Sistem', `kosongkanTong(${bin.id}) → State: Menunggu Pengosongan`);
  logSequence('Sistem', 'Digital Twin', `perbaruiDigitalTwin(${bin.id}, "Menunggu Pengosongan")`);
  if (bin.id === state.selectedBinId) renderInspector();
  renderBinStrip();
  updateAlertBanner();
}

function confirmEmptyBin(bin) {
  if (!bin) return;
  const wasUrgent = bin.fillPct >= state.thresholds.warn;
  bin.distanceCm = bin.heightCm;
  bin.fillPct = 0;
  bin.status = 'Normal';
  bin.lastUpdate = new Date().toLocaleTimeString('id-ID');
  bin.history.push(0);
  if (bin.history.length > 24) bin.history.shift();

  state.emptiedCount += 1;
  const gained = wasUrgent ? 100 * state.combo : 50 * state.combo;
  state.score += gained;
  state.combo = Math.min(8, state.combo + 1);

  logSequence('Petugas', 'Sistem', `konfirmasiPengosongan(${bin.id}) → State: Normal`);
  logSequence('Sistem', 'Digital Twin', `perbaruiDigitalTwin(${bin.id}, 0%, "Normal")`);

  addFloatingText(bin.x, bin.y - 48, `+${gained} PTS`, '#10b981');
  spawnBurstParticles(bin.x, bin.y, '#10b981', 14);
  showToast(`Tong ${bin.id} (${bin.name}) dikosongkan! +${gained} poin`, 'emerald');

  updateHud();
  renderInspector();
  renderBinStrip();
  renderHistoryChart();
  updateAlertBanner();
}

function confirmEmptySelectedBin() {
  const bin = getSelectedBin();
  if (!bin) return;
  if (bin.status !== 'Menunggu Pengosongan') {
    startEmptyingBin(bin);
  }
  confirmEmptyBin(bin);
}

// =========================================================================
// 4. TRUCK DISPATCH & GAME CONTROLS
// =========================================================================
function selectBin(binId) {
  if (!state.bins.some(b => b.id === binId) && state.bins.length > 0) {
    binId = state.bins[0].id;
  }
  state.selectedBinId = binId;
  renderBinStrip();
  renderInspector();
  renderHistoryChart();
  document.getElementById('activeBinCodeLabel').textContent = `TARGET: ${binId}`;
}

function getSelectedBin() {
  return state.bins.find(b => b.id === state.selectedBinId) || state.bins[0] || null;
}

function dispatchTruckToBin(binId) {
  const bin = state.bins.find(b => b.id === binId);
  if (!bin) return;
  state.selectedBinId = bin.id;
  state.truck.targetBinId = bin.id;
  state.truck.manualTarget = null;
  logSequence('Petugas', 'Truk', `Dispatch truk menuju ${bin.id} (${bin.name})`);
  showToast(`Truk meluncur ke ${bin.id} • ${bin.name}`, 'cyan');
  renderBinStrip();
  renderInspector();
}

function dispatchTruckToSelected() {
  const bin = getSelectedBin();
  if (bin) dispatchTruckToBin(bin.id);
}

function dispatchTruckToMostUrgent() {
  if (state.bins.length === 0) return;
  const sorted = [...state.bins].sort((a, b) => b.fillPct - a.fillPct);
  dispatchTruckToBin(sorted[0].id);
}

function toggleAutoDispatch() {
  state.autoDispatch = !state.autoDispatch;
  const dot = document.getElementById('autoDispatchDot');
  const label = document.getElementById('autoDispatchLabel');
  if (state.autoDispatch) {
    dot.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
    label.textContent = 'ON';
    label.className = 'text-emerald-300 font-bold';
    showToast('Auto-Pilot Truk aktif: otomatis mengejar tong Penuh', 'emerald');
  } else {
    dot.className = 'w-2 h-2 rounded-full bg-slate-500';
    label.textContent = 'OFF';
    label.className = 'text-slate-400';
  }
}

function setSimSpeed(spd) {
  state.simSpeed = spd;
  [0, 1, 2, 5].forEach(s => {
    const btn = document.getElementById('speedBtn' + s);
    if (!btn) return;
    if (s === spd) {
      btn.className = 'px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold cursor-pointer';
    } else {
      btn.className = 'px-2.5 py-1 rounded-lg text-slate-400 hover:text-white cursor-pointer';
    }
  });
}

function triggerFestivalRush() {
  state.festivalTimer = 18;
  showToast('🎉 FESTIVAL RUSH! Pengunjung ramai, tingkat sampah naik 2.5x!', 'amber');
  logSequence('Sistem', 'Simulator', 'Event FESTIVAL_RUSH aktif (18s)');
}

function onManualSensorSlider(val) {
  const bin = getSelectedBin();
  if (!bin) return;
  ingestSensorReading(bin, Number(val), 'ManualSlider');
}

function simulateSpikeFull() {
  const bin = getSelectedBin();
  if (!bin) return;
  const targetDist = Math.round(bin.heightCm * ((100 - state.thresholds.full) / 100));
  ingestSensorReading(bin, Math.max(0, targetDist), 'ManualSlider');
}

// =========================================================================
// 5. ADMIN ACTIONS (Ambang Batas, Tambah Tong, Hapus Tong)
// =========================================================================
function updateThresholds() {
  if (!state.user || state.user.role !== 'admin') return;
  const warnVal = Number(document.getElementById('thresholdWarnInput').value);
  let fullVal = Number(document.getElementById('thresholdFullInput').value);
  if (fullVal <= warnVal + 5) {
    fullVal = Math.min(100, warnVal + 5);
    document.getElementById('thresholdFullInput').value = fullVal;
  }
  state.thresholds.warn = warnVal;
  state.thresholds.full = fullVal;

  document.getElementById('thresholdWarnVal').textContent = warnVal + '%';
  document.getElementById('thresholdFullVal').textContent = fullVal + '%';
  document.getElementById('dtThresholdLine').style.bottom = fullVal + '%';

  state.bins.forEach(b => ingestSensorReading(b, b.distanceCm, 'ThresholdSync'));
}

function addNewBinToCity() {
  if (!state.user || state.user.role !== 'admin') return;
  const input = document.getElementById('newBinNameInput');
  const name = input.value.trim() || `Pos Tong ${state.bins.length + 1}`;
  const nextNum = state.bins.length + 1;
  const id = `T-0${nextNum}`;
  const newBin = {
    id,
    name,
    x: 165 + ((nextNum * 137) % 580),
    y: 135 + ((nextNum * 97) % 245),
    heightCm: 100,
    distanceCm: 90,
    fillPct: 10,
    status: 'Normal',
    history: [10],
    lastUpdate: new Date().toLocaleTimeString('id-ID'),
    sonarPulse: 0
  };
  state.bins.push(newBin);
  input.value = '';
  selectBin(id);
  logSequence('Admin', 'Modul Pengelolaan', `tambahTong(${id}, "${name}")`);
  showToast(`Tong baru ${id} (${name}) ditambahkan ke peta!`, 'emerald');
}

function deleteSelectedBin() {
  if (!state.user || state.user.role !== 'admin') return;
  if (state.bins.length <= 1) {
    showToast('Minimal harus ada 1 tong di peta!', 'rose');
    return;
  }
  const bin = getSelectedBin();
  if (!bin) return;
  state.bins = state.bins.filter(b => b.id !== bin.id);
  if (state.truck.targetBinId === bin.id) state.truck.targetBinId = null;
  logSequence('Admin', 'Modul Pengelolaan', `hapusTong(${bin.id}) → State: Final`);
  showToast(`Tong ${bin.id} dihapus dari sistem.`, 'amber');
  selectBin(state.bins[0].id);
  updateAlertBanner();
}

// =========================================================================
// 6. 2.5D CITY GAME LOOP (HTML5 CANVAS + POHON, KARAKTER WARGA & TRUK)
// =========================================================================
const canvas = document.getElementById('cityCanvas');
const ctx = canvas.getContext('2d');
const keysPressed = {};

window.addEventListener('keydown', e => {
  keysPressed[e.key.toLowerCase()] = true;
});
window.addEventListener('keyup', e => {
  keysPressed[e.key.toLowerCase()] = false;
});

canvas.addEventListener('click', e => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const clickX = (e.clientX - rect.left) * scaleX;
  const clickY = (e.clientY - rect.top) * scaleY;

  let clickedBin = null;
  for (const b of state.bins) {
    const dist = Math.hypot(clickX - b.x, clickY - b.y);
    if (dist < 38) {
      clickedBin = b;
      break;
    }
  }

  if (clickedBin) {
    selectBin(clickedBin.id);
    dispatchTruckToBin(clickedBin.id);
  } else {
    state.truck.targetBinId = null;
    state.truck.manualTarget = { x: clickX, y: clickY };
    addFloatingText(clickX, clickY - 10, 'Rute Baru', '#38bdf8');
  }
});

function addFloatingText(x, y, text, color) {
  state.floatingTexts.push({ x, y, text, color, alpha: 1, vy: -28 });
}

function spawnBurstParticles(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const spd = 35 + Math.random() * 65;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life: 0.6 + Math.random() * 0.35,
      color
    });
  }
}

let lastTimestamp = performance.now();

function gameLoop(now) {
  const rawDt = Math.min(0.1, (now - lastTimestamp) / 1000);
  lastTimestamp = now;

  const dt = rawDt * state.simSpeed;
  if (dt > 0) {
    updateSimulation(dt, rawDt);
  }
  renderCanvas(now / 1000);
  requestAnimationFrame(gameLoop);
}

function updateSimulation(dt, rawDt) {
  if (state.festivalTimer > 0) {
    state.festivalTimer = Math.max(0, state.festivalTimer - rawDt);
  }

  state.bins.forEach(b => {
    if (b.sonarPulse > 0) b.sonarPulse = Math.max(0, b.sonarPulse - rawDt * 1.4);
  });

  // Citizens walk & toss trash into nearest bin
  const rushMultiplier = state.festivalTimer > 0 ? 2.5 : 1.0;
  state.citizens.forEach(c => {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.walkPhase += dt * 9;

    if (c.x < 60 || c.x > canvas.width - 60) c.vx *= -1;
    if (c.y < 105 || c.y > canvas.height - 52) c.vy *= -1;
    c.x = Math.max(55, Math.min(canvas.width - 55, c.x));
    c.y = Math.max(100, Math.min(canvas.height - 48, c.y));

    c.trashCooldown -= dt * rushMultiplier;
    if (c.trashCooldown <= 0 && state.bins.length > 0) {
      c.trashCooldown = 4.5 + Math.random() * 6.5;
      let nearest = state.bins[0];
      let minD = Infinity;
      for (const b of state.bins) {
        const d = Math.hypot(c.x - b.x, c.y - b.y);
        if (d < minD) {
          minD = d;
          nearest = b;
        }
      }
      if (nearest.status !== 'Menunggu Pengosongan' && nearest.fillPct < 100) {
        const addPct = (4 + Math.random() * 6) * (state.festivalTimer > 0 ? 1.5 : 1);
        const nextPct = Math.min(100, nearest.fillPct + addPct);
        const nextDist = nearest.heightCm * (1 - nextPct / 100);
        ingestSensorReading(nearest, nextDist, 'NPC');
        spawnBurstParticles(nearest.x, nearest.y - 12, '#38bdf8', 5);
      }
    }
  });

  if (state.autoDispatch && !state.truck.targetBinId && state.truck.emptyingTimer <= 0) {
    const fullBin = state.bins.find(b => b.status === 'Penuh');
    if (fullBin) {
      state.truck.targetBinId = fullBin.id;
    }
  }

  let moveX = 0;
  let moveY = 0;
  if (keysPressed['w'] || keysPressed['arrowup']) moveY -= 1;
  if (keysPressed['s'] || keysPressed['arrowdown']) moveY += 1;
  if (keysPressed['a'] || keysPressed['arrowleft']) moveX -= 1;
  if (keysPressed['d'] || keysPressed['arrowright']) moveX += 1;

  const truck = state.truck;
  const prevTruckX = truck.x;
  const prevTruckY = truck.y;

  if (truck.emptyingTimer > 0) {
    truck.emptyingTimer -= rawDt;
    if (truck.emptyingTimer <= 0 && truck.targetBinId) {
      const targetBin = state.bins.find(b => b.id === truck.targetBinId);
      if (targetBin) {
        confirmEmptyBin(targetBin);
      }
      truck.targetBinId = null;
    }
  } else if (moveX !== 0 || moveY !== 0) {
    truck.targetBinId = null;
    truck.manualTarget = null;
    const len = Math.hypot(moveX, moveY);
    truck.vx = moveX / len;
    truck.vy = moveY / len;
    truck.x = Math.max(35, Math.min(canvas.width - 35, truck.x + truck.vx * truck.speed * dt));
    truck.y = Math.max(95, Math.min(canvas.height - 35, truck.y + truck.vy * truck.speed * dt));

    for (const b of state.bins) {
      if (b.status !== 'Normal' && Math.hypot(truck.x - b.x, truck.y - b.y) < 42) {
        truck.targetBinId = b.id;
        startEmptyingBin(b);
        truck.emptyingTimer = 1.1;
        break;
      }
    }
  } else if (truck.targetBinId) {
    const targetBin = state.bins.find(b => b.id === truck.targetBinId);
    if (!targetBin) {
      truck.targetBinId = null;
    } else {
      const dx = targetBin.x - truck.x;
      const dy = targetBin.y + 24 - truck.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 14) {
        startEmptyingBin(targetBin);
        truck.emptyingTimer = 1.1;
        addFloatingText(targetBin.x, targetBin.y - 28, 'kosongkanTong()...', '#00f0ff');
      } else {
        truck.vx = dx / dist;
        truck.vy = dy / dist;
        truck.x += truck.vx * truck.speed * dt;
        truck.y += truck.vy * truck.speed * dt;
      }
    }
  } else if (truck.manualTarget) {
    const dx = truck.manualTarget.x - truck.x;
    const dy = truck.manualTarget.y - truck.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 10) {
      truck.manualTarget = null;
    } else {
      truck.vx = dx / dist;
      truck.vy = dy / dist;
      truck.x += truck.vx * truck.speed * dt;
      truck.y += truck.vy * truck.speed * dt;
    }
  }

  const movedDist = Math.hypot(truck.x - prevTruckX, truck.y - prevTruckY);
  if (movedDist > 0.05) {
    truck.wheelPhase += movedDist * 0.25;
  }

  state.particles.forEach(p => {
    p.x += p.vx * rawDt;
    p.y += p.vy * rawDt;
    p.life -= rawDt;
  });
  state.particles = state.particles.filter(p => p.life > 0);

  state.floatingTexts.forEach(ft => {
    ft.y += ft.vy * rawDt;
    ft.alpha -= rawDt * 0.9;
  });
  state.floatingTexts = state.floatingTexts.filter(ft => ft.alpha > 0);
}

// Helper: Draw detailed 2.5D tree (round canopy or pine)
function drawTree25D(tree, timeSec) {
  const { x, y, scale, style } = tree;
  const sway = Math.sin(timeSec * 1.6 + x * 0.02) * 1.4;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(2, 6, 14, 0.42)';
  ctx.beginPath();
  ctx.ellipse(3, 12, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-3.5, -4, 7, 15);

  if (style === 'pine') {
    // Layered pine tiers
    const tiers = [
      { oy: -8, r: 16, col: '#15803d' },
      { oy: -18, r: 13, col: '#16a34a' },
      { oy: -27, r: 9.5, col: '#22c55e' }
    ];
    tiers.forEach(t => {
      ctx.fillStyle = t.col;
      ctx.beginPath();
      ctx.moveTo(sway, t.oy - t.r);
      ctx.lineTo(-t.r + sway * 0.5, t.oy + t.r * 0.55);
      ctx.lineTo(t.r + sway * 0.5, t.oy + t.r * 0.55);
      ctx.closePath();
      ctx.fill();
    });
  } else {
    // Lush round park tree canopy
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(-6 + sway * 0.6, -13, 11, 0, Math.PI * 2);
    ctx.arc(7 + sway * 0.6, -12, 10.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(sway, -18, 13.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(-3.5 + sway, -22, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// Helper: Draw decorative park bush
function drawBush25D(bush) {
  ctx.save();
  ctx.translate(bush.x, bush.y);
  ctx.fillStyle = 'rgba(2, 6, 14, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 11, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(-5, 1, 6.5, 0, Math.PI * 2);
  ctx.arc(5, 1, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(0, -1, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Helper: Draw campus building block
function drawBuilding25D(b) {
  ctx.save();
  // Roof
  ctx.fillStyle = '#16243b';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  ctx.stroke();

  // Inner roof accent
  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.beginPath();
  ctx.roundRect(b.x + 4, b.y + 4, b.w - 8, b.h - 8, 4);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 3);
  ctx.restore();
}

// Helper: Draw walking citizen character (head, torso, arms, legs)
function drawCitizen25D(c) {
  const step = Math.sin(c.walkPhase) * 3.2;
  const facingLeft = c.vx < 0;

  ctx.save();
  ctx.translate(c.x, c.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 7.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = c.pantsColor;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2.2, 4);
  ctx.lineTo(-2.2 + step, 10);
  ctx.moveTo(2.2, 4);
  ctx.lineTo(2.2 - step, 10);
  ctx.stroke();

  // Torso / Shirt
  ctx.fillStyle = c.shirtColor;
  ctx.beginPath();
  ctx.roundRect(-5, -3, 10, 8, 3);
  ctx.fill();

  // Swinging arms
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-5.5, -1);
  ctx.lineTo(-6.5 - step * 0.7, 4);
  ctx.moveTo(5.5, -1);
  ctx.lineTo(6.5 + step * 0.7, 4);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(0, -8.5, 4.8, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(facingLeft ? 0.5 : -0.5, -9.5, 4.8, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Helper: Draw detailed garbage collection truck
function drawTruck25D(tr, timeSec) {
  const facingLeft = tr.vx < -0.05;

  ctx.save();
  ctx.translate(tr.x, tr.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 13, 22, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (facingLeft) {
    ctx.scale(-1, 1);
  }

  // Rear compactor/cargo body
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-21, -12, 24, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Cargo stripe & recycle icon mark
  ctx.fillStyle = '#10b981';
  ctx.fillRect(-19, -5, 20, 4);

  // Front cab
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.roundRect(3, -9, 14, 15, [2, 6, 3, 2]);
  ctx.fill();
  ctx.stroke();

  // Windshield
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(8, -7, 6.5, 6, 2);
  ctx.fill();

  // Headlight glow
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(16, 1, 2, 3);

  // Beacon light on roof
  const beaconOn = Math.sin(timeSec * 14) > 0;
  ctx.fillStyle = beaconOn ? '#f59e0b' : '#78350f';
  ctx.beginPath();
  ctx.arc(6, -11, 3, 0, Math.PI * 2);
  ctx.fill();

  // Wheels
  [-12, 11].forEach(wx => {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(wx, 7, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(wx, 7, 2.2, 0, Math.PI * 2);
    ctx.stroke();
  });

  if (facingLeft) {
    ctx.scale(-1, 1);
  }

  // Emptying progress ring above truck
  if (tr.emptyingTimer > 0) {
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -22, 8, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (1 - tr.emptyingTimer / 1.1)));
    ctx.stroke();
  }

  ctx.restore();
}

function renderCanvas(timeSec) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Lush dark-emerald park lawn background
  const lawnGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  lawnGrad.addColorStop(0, '#091a24');
  lawnGrad.addColorStop(1, '#07131d');
  ctx.fillStyle = lawnGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Soft grass patches
  ctx.fillStyle = 'rgba(16, 185, 129, 0.05)';
  ctx.beginPath();
  ctx.ellipse(210, 260, 120, 65, 0.2, 0, Math.PI * 2);
  ctx.ellipse(580, 255, 130, 70, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Campus buildings
  state.buildings.forEach(b => drawBuilding25D(b));

  // Pedestrian & service pathways
  ctx.strokeStyle = 'rgba(30, 58, 95, 0.65)';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(90, 175);
  ctx.lineTo(740, 175);
  ctx.lineTo(740, 355);
  ctx.lineTo(140, 355);
  ctx.stroke();

  // Center lane dashes on pathway
  ctx.save();
  ctx.setLineDash([8, 10]);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(90, 175);
  ctx.lineTo(740, 175);
  ctx.lineTo(740, 355);
  ctx.lineTo(140, 355);
  ctx.stroke();
  ctx.restore();

  // Decorative park bushes
  state.bushes.forEach(bush => drawBush25D(bush));

  // Festival banner inside canvas if active
  if (state.festivalTimer > 0) {
    ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
    ctx.fillRect(0, 0, canvas.width, 28);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText(`🎉 FESTIVAL RUSH AKTIF (${Math.ceil(state.festivalTimer)}s) — KEPADATAN WARGA MENINGKAT`, 16, 18);
  }

  // Draw route line if truck has target
  if (state.truck.targetBinId) {
    const tb = state.bins.find(b => b.id === state.truck.targetBinId);
    if (tb) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -timeSec * 36;
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(state.truck.x, state.truck.y);
      ctx.lineTo(tb.x, tb.y + 24);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Depth-sort dynamic entities (trees, citizens, bins, truck) by Y position
  const renderables = [];

  state.trees.forEach(t => {
    renderables.push({ y: t.y, draw: () => drawTree25D(t, timeSec) });
  });

  state.citizens.forEach(c => {
    renderables.push({ y: c.y, draw: () => drawCitizen25D(c) });
  });

  state.bins.forEach(b => {
    renderables.push({ y: b.y, draw: () => drawBin25D(b, timeSec) });
  });

  renderables.push({ y: state.truck.y, draw: () => drawTruck25D(state.truck, timeSec) });

  renderables.sort((a, b) => a.y - b.y);
  renderables.forEach(item => item.draw());

  // Particles
  state.particles.forEach(p => {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Floating texts
  state.floatingTexts.forEach(ft => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.alpha);
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  });
}

function drawBin25D(b, timeSec) {
  const isSelected = b.id === state.selectedBinId;
  let statusColor = '#10b981';
  if (b.status === 'Hampir Penuh') statusColor = '#f59e0b';
  else if (b.status === 'Penuh') statusColor = '#f43f5e';
  else if (b.status === 'Menunggu Pengosongan') statusColor = '#00f0ff';

  // Sonar pulse ring
  if (b.sonarPulse > 0) {
    ctx.strokeStyle = `rgba(0, 240, 255, ${b.sonarPulse * 0.55})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 20 + (1 - b.sonarPulse) * 34, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Urgent pulsing halo when FULL
  if (b.status === 'Penuh') {
    const pulse = 0.4 + 0.35 * Math.sin(timeSec * 8);
    ctx.strokeStyle = `rgba(244, 63, 94, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 26 + Math.sin(timeSec * 6) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Selection ring
  if (isSelected) {
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 22, 0, Math.PI * 2);
    ctx.stroke();
  }

  const bw = 24;
  const bh = 30;
  const bx = b.x - bw / 2;
  const by = b.y - bh / 2;

  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = statusColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 5);
  ctx.fill();
  ctx.stroke();

  const fillH = Math.max(2, ((bh - 4) * b.fillPct) / 100);
  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.roundRect(bx + 2, by + bh - 2 - fillH, bw - 4, fillH, 3);
  ctx.fill();

  ctx.fillStyle = 'rgba(9, 15, 27, 0.88)';
  ctx.fillRect(b.x - 36, by - 22, 72, 16);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${b.id} • ${b.fillPct}%`, b.x, by - 11);
  ctx.textAlign = 'left';
}

// =========================================================================
// 7. UI RENDERERS & HELPERS
// =========================================================================
function renderAllUI() {
  updateHud();
  renderBinStrip();
  renderInspector();
  renderSequenceLogs();
  renderHistoryChart();
  renderNotifications();
  updateAlertBanner();
}

function updateHud() {
  document.getElementById('hudScore').textContent = String(state.score).padStart(4, '0');
  document.getElementById('hudCombo').textContent = 'x' + state.combo;
  document.getElementById('hudEmptied').textContent = state.emptiedCount;
}

function renderBinStrip() {
  const strip = document.getElementById('binSelectorStrip');
  strip.innerHTML = '';
  state.bins.forEach(b => {
    const active = b.id === state.selectedBinId;
    let dotColor = 'bg-emerald-400';
    if (b.status === 'Hampir Penuh') dotColor = 'bg-amber-400';
    else if (b.status === 'Penuh') dotColor = 'bg-rose-500';
    else if (b.status === 'Menunggu Pengosongan') dotColor = 'bg-cyan-400';

    const btn = document.createElement('button');
    btn.onclick = () => selectBin(b.id);
    btn.className = `px-3 py-1.5 rounded-xl border text-xs font-mono-code shrink-0 flex items-center gap-2 transition-all cursor-pointer ${
      active
        ? 'bg-cyan-500/15 border-cyan-400 text-white'
        : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
    }`;
    btn.innerHTML = `<span class="w-2 h-2 rounded-full ${dotColor}"></span><b>${b.id}</b> <span>${b.fillPct}%</span>`;
    strip.appendChild(btn);
  });
}

function renderInspector() {
  const bin = getSelectedBin();
  if (!bin) return;

  document.getElementById('dtBinTitle').textContent = `${bin.id} • ${bin.name}`;
  document.getElementById('dtBinLocation').textContent = `Tinggi Tong: ${bin.heightCm} cm • Sensor Ultrasonik HC-SR04`;
  document.getElementById('dtDistanceVal').textContent = `${bin.distanceCm.toFixed(1)} cm`;
  document.getElementById('dtPercentVal').textContent = `${bin.fillPct}%`;
  document.getElementById('dtStateVal').textContent = bin.status;
  document.getElementById('dtLastUpdate').textContent = bin.lastUpdate;
  document.getElementById('sensorDistanceSlider').value = Math.round(bin.distanceCm);
  document.getElementById('dtThresholdLine').style.bottom = state.thresholds.full + '%';

  const fillBar = document.getElementById('dtFillBar');
  fillBar.style.height = `${bin.fillPct}%`;
  document.getElementById('dtFillText').textContent = `${bin.fillPct}%`;

  const badge = document.getElementById('dtStatusBadge');
  const statePill = document.getElementById('currentStatePill');
  badge.textContent = bin.status;
  statePill.textContent = bin.status;

  if (bin.status === 'Penuh') {
    badge.className = 'px-3 py-1 rounded-full text-xs font-mono-code font-bold bg-rose-500/20 text-rose-300 border border-rose-500/50';
    statePill.className = 'text-[11px] font-mono-code px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40';
    fillBar.style.background = 'linear-gradient(180deg, #fb7185 0%, #e11d48 100%)';
  } else if (bin.status === 'Hampir Penuh') {
    badge.className = 'px-3 py-1 rounded-full text-xs font-mono-code font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40';
    statePill.className = 'text-[11px] font-mono-code px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40';
    fillBar.style.background = 'linear-gradient(180deg, #fbbf24 0%, #d97706 100%)';
  } else if (bin.status === 'Menunggu Pengosongan') {
    badge.className = 'px-3 py-1 rounded-full text-xs font-mono-code font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/40';
    statePill.className = 'text-[11px] font-mono-code px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40';
    fillBar.style.background = 'linear-gradient(180deg, #22d3ee 0%, #0284c7 100%)';
  } else {
    badge.className = 'px-3 py-1 rounded-full text-xs font-mono-code font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/40';
    statePill.className = 'text-[11px] font-mono-code px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/40';
    fillBar.style.background = 'linear-gradient(180deg, #34d399 0%, #059669 100%)';
  }

  ['Normal', 'Hampir Penuh', 'Penuh', 'Menunggu Pengosongan'].forEach(st => {
    const box = document.getElementById('stateBox-' + st);
    if (!box) return;
    if (st === bin.status) {
      box.className = 'p-2.5 rounded-lg border-2 border-cyan-400 bg-cyan-500/15 transition-all shadow-md';
    } else {
      box.className = 'p-2.5 rounded-lg border border-slate-800 bg-slate-900/60 transition-all opacity-75';
    }
  });
}

function renderSequenceLogs() {
  const list = document.getElementById('sequenceLogList');
  if (state.sequenceLogs.length === 0) {
    list.innerHTML = `<div class="text-slate-500 py-6 text-center">Belum ada jejak pesan sequence diagram.</div>`;
    return;
  }
  list.innerHTML = state.sequenceLogs.map(item => `
    <div class="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800/80 flex items-start gap-2">
      <span class="text-slate-500 shrink-0">${item.time}</span>
      <span class="text-cyan-300 shrink-0 font-semibold">${item.from} → ${item.to}:</span>
      <span class="text-slate-200 break-all">${item.message}</span>
    </div>
  `).join('');
}

function renderHistoryChart() {
  const bin = getSelectedBin();
  const svg = document.getElementById('historyChartSvg');
  if (!bin || !svg) return;
  const data = bin.history;
  document.getElementById('historyLatestPct').textContent = `${bin.fillPct}%`;

  if (data.length < 2) {
    svg.innerHTML = `<text x="300" y="80" fill="#64748b" font-size="12" text-anchor="middle" font-family="JetBrains Mono">Menunggu data riwayat...</text>`;
    return;
  }

  const w = 600;
  const h = 150;
  const padX = 24;
  const padY = 18;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;

  const points = data.map((val, i) => {
    const x = padX + (i / (data.length - 1)) * plotW;
    const y = padY + plotH - (val / 100) * plotH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const fullY = padY + plotH - (state.thresholds.full / 100) * plotH;
  const warnY = padY + plotH - (state.thresholds.warn / 100) * plotH;

  svg.innerHTML = `
    <line x1="${padX}" y1="${warnY}" x2="${w - padX}" y2="${warnY}" stroke="#f59e0b" stroke-dasharray="4 4" stroke-opacity="0.5" />
    <line x1="${padX}" y1="${fullY}" x2="${w - padX}" y2="${fullY}" stroke="#f43f5e" stroke-dasharray="4 4" stroke-opacity="0.6" />
    <polyline fill="none" stroke="#00f0ff" stroke-width="2.5" points="${points.join(' ')}" />
    ${data.map((val, i) => {
      const x = padX + (i / (data.length - 1)) * plotW;
      const y = padY + plotH - (val / 100) * plotH;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#38bdf8" />`;
    }).join('')}
  `;
}

function renderNotifications() {
  const feed = document.getElementById('notificationFeed');
  const badge = document.getElementById('notifCountBadge');
  badge.textContent = `${state.notifications.length} Alert`;

  if (state.notifications.length === 0) {
    feed.innerHTML = `
      <div class="text-slate-500 font-mono-code text-[11px] py-6 text-center border border-dashed border-slate-800 rounded-xl">
        Belum ada notifikasi tong penuh.
      </div>
    `;
    return;
  }

  feed.innerHTML = state.notifications.map(n => `
    <div class="p-3 rounded-xl bg-rose-950/35 border border-rose-500/35 flex items-center justify-between gap-2">
      <div>
        <div class="font-mono-code font-bold text-rose-300 text-[11px]">
          🚨 TONG PENUH • ${n.binId} (${n.binName})
        </div>
        <div class="text-slate-300 text-xs mt-0.5">
          Kepadatan mencapai <b class="text-white">${n.pct}%</b> pada <span class="font-mono-code text-[11px] text-slate-400">${n.time}</span>
        </div>
      </div>
      <button onclick="dispatchTruckToBin('${n.binId}')"
        class="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 font-mono-code text-[11px] shrink-0 cursor-pointer">
        Kirim Truk
      </button>
    </div>
  `).join('');
}

function updateAlertBanner() {
  const banner = document.getElementById('alertBanner');
  const fullBin = state.bins.find(b => b.status === 'Penuh');
  if (fullBin) {
    document.getElementById('alertBannerText').textContent =
      `Tong ${fullBin.id} (${fullBin.name}) penuh (${fullBin.fillPct}%). Segera kosongkan!`;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function switchBottomTab(tabName) {
  ['uml', 'history', 'admin'].forEach(t => {
    document.getElementById('panelTab' + t.charAt(0).toUpperCase() + t.slice(1)).classList.add('hidden');
    const btn = document.getElementById('tab' + t.charAt(0).toUpperCase() + t.slice(1));
    btn.className = 'px-3 py-1.5 rounded-lg text-xs font-mono-code font-semibold text-slate-400 hover:text-white bg-slate-900/60 border border-slate-800 cursor-pointer';
  });

  document.getElementById('panelTab' + tabName.charAt(0).toUpperCase() + tabName.slice(1)).classList.remove('hidden');
  const activeBtn = document.getElementById('tab' + tabName.charAt(0).toUpperCase() + tabName.slice(1));
  activeBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-mono-code font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 cursor-pointer';

  if (tabName === 'history') renderHistoryChart();
  if (tabName === 'admin') syncAdminAccessUI();
}

function showToast(message, tone = 'cyan') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  const colors = {
    cyan: 'bg-slate-900/95 border-cyan-400/50 text-cyan-200',
    emerald: 'bg-slate-900/95 border-emerald-400/50 text-emerald-200',
    amber: 'bg-slate-900/95 border-amber-400/50 text-amber-200',
    rose: 'bg-slate-900/95 border-rose-500/50 text-rose-200'
  };
  el.className = `px-4 py-2.5 rounded-xl border text-xs font-mono-code shadow-xl backdrop-blur-md transition-all ${colors[tone] || colors.cyan}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => el.remove(), 250);
  }, 2800);
}

// =========================================================================
// 8. BOOTSTRAP
// =========================================================================
function initCanvasSize() {
  canvas.width = 840;
  canvas.height = 460;
}

initCanvasSize();
initCitizens();
requestAnimationFrame(gameLoop);
