const state = {
  user: null,
  activeTab: 'dashboard',
  thresholds: { warning: 70, full: 90 },
  selectedBinId: 'T-06',
  statusFilter: 'ALL',
  searchQuery: '',
  bins: [
    { id: 'T-01', name: 'Tong 01', location: 'Gerbang Utama', heightCm: 90, capacity: 35, sensorId: 'SN-001', temp: 29, battery: 92, updatedAt: '10:42 WIB' },
    { id: 'T-02', name: 'Tong 02', location: 'Kantin', heightCm: 90, capacity: 78, sensorId: 'SN-002', temp: 30, battery: 85, updatedAt: '10:42 WIB' },
    { id: 'T-03', name: 'Tong 03', location: 'Perpustakaan', heightCm: 100, capacity: 92, sensorId: 'SN-003', temp: 28, battery: 78, updatedAt: '10:41 WIB' },
    { id: 'T-04', name: 'Tong 04', location: 'Taman', heightCm: 90, capacity: 20, sensorId: 'SN-004', temp: 32, battery: 88, updatedAt: '10:41 WIB' },
    { id: 'T-05', name: 'Tong 05', location: 'Lab Informatika', heightCm: 100, capacity: 85, sensorId: 'SN-005', temp: 27, battery: 81, updatedAt: '10:40 WIB' },
    { id: 'T-06', name: 'Tong 06', location: 'Parkiran', heightCm: 100, capacity: 96, sensorId: 'SN-008', temp: 31, battery: 64, updatedAt: '10:40 WIB' },
    { id: 'T-07', name: 'Tong 07', location: 'Aula', heightCm: 90, capacity: 45, sensorId: 'SN-007', temp: 29, battery: 90, updatedAt: '10:39 WIB' },
    { id: 'T-08', name: 'Tong 08', location: 'Masjid', heightCm: 90, capacity: 60, sensorId: 'SN-006', temp: 28, battery: 76, updatedAt: '10:42 WIB' },
  ],
  notifications: [
    { id: 1, type: 'full', title: 'Tong 06 penuh - Parkiran', desc: 'Kapasitas mencapai 96%. Segera kosongkan tong.', time: '10:40 WIB', unread: true },
    { id: 2, type: 'full', title: 'Tong 03 penuh - Perpustakaan', desc: 'Kapasitas mencapai 92%. Segera kosongkan tong.', time: '10:12 WIB', unread: true },
    { id: 3, type: 'warning', title: 'Tong 05 hampir penuh - Lab Informatika', desc: 'Kapasitas mencapai 85%.', time: '09:50 WIB', unread: false },
    { id: 4, type: 'warning', title: 'Tong 02 hampir penuh - Kantin', desc: 'Kapasitas mencapai 78%.', time: '09:20 WIB', unread: false },
    { id: 5, type: 'normal', title: 'Tong 04 telah dikosongkan - Taman', desc: 'Kapasitas kembali ke 20%.', time: '08:45 WIB', unread: false },
  ],
  history: [
    { time: '18 Nov 2026, 10:40', binId: 'T-06', binName: 'Tong 06', levelCm: 96, pct: 96 },
    { time: '18 Nov 2026, 06:00', binId: 'T-06', binName: 'Tong 06', levelCm: 79, pct: 79 },
    { time: '17 Nov 2026, 18:00', binId: 'T-06', binName: 'Tong 06', levelCm: 91, pct: 91 },
    { time: '16 Nov 2026, 12:00', binId: 'T-06', binName: 'Tong 06', levelCm: 65, pct: 65 },
    { time: '15 Nov 2026, 08:00', binId: 'T-06', binName: 'Tong 06', levelCm: 35, pct: 35 },
  ]
};

let historyChartInstance = null;

function getStatus(pct) {
  if (pct >= state.thresholds.full) {
    return { label: 'Penuh', key: 'FULL', color: '#dc2626', badgeClass: 'badge-full' };
  }
  if (pct >= state.thresholds.warning) {
    return { label: 'Hampir Penuh', key: 'WARNING', color: '#d97706', badgeClass: 'badge-warning' };
  }
  return { label: 'Normal', key: 'NORMAL', color: '#16a34a', badgeClass: 'badge-normal' };
}

function renderBin3DSVG(capacity, color, size = 'lg') {
  const pct = Math.max(0, Math.min(100, Number(capacity) || 0));
  const isLarge = size === 'lg';
  const width = isLarge ? 150 : 54;
  const height = isLarge ? 210 : 74;

  const innerTop = 42;
  const innerHeight = 154;
  const fillHeight = Math.round((pct / 100) * innerHeight);
  const fillY = innerTop + (innerHeight - fillHeight);
  const uid = `bin3d-${size}-${pct}-${Math.random().toString(36).slice(2, 7)}`;

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 160 220" xmlns="http://www.w3.org/2000/svg" aria-label="Tong sampah 3D ${pct}%">
      <defs>
        <linearGradient id="${uid}-body" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#cbd5e1" />
          <stop offset="30%" stop-color="#f8fafc" />
          <stop offset="75%" stop-color="#e2e8f0" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
        <linearGradient id="${uid}-fill" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.85" />
          <stop offset="45%" stop-color="${color}" stop-opacity="1" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0.35" />
        </linearGradient>
        <linearGradient id="${uid}-lid" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#e2e8f0" />
          <stop offset="50%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#cbd5e1" />
        </linearGradient>
        <clipPath id="${uid}-clip">
          <path d="M 34 42 L 126 42 L 116 196 Q 115 204 106 204 L 54 204 Q 45 204 44 196 Z" />
        </clipPath>
      </defs>

      <ellipse cx="80" cy="208" rx="46" ry="8" fill="#0f172a" opacity="0.14" />

      <path d="M 34 42 L 126 42 L 116 196 Q 115 204 106 204 L 54 204 Q 45 204 44 196 Z"
            fill="url(#${uid}-body)" stroke="#64748b" stroke-width="2.5" />

      <g clip-path="url(#${uid}-clip)">
        <rect x="30" y="${fillY}" width="100" height="${fillHeight + 10}" fill="url(#${uid}-fill)" />
        ${pct > 0 ? `<ellipse cx="80" cy="${fillY}" rx="46" ry="6" fill="#ffffff" opacity="0.28" />` : ''}
      </g>

      <path d="M 37 88 Q 80 95 123 88" fill="none" stroke="#94a3b8" stroke-width="2" opacity="0.7" />
      <path d="M 40 142 Q 80 149 120 142" fill="none" stroke="#94a3b8" stroke-width="2" opacity="0.7" />

      <line x1="45" y1="50" x2="52" y2="195" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.55" />

      <rect x="64" y="12" width="32" height="10" rx="5" fill="url(#${uid}-lid)" stroke="#64748b" stroke-width="2.2" />
      <rect x="24" y="22" width="112" height="18" rx="6" fill="url(#${uid}-lid)" stroke="#64748b" stroke-width="2.5" />
      <line x1="28" y1="37" x2="132" y2="37" stroke="#94a3b8" stroke-width="2" opacity="0.6" />
    </svg>
  `;
}

function updateBadges() {
  const unread = state.notifications.filter((n) => n.unread).length;
  document.getElementById('notif-badge').textContent = unread;
}

function render() {
  updateBadges();

  const meta = {
    dashboard: ['Dashboard', 'Ringkasan kondisi tong sampah secara real-time'],
    pemantauan: ['Pemantauan Kepenuhan Tong', 'Persentase kepenuhan setiap tong berdasarkan data sensor'],
    status: ['Status Tong', 'Daftar status seluruh tong sampah'],
    notifikasi: ['Notifikasi', 'Peringatan kapasitas dan informasi sistem'],
    riwayat: ['Riwayat Monitoring', 'Catatan data sensor dan persentase kepenuhan'],
    'digital-twin': ['Digital Twin', 'Representasi virtual kondisi tong sampah secara waktu nyata'],
    'ambang-batas': ['Atur Ambang Batas', 'Menu khusus Admin'],
    'kelola-data': ['Kelola Data Tong', 'Menu khusus Admin'],
  };

  const [title, subtitle] = meta[state.activeTab] || meta.dashboard;
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-subtitle').textContent = subtitle;

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
    if (btn.dataset.adminOnly === 'true') {
      btn.classList.toggle('hidden', state.user?.role !== 'admin');
    }
  });

  const el = document.getElementById('main-content');
  if (state.activeTab === 'dashboard') el.innerHTML = renderDashboard();
  if (state.activeTab === 'pemantauan') el.innerHTML = renderPemantauan();
  if (state.activeTab === 'status') el.innerHTML = renderStatus();
  if (state.activeTab === 'notifikasi') el.innerHTML = renderNotifikasi();
  if (state.activeTab === 'riwayat') {
    el.innerHTML = renderRiwayat();
    initChart();
  }
  if (state.activeTab === 'digital-twin') el.innerHTML = renderDigitalTwin();
  if (state.activeTab === 'ambang-batas') el.innerHTML = renderAmbangBatas();
  if (state.activeTab === 'kelola-data') el.innerHTML = renderKelolaData();

  bindEvents();
}

function renderDashboard() {
  const total = state.bins.length;
  const normal = state.bins.filter((b) => getStatus(b.capacity).key === 'NORMAL').length;
  const warn = state.bins.filter((b) => getStatus(b.capacity).key === 'WARNING').length;
  const full = state.bins.filter((b) => getStatus(b.capacity).key === 'FULL').length;

  const cards = state.bins.map((b) => {
    const st = getStatus(b.capacity);
    return `
      <div onclick="openTwin('${b.id}')" class="bin-mini-card">
        <div style="display:flex; justify-content:center;">
          ${renderBin3DSVG(b.capacity, st.color, 'sm')}
        </div>
        <div style="font-weight:700; margin-top:6px; color:${st.color};">${b.capacity}%</div>
        <div style="font-size:12px; font-weight:700;">${b.name}</div>
        <div style="font-size:11px; color:#64748b;">${b.location}</div>
      </div>`;
  }).join('');

  const notifList = state.notifications.slice(0, 4).map((n) => `
    <div class="notif-item notif-${n.type}">
      <div style="font-size:12px; font-weight:700;">${n.title}</div>
      <div style="font-size:11px; color:#475569; margin-top:2px;">${n.desc}</div>
      <div style="font-size:10px; color:#94a3b8; margin-top:4px;">${n.time}</div>
    </div>`).join('');

  return `
    <div class="grid-4">
      <div class="card"><div style="font-size:12px; color:#64748b;">Total Tong</div><div class="stat-value">${total}</div></div>
      <div class="card"><div style="font-size:12px; color:#16a34a;">Normal</div><div class="stat-value" style="color:#16a34a;">${normal}</div></div>
      <div class="card"><div style="font-size:12px; color:#d97706;">Hampir Penuh</div><div class="stat-value" style="color:#d97706;">${warn}</div></div>
      <div class="card"><div style="font-size:12px; color:#dc2626;">Penuh</div><div class="stat-value" style="color:#dc2626;">${full}</div></div>
    </div>
    <div class="grid-3-2">
      <div class="card">
        <div class="card-title">Digital Twin Tong Sampah</div>
        <div class="bins-grid">${cards}</div>
      </div>
      <div class="card">
        <div class="card-title">Notifikasi Terbaru</div>
        ${notifList}
      </div>
    </div>`;
}

function renderPemantauan() {
  return `
    <div class="card">
      <div class="toolbar" style="font-size:12px; color:#64748b;">
        <span>Normal (<${state.thresholds.warning}%) • Hampir Penuh (${state.thresholds.warning}%-${state.thresholds.full - 1}%) • Penuh (${state.thresholds.full}%+)</span>
        <span>Pembaruan otomatis setiap 5 detik</span>
      </div>
      ${state.bins.map((b) => {
        const st = getStatus(b.capacity);
        return `
          <div class="progress-row">
            <div style="min-width:150px;">
              <div style="font-weight:700; font-size:13px;">${b.name}</div>
              <div style="font-size:12px; color:#64748b;">${b.location}</div>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${b.capacity}%; background:${st.color};"></div>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
              <span style="font-weight:700; font-size:13px; color:${st.color};">${b.capacity}%</span>
              <span class="badge ${st.badgeClass}">${st.label}</span>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

function renderStatus() {
  const counts = {
    ALL: state.bins.length,
    NORMAL: state.bins.filter((b) => getStatus(b.capacity).key === 'NORMAL').length,
    WARNING: state.bins.filter((b) => getStatus(b.capacity).key === 'WARNING').length,
    FULL: state.bins.filter((b) => getStatus(b.capacity).key === 'FULL').length,
  };

  const filtered = state.bins.filter((b) => {
    const matchSt = state.statusFilter === 'ALL' || getStatus(b.capacity).key === state.statusFilter;
    const q = state.searchQuery.toLowerCase();
    const matchQ = !q || b.name.toLowerCase().includes(q) || b.location.toLowerCase().includes(q);
    return matchSt && matchQ;
  });

  return `
    <div class="card">
      <div class="toolbar">
        <div class="filter-group">
          <button data-filter="ALL" class="filter-pill pill-all filter-btn">Semua (${counts.ALL})</button>
          <button data-filter="NORMAL" class="filter-pill pill-normal filter-btn">Normal (${counts.NORMAL})</button>
          <button data-filter="WARNING" class="filter-pill pill-warning filter-btn">Hampir Penuh (${counts.WARNING})</button>
          <button data-filter="FULL" class="filter-pill pill-full filter-btn">Penuh (${counts.FULL})</button>
        </div>
        <input id="search-bin" type="text" value="${state.searchQuery}" placeholder="Cari nama tong atau lokasi" style="max-width:240px;" />
      </div>
      <table>
        <thead>
          <tr><th>ID</th><th>NAMA TONG</th><th>LOKASI</th><th>KEPENUHAN</th><th>STATUS</th><th>UPDATE TERAKHIR</th></tr>
        </thead>
        <tbody>
          ${filtered.map((b) => {
            const st = getStatus(b.capacity);
            return `<tr>
              <td>${b.id}</td>
              <td><strong>${b.name}</strong></td>
              <td>${b.location}</td>
              <td>
                <div style="display:flex; align-items:center; gap:8px;">
                  <div class="progress-track" style="max-width:90px; height:8px;">
                    <div class="progress-fill" style="width:${b.capacity}%; background:${st.color};"></div>
                  </div>
                  <strong style="color:${st.color};">${b.capacity}%</strong>
                </div>
              </td>
              <td><span class="badge ${st.badgeClass}">${st.label}</span></td>
              <td style="color:#64748b;">${b.updatedAt}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderNotifikasi() {
  const unread = state.notifications.filter((n) => n.unread).length;
  return `
    <div class="card">
      <div class="toolbar">
        <span class="badge badge-full">${unread} belum dibaca</span>
        <button id="btn-mark-read" class="btn btn-outline">Tandai semua dibaca</button>
      </div>
      <div>
        ${state.notifications.map((n) => `
          <div class="notif-row-card ${n.unread ? 'unread' : ''}">
            <div class="notif-left">
              <div class="notif-dot-icon icon-${n.type}"></div>
              <div>
                <div style="font-size:13px; font-weight:700; color:#1e293b;">${n.title}</div>
                <div style="font-size:12px; color:#64748b; margin-top:2px;">${n.desc}</div>
              </div>
            </div>
            <div class="notif-right">
              <span style="font-size:11px; color:#94a3b8;">${n.time}</span>
              ${n.unread ? '<span class="unread-indicator"></span>' : ''}
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}

function renderRiwayat() {
  const selectedBin = state.bins.find((b) => b.id === state.selectedBinId) || state.bins[0];
  const rows = state.history.filter((h) => h.binId === selectedBin.id);

  return `
    <div class="card" style="padding:14px 18px;">
      <div class="history-filter-bar">
        <select id="history-bin-select" style="max-width:220px;">
          ${state.bins.map((b) => `<option value="${b.id}" ${b.id === selectedBin.id ? 'selected' : ''}>${b.name} - ${b.location}</option>`).join('')}
        </select>
        <input id="history-date-range" type="text" value="12 Nov 2026 - 18 Nov 2026" style="max-width:210px;" />
        <button id="btn-show-history" class="btn btn-primary">Tampilkan</button>
        <button id="btn-export-csv" class="btn btn-outline">Ekspor</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Grafik persentase kepenuhan - ${selectedBin.name}</div>
      <canvas id="historyChart" height="85"></canvas>
    </div>

    <div class="card" style="padding:0; overflow:hidden;">
      <table class="history-table">
        <thead>
          <tr>
            <th style="padding-left:18px;">WAKTU</th>
            <th>TONG</th>
            <th>TINGKAT ISI (CM)</th>
            <th>PERSENTASE</th>
            <th style="padding-right:18px;">STATUS</th>
          </tr>
        </thead>
        <tbody>
          ${
            rows.length
              ? rows.map((r) => {
                  const st = getStatus(r.pct);
                  return `<tr>
                    <td style="padding-left:18px;">${r.time}</td>
                    <td>${r.binName}</td>
                    <td>${r.levelCm}</td>
                    <td><strong style="color:${st.color};">${r.pct}%</strong></td>
                    <td style="padding-right:18px;"><span class="badge ${st.badgeClass}">${st.label}</span></td>
                  </tr>`;
                }).join('')
              : `<tr><td colspan="5" style="text-align:center; padding:18px; color:#64748b;">Belum ada riwayat untuk ${selectedBin.name}. Klik "⚡ Simulasi Kirim Sensor" untuk menambah data.</td></tr>`
          }
        </tbody>
      </table>
    </div>`;
}

function initChart() {
  const ctx = document.getElementById('historyChart');
  if (!ctx || typeof Chart === 'undefined') return;

  if (historyChartInstance) {
    historyChartInstance.destroy();
  }

  const rows = [...state.history.filter((h) => h.binId === state.selectedBinId)].reverse();
  const labels = rows.length ? rows.map((r) => r.time.split(',')[0]) : ['Hari 1', 'Hari 2', 'Hari 3'];
  const values = rows.length ? rows.map((r) => r.pct) : [0, 0, 0];

  historyChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Persentase (%)',
          data: values,
          borderColor: '#16325B',
          backgroundColor: '#16325B',
          borderWidth: 2,
          pointRadius: 3,
          tension: 0.25,
        },
        {
          label: `Ambang Penuh (${state.thresholds.full}%)`,
          data: labels.map(() => state.thresholds.full),
          borderColor: '#dc2626',
          borderDash: [4, 4],
          borderWidth: 1,
          pointRadius: 0,
        },
        {
          label: `Ambang Hampir Penuh (${state.thresholds.warning}%)`,
          data: labels.map(() => state.thresholds.warning),
          borderColor: '#d97706',
          borderDash: [4, 4],
          borderWidth: 1,
          pointRadius: 0,
        },
      ],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        y: { min: 0, max: 100, ticks: { callback: (v) => v + '%' } },
      },
    },
  });
}

function renderDigitalTwin() {
  const bin = state.bins.find((b) => b.id === state.selectedBinId) || state.bins[0];
  const st = getStatus(bin.capacity);
  const helperText = st.key === 'FULL'
    ? `Kapasitas mencapai ${bin.capacity}%. Segera kosongkan tong.`
    : `Kapasitas mencapai ${bin.capacity}%.`;

  return `
    <div class="toolbar">
      <div class="filter-group">
        <span class="badge badge-normal">Normal</span>
        <span class="badge badge-warning">Hampir Penuh</span>
        <span class="badge badge-full">Penuh</span>
      </div>
      <button onclick="render()" class="btn btn-outline">Segarkan Data</button>
    </div>

    <div class="grid-2-equal">
      <div class="card">
        <div class="toolbar">
          <div class="card-title" style="margin:0;">${bin.name} - ${bin.location}</div>
          <span class="badge ${st.badgeClass}">${st.label}</span>
        </div>
        <div class="twin-stage-box">
          <div class="twin-measure-wrap">
            ${renderBin3DSVG(bin.capacity, st.color, 'lg')}
            <div class="twin-thresholds-col">
              <div class="threshold-line-row">
                <span class="threshold-dash"></span>
                <span>Ambang ${state.thresholds.full}%</span>
              </div>
              <div class="threshold-line-row">
                <span class="threshold-dash"></span>
                <span>Ambang ${state.thresholds.warning}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card" style="display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div class="card-title">Detail Kondisi</div>
          <div style="font-size:32px; font-weight:700; color:${st.color};">${bin.capacity}%</div>
          <p style="font-size:12px; color:#64748b; margin-bottom:14px;">${helperText}</p>
          <div class="detail-row"><span style="color:#64748b;">ID Sensor</span><strong>${bin.sensorId}</strong></div>
          <div class="detail-row"><span style="color:#64748b;">Lokasi</span><strong>${bin.location}</strong></div>
          <div class="detail-row"><span style="color:#64748b;">Suhu</span><strong>${bin.temp}°C</strong></div>
          <div class="detail-row"><span style="color:#64748b;">Baterai sensor</span><strong>${bin.battery}%</strong></div>
          <div class="detail-row"><span style="color:#64748b;">Pembaruan terakhir</span><strong>${bin.updatedAt}</strong></div>
        </div>
        <button onclick="dispatchOfficer('${bin.id}')" class="btn btn-primary btn-block" style="margin-top:16px;">Kirim Petugas</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Semua Tong</div>
      <div class="bins-grid-5">
        ${state.bins.slice(0, 5).map((b) => {
          const s = getStatus(b.capacity);
          return `<div onclick="openTwin('${b.id}')" class="bin-mini-card ${b.id === bin.id ? 'selected' : ''}">
            <div class="bin-mini-visual-box">
              ${renderBin3DSVG(b.capacity, s.color, 'sm')}
            </div>
            <div style="font-size:12px; font-weight:700;">${b.name}</div>
            <div style="font-size:11px; color:#64748b;">${b.location}</div>
            <div style="font-weight:700; margin:4px 0; color:${s.color};">${b.capacity}%</div>
            <span class="badge ${s.badgeClass}">${s.label}</span>
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

function renderAmbangBatas() {
  const w = state.thresholds.warning;
  const f = state.thresholds.full;
  const normalWidth = Math.max(0, w);
  const warnWidth = Math.max(0, f - w);
  const fullWidth = Math.max(0, 100 - f);

  return `
    <div class="grid-2-equal">
      <div class="card">
        <div class="card-title">Ambang batas kepenuhan</div>
        <p class="subtitle">Tentukan persentase untuk status Hampir Penuh dan Penuh.</p>

        <div class="grid-2-equal" style="gap:12px;">
          <div class="form-group">
            <label for="th-warn">Batas Hampir Penuh (%)</label>
            <input id="th-warn" type="number" min="1" max="99" value="${w}" />
          </div>
          <div class="form-group">
            <label for="th-full">Batas Penuh (%)</label>
            <input id="th-full" type="number" min="2" max="100" value="${f}" />
          </div>
        </div>

        <div style="margin-top:8px;">
          <div style="font-size:12px; font-weight:600; color:#475569;">Pratinjau status</div>
          <div class="preview-bar">
            <div style="width:${normalWidth}%; background:#16a34a;"></div>
            <div style="width:${warnWidth}%; background:#d97706;"></div>
            <div style="width:${fullWidth}%; background:#dc2626;"></div>
          </div>
          <div class="preview-labels">
            <span>0%</span>
            <span>${w}%</span>
            <span>${f}%</span>
            <span>100%</span>
          </div>
        </div>

        <div style="margin-top:16px; font-size:11px; color:#64748b;">
          <strong>Catatan</strong><br />
          Perubahan berlaku untuk semua tong sampah. Notifikasi dikirim ke petugas saat status Penuh.
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px;">
          <button id="btn-reset-th" class="btn btn-outline">Batalkan</button>
          <button id="btn-save-th" class="btn btn-primary">Simpan</button>
        </div>
      </div>

      <div class="card status-summary-card">
        <div class="card-title" style="margin:0;">Status saat ini</div>
        <div class="status-summary-box" style="background:#f0fdf4; border-color:#bbf7d0;">
          <div style="font-weight:700; color:#16a34a;">Normal</div>
          <div style="color:#475569;">Kurang dari ${w}%</div>
        </div>
        <div class="status-summary-box" style="background:#fffbeb; border-color:#fde68a;">
          <div style="font-weight:700; color:#d97706;">Hampir Penuh</div>
          <div style="color:#475569;">${w}% sampai ${f - 1}%</div>
        </div>
        <div class="status-summary-box" style="background:#fef2f2; border-color:#fecaca;">
          <div style="font-weight:700; color:#dc2626;">Penuh</div>
          <div style="color:#475569;">${f}% atau lebih</div>
        </div>
      </div>
    </div>`;
}

function renderKelolaData() {
  return `
    <div class="grid-3-2">
      <div class="card">
        <div class="card-title">Daftar Tong Sampah</div>
        <table>
          <thead>
            <tr><th>ID</th><th>NAMA TONG</th><th>LOKASI</th><th>TINGGI</th><th>AKSI</th></tr>
          </thead>
          <tbody>
            ${state.bins.map((b) => `<tr>
              <td>${b.id}</td>
              <td><strong>${b.name}</strong></td>
              <td>${b.location}</td>
              <td>${b.heightCm} cm</td>
              <td><button onclick="deleteBin('${b.id}')" class="btn btn-danger-soft">Hapus</button></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <form id="add-bin-form" class="card">
        <div class="card-title">Tambah Tong</div>
        <div class="form-group">
          <label for="new-bin-name">Nama Tong</label>
          <input id="new-bin-name" required placeholder="Contoh: Tong 09" />
        </div>
        <div class="form-group">
          <label for="new-bin-loc">Lokasi</label>
          <input id="new-bin-loc" required placeholder="Contoh: Gedung A" />
        </div>
        <div class="form-group">
          <label for="new-bin-h">Tinggi Tong (cm)</label>
          <input id="new-bin-h" type="number" value="100" required />
        </div>
        <button type="submit" class="btn btn-primary btn-block">Simpan</button>
      </form>
    </div>`;
}

window.openTwin = (id) => {
  state.selectedBinId = id;
  state.activeTab = 'digital-twin';
  render();
};

window.deleteBin = (id) => {
  state.bins = state.bins.filter((b) => b.id !== id);
  if (state.selectedBinId === id && state.bins[0]) {
    state.selectedBinId = state.bins[0].id;
  }
  render();
};

window.dispatchOfficer = (id) => {
  const bin = state.bins.find((b) => b.id === id);
  if (bin) {
    alert(`Petugas kebersihan dikirim ke ${bin.name} (${bin.location})!`);
  }
};

function simulateSensorPayload(binId, capacity) {
  const bin = state.bins.find((b) => b.id === binId);
  if (!bin) return;
  bin.capacity = capacity;
  bin.updatedAt = new Date().toTimeString().slice(0, 5) + ' WIB';

  state.history.unshift({
    time: 'Baru saja',
    binId: bin.id,
    binName: bin.name,
    levelCm: capacity,
    pct: capacity
  });

  const st = getStatus(capacity);
  if (st.key === 'FULL' || st.key === 'WARNING') {
    state.notifications.unshift({
      id: Date.now(),
      type: st.key === 'FULL' ? 'full' : 'warning',
      title: `${bin.name} ${st.label.toLowerCase()} - ${bin.location}`,
      desc: `Kapasitas mencapai ${capacity}%.`,
      time: bin.updatedAt,
      unread: true
    });
  }
  render();
}

function bindEvents() {
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.onclick = () => {
      state.statusFilter = btn.dataset.filter;
      render();
    };
  });

  const searchEl = document.getElementById('search-bin');
  if (searchEl) {
    searchEl.oninput = (e) => {
      state.searchQuery = e.target.value;
      render();
    };
  }

  const markRead = document.getElementById('btn-mark-read');
  if (markRead) {
    markRead.onclick = () => {
      state.notifications.forEach((n) => (n.unread = false));
      render();
    };
  }

  const histSel = document.getElementById('history-bin-select');
  if (histSel) {
    histSel.onchange = (e) => {
      state.selectedBinId = e.target.value;
      render();
    };
  }

  const showHist = document.getElementById('btn-show-history');
  if (showHist) {
    showHist.onclick = () => render();
  }

  const expBtn = document.getElementById('btn-export-csv');
  if (expBtn) {
    expBtn.onclick = () => {
      const csv = 'Waktu,Tong,TingkatCm,Persentase\n' +
        state.history.map((h) => `${h.time},${h.binName},${h.levelCm},${h.pct}`).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'riwayat-monitoring.csv';
      a.click();
    };
  }

  const saveTh = document.getElementById('btn-save-th');
  if (saveTh) {
    saveTh.onclick = () => {
      const w = Number(document.getElementById('th-warn').value);
      const f = Number(document.getElementById('th-full').value);
      if (w >= f) return alert('Batas Hampir Penuh harus lebih kecil dari Batas Penuh.');
      state.thresholds = { warning: w, full: f };
      alert('Ambang batas berhasil disimpan.');
      render();
    };
  }

  const resetTh = document.getElementById('btn-reset-th');
  if (resetTh) resetTh.onclick = () => render();

  const addForm = document.getElementById('add-bin-form');
  if (addForm) {
    addForm.onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById('new-bin-name').value.trim();
      const location = document.getElementById('new-bin-loc').value.trim();
      const heightCm = Number(document.getElementById('new-bin-h').value);
      state.bins.push({
        id: 'T-0' + (state.bins.length + 1),
        name,
        location,
        heightCm,
        capacity: 10,
        sensorId: 'SN-0' + (state.bins.length + 10),
        temp: 29,
        battery: 100,
        updatedAt: 'Baru saja'
      });
      render();
    };
  }
}

document.getElementById('login-form').onsubmit = (e) => {
  e.preventDefault();
  const username = document.getElementById('login-user').value.trim();
  const role = document.getElementById('login-role').value;
  state.user = { username, role };

  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-view').classList.remove('hidden');
  document.getElementById('user-name').textContent = username;
  document.getElementById('role-badge').textContent = role === 'admin' ? 'Admin' : 'Petugas Kebersihan';
  document.getElementById('user-role-label').textContent = role === 'admin' ? 'Admin' : 'Petugas Kebersihan';
  document.getElementById('user-avatar').textContent = (username[0] || 'U').toUpperCase();
  render();
};

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.onclick = () => {
    state.activeTab = btn.dataset.tab;
    render();
  };
});

document.getElementById('btn-sim-sensor').onclick = () => {
  const randomBin = state.bins[Math.floor(Math.random() * state.bins.length)];
  const randomCap = Math.floor(Math.random() * 101);
  simulateSensorPayload(randomBin.id, randomCap);
};

document.getElementById('btn-logout').onclick = () => {
  state.user = null;
  document.getElementById('app-view').classList.add('hidden');
  document.getElementById('login-view').classList.remove('hidden');
};