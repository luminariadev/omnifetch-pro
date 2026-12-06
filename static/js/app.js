/**
 * OmniFetch PRO — Universal Video Downloader & HLS Muxer
 * Frontend Application Engine (Liquid Glass Edition)
 */

const state = {
  currentTab: 'universal-downloader',
  activeItem: null,
  collectionItems: [],
  queue: JSON.parse(localStorage.getItem('omnifetch_queue') || '[]'),
  history: JSON.parse(localStorage.getItem('omnifetch_history') || '[]'),
  settings: {
    dohProvider: localStorage.getItem('omnifetch_doh_provider') || 'google',
    customDoh: localStorage.getItem('omnifetch_custom_doh') || '',
    downloadFolder: localStorage.getItem('omnifetch_folder') || 'D:\\Rizkia\\Project Software\\Video Downloader\\Downloads',
    threads: parseInt(localStorage.getItem('omnifetch_threads') || '8', 10),
    useDoh: localStorage.getItem('omnifetch_doh_active') !== 'false'
  },
  cookies: {
    active: false,
    total_cookies: 0,
    domains: []
  }
};

const dom = {
  navTabs: document.querySelectorAll('.nav-tab'),
  viewContainers: document.querySelectorAll('.view-container'),
  globalSearch: document.getElementById('globalSearch'),

  // Universal Downloader
  formSingleAnalyze: document.getElementById('formSingleAnalyze'),
  urlInput: document.getElementById('urlInput'),
  btnPasteUrl: document.getElementById('btnPasteUrl'),
  btnAnalyze: document.getElementById('btnAnalyze'),
  analyzeBtnText: document.getElementById('analyzeBtnText'),
  btnToggleBatch: document.getElementById('btnToggleBatch'),
  batchPanel: document.getElementById('batchPanel'),
  btnCloseBatch: document.getElementById('btnCloseBatch'),
  batchUrlsInput: document.getElementById('batchUrlsInput'),
  btnStartBatchAnalyze: document.getElementById('btnStartBatchAnalyze'),
  chkBatchIncludeImages: document.getElementById('chkBatchIncludeImages'),

  // Studio Preview & Actions
  studioVideoPlayer: document.getElementById('studioVideoPlayer'),
  studioThumbnailImg: document.getElementById('studioThumbnailImg'),
  studioPlayOverlay: document.getElementById('studioPlayOverlay'),
  badgeWatermark: document.getElementById('badgeWatermark'),
  studioDuration: document.getElementById('studioDuration'),
  studioResolution: document.getElementById('studioResolution'),
  studioPlatformTag: document.getElementById('studioPlatformTag'),
  studioTitle: document.getElementById('studioTitle'),
  studioAuthor: document.getElementById('studioAuthor'),
  studioSize: document.getElementById('studioSize'),
  labelDownloadFolder: document.getElementById('labelDownloadFolder'),
  chkUseDohStudio: document.getElementById('chkUseDohStudio'),
  btnFetchAndDownload: document.getElementById('btnFetchAndDownload'),
  btnDownloadSizeBadge: document.getElementById('btnDownloadSizeBadge'),
  btnAddToQueueStudio: document.getElementById('btnAddToQueueStudio'),
  btnBrowserDownloadStudio: document.getElementById('btnBrowserDownloadStudio'),

  // Collection & Recent Table
  collectionSection: document.getElementById('collectionSection'),
  collectionTitle: document.getElementById('collectionTitle'),
  collectionGrid: document.getElementById('collectionGrid'),
  btnDownloadAllCollection: document.getElementById('btnDownloadAllCollection'),
  recentTableBody: document.getElementById('recentTableBody'),
  historyCounterBadge: document.getElementById('historyCounterBadge'),

  // Metal Cookie Card & Overview
  overviewDohText: document.getElementById('overviewDohText'),
  overviewCookieText: document.getElementById('overviewCookieText'),
  metalCookieSubtitle: document.getElementById('metalCookieSubtitle'),
  metalCookieCta: document.getElementById('metalCookieCta'),
  metalCookieStateBadge: document.getElementById('metalCookieStateBadge'),

  // HLS Stream Muxer
  hlsUrlInput: document.getElementById('hlsUrlInput'),
  btnInspectHls: document.getElementById('btnInspectHls'),
  btnInspectHlsText: document.getElementById('btnInspectHlsText'),
  hlsStreamsCountBadge: document.getElementById('hlsStreamsCountBadge'),
  hlsStreamVariantsList: document.getElementById('hlsStreamVariantsList'),
  btnRunHlsMux: document.getElementById('btnRunHlsMux'),
  btnRunHlsMuxText: document.getElementById('btnRunHlsMuxText'),

  // Queue & Downloads
  queueCardsContainer: document.getElementById('queueCardsContainer'),
  queueSearchInput: document.getElementById('queueSearchInput'),
  queueFilterChips: document.getElementById('queueFilterChips'),
  btnPauseAllQueue: document.getElementById('btnPauseAllQueue'),
  btnResumeAllQueue: document.getElementById('btnResumeAllQueue'),
  btnClearCompletedQueue: document.getElementById('btnClearCompletedQueue'),
  badgeQueueCount: document.getElementById('badgeQueueCount'),
  metricActiveTasks: document.getElementById('metricActiveTasks'),
  metricCompletedCount: document.getElementById('metricCompletedCount'),

  // Network & DoH Settings
  customDohInput: document.getElementById('customDohInput'),
  dohLatencyLabel: document.getElementById('dohLatencyLabel'),
  dohBenchmarkResult: document.getElementById('dohBenchmarkResult'),
  btnTestDoh: document.getElementById('btnTestDoh'),
  btnTestDohText: document.getElementById('btnTestDohText'),
  threadSlider: document.getElementById('threadSlider'),
  threadValueBadge: document.getElementById('threadValueBadge'),
  inputDownloadFolder: document.getElementById('inputDownloadFolder'),
  btnPurgeCache: document.getElementById('btnPurgeCache'),
  btnSaveAllSettings: document.getElementById('btnSaveAllSettings'),

  // Cookies
  cookieStatusBadge: document.getElementById('cookieStatusBadge'),
  cookieStatusDot: document.getElementById('cookieStatusDot'),
  cookieDetailsTitle: document.getElementById('cookieDetailsTitle'),
  cookieSizeText: document.getElementById('cookieSizeText'),
  cookieDomainsStrip: document.getElementById('cookieDomainsStrip'),
  btnBrowseCookieFile: document.getElementById('btnBrowseCookieFile'),
  cookieFileInput: document.getElementById('cookieFileInput'),
  btnToggleCookiePaste: document.getElementById('btnToggleCookiePaste'),
  cookiePasteContainer: document.getElementById('cookiePasteContainer'),
  cookieTextInput: document.getElementById('cookieTextInput'),
  btnSaveCookieText: document.getElementById('btnSaveCookieText'),
  btnDeleteCookies: document.getElementById('btnDeleteCookies'),
  topCookiePill: document.getElementById('topCookiePill'),
  topCookieDot: document.getElementById('topCookieDot'),
  topCookieText: document.getElementById('topCookieText'),
  topDohBadge: document.getElementById('topDohBadge'),

  // Preview Modal
  previewModal: document.getElementById('previewModal'),
  previewModalTitle: document.getElementById('previewModalTitle'),
  previewModalSubtitle: document.getElementById('previewModalSubtitle'),
  previewModalDetails: document.getElementById('previewModalDetails'),
  modalVideoPlayer: document.getElementById('modalVideoPlayer'),
  modalImagePlayer: document.getElementById('modalImagePlayer'),
  btnClosePreviewModal: document.getElementById('btnClosePreviewModal'),
  btnModalSaveLocal: document.getElementById('btnModalSaveLocal'),

  // Toast
  toast: document.getElementById('toast')
};

// ===================================================================
// DYNAMIC SVG POSTER FALLBACK (100% Guaranteed Thumbnail Visuals)
// ===================================================================
function getPlatformFallbackPoster(platform = 'OmniFetch', title = 'High-Definition Media Stream') {
  const p = (platform || '').toLowerCase();
  let grad1 = '#635bff';
  let grad2 = '#4f46e5';
  let iconText = '🎬';

  if (p.includes('tiktok')) {
    grad1 = '#06b6d4';
    grad2 = '#ec4899';
    iconText = '🎵';
  } else if (p.includes('instagram')) {
    grad1 = '#f59e0b';
    grad2 = '#db2777';
    iconText = '📸';
  } else if (p.includes('facebook')) {
    grad1 = '#3b82f6';
    grad2 = '#1d4ed8';
    iconText = '▶';
  } else if (p.includes('whatsapp')) {
    grad1 = '#10b981';
    grad2 = '#047857';
    iconText = '💬';
  } else if (p.includes('hls') || p.includes('stream')) {
    grad1 = '#8b5cf6';
    grad2 = '#0ea5e9';
    iconText = '📡';
  }

  const cleanTitle = escapeXml((title || 'OmniFetch Media Preview').slice(0, 34));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="100%" height="100%">
    <rect width="640" height="360" fill="#1e1b38"/>
    <circle cx="180" cy="120" r="150" fill="${grad1}" opacity="0.38"/>
    <circle cx="480" cy="240" r="140" fill="${grad2}" opacity="0.38"/>
    <circle cx="320" cy="155" r="38" fill="rgba(255,255,255,0.92)"/>
    <polygon points="313,141 335,155 313,169" fill="${grad2}"/>
    <text x="320" y="232" font-family="Plus Jakarta Sans, sans-serif" font-size="18" font-weight="700" fill="#ffffff" text-anchor="middle">${cleanTitle}</text>
    <text x="320" y="262" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#c7d2fe" text-anchor="middle">${escapeXml(platform.toUpperCase())} ${iconText}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function resolveThumbnailUrl(thumbUrl, platform, title) {
  if (!thumbUrl) return getPlatformFallbackPoster(platform, title);
  if (thumbUrl.startsWith('data:image/')) return thumbUrl;
  if (thumbUrl.startsWith('http://') || thumbUrl.startsWith('https://')) {
    return `/api/proxy-thumbnail?url=${encodeURIComponent(thumbUrl)}`;
  }
  return thumbUrl;
}

function escapeXml(unsafe) {
  return String(unsafe || '').replace(/[<>&'"]/g, c => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;'
  }[c] || c));
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>'"]/g, tag => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[tag] || tag));
}

// ===================================================================
// INITIALIZATION
// ===================================================================
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initUniversalDownloader();
  initHlsMuxer();
  initQueueManager();
  initSettingsAndCookies();
  initPreviewModal();
  initGlobalSearch();
  renderRecentTable();
  checkCookieStatus();
  updateQueueBadges();

  if (dom.labelDownloadFolder) {
    dom.labelDownloadFolder.textContent = state.settings.downloadFolder;
  }
  if (dom.inputDownloadFolder) {
    dom.inputDownloadFolder.value = state.settings.downloadFolder;
  }
  if (dom.chkUseDohStudio) {
    dom.chkUseDohStudio.checked = state.settings.useDoh;
  }
  if (dom.studioThumbnailImg) {
    dom.studioThumbnailImg.src = getPlatformFallbackPoster('OmniFetch PRO', 'Siap Mengunduh Media HD');
  }
});

// ===================================================================
// NAVIGATION & DRAWER
// ===================================================================
function initNavigation() {
  dom.navTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(tab.dataset.target);
    });
  });
}

function switchTab(tabId) {
  state.currentTab = tabId;

  dom.navTabs.forEach(tab => {
    if (tab.dataset.target === tabId) {
      tab.classList.add('nav-pill-active', 'font-semibold');
      tab.classList.remove('glass-pill', 'text-slate-700', 'font-medium');
    } else {
      tab.classList.remove('nav-pill-active', 'font-semibold');
      tab.classList.add('glass-pill', 'text-slate-700', 'font-medium');
    }
  });

  dom.viewContainers.forEach(container => {
    if (container.id === `view-${tabId}`) {
      container.classList.add('active');
    } else {
      container.classList.remove('active');
    }
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMenuDrawer() {
  const drawer = document.getElementById('menuDrawer');
  const overlay = document.getElementById('drawerOverlay');
  if (!drawer || !overlay) return;
  const isClosed = drawer.classList.contains('translate-x-full');
  if (isClosed) {
    drawer.classList.remove('translate-x-full');
    overlay.classList.remove('hidden');
  } else {
    drawer.classList.add('translate-x-full');
    overlay.classList.add('hidden');
  }
}

function initGlobalSearch() {
  if (!dom.globalSearch) return;
  dom.globalSearch.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    document.querySelectorAll('.activity-row').forEach(row => {
      row.style.display = row.innerText.toLowerCase().includes(q) ? '' : 'none';
    });
    if (state.currentTab === 'queue-downloads') {
      renderQueueCards(q);
    }
  });
}

function clearGlobalSearch() {
  if (dom.globalSearch) dom.globalSearch.value = '';
  document.querySelectorAll('.activity-row').forEach(row => {
    row.style.display = '';
  });
  if (state.currentTab === 'queue-downloads') renderQueueCards('');
  showToast('Filter pencarian dibersihkan', 'info');
}

// ===================================================================
// UNIVERSAL DOWNLOADER LOGIC
// ===================================================================
function initUniversalDownloader() {
  document.querySelectorAll('.preset-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const sampleUrl = chip.dataset.sample;
      dom.urlInput.value = sampleUrl;
      dom.urlInput.focus();
      showToast('Tautan contoh dimuat. Klik Analyze untuk mulai.', 'info');
    });
  });

  if (dom.btnPasteUrl) {
    dom.btnPasteUrl.addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          dom.urlInput.value = text.trim();
          showToast('Tautan ditempel dari clipboard!', 'success');
        }
      } catch {
        dom.urlInput.focus();
        showToast('Gunakan Ctrl+V untuk menempel URL.', 'info');
      }
    });
  }

  if (dom.btnToggleBatch) {
    dom.btnToggleBatch.addEventListener('click', () => {
      dom.batchPanel.classList.toggle('hidden');
      dom.batchPanel.classList.toggle('flex');
    });
  }

  if (dom.btnCloseBatch) {
    dom.btnCloseBatch.addEventListener('click', () => {
      dom.batchPanel.classList.add('hidden');
      dom.batchPanel.classList.remove('flex');
    });
  }

  if (dom.chkUseDohStudio) {
    dom.chkUseDohStudio.addEventListener('change', (e) => {
      state.settings.useDoh = e.target.checked;
      localStorage.setItem('omnifetch_doh_active', String(state.settings.useDoh));
    });
  }

  dom.formSingleAnalyze.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = dom.urlInput.value.trim();
    if (!url) return;

    setButtonLoading(dom.btnAnalyze, dom.analyzeBtnText, true, 'Analyzing...');

    try {
      const res = await fetch('/api/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          use_doh: state.settings.useDoh,
          include_images: true
        })
      });

      const data = await res.json();
      setButtonLoading(dom.btnAnalyze, dom.analyzeBtnText, false, 'Analyze');

      if (!data.success || !data.items || data.items.length === 0) {
        showToast(data.error || 'Gagal mengekstrak media dari tautan ini.', 'error');
        return;
      }

      state.activeItem = data.items[0];
      populateMediaStudioCard(data.items[0], data.platform);

      if (data.items.length > 1) {
        state.collectionItems = data.items;
        renderCollectionGrid(data.items);
        dom.collectionTitle.textContent = `Koleksi Terdeteksi (${data.items.length} Media)`;
        dom.collectionSection.classList.remove('hidden');
        dom.collectionSection.classList.add('flex');
      } else {
        dom.collectionSection.classList.add('hidden');
        dom.collectionSection.classList.remove('flex');
      }

      addToHistory({
        title: data.items[0].title,
        platform: data.platform,
        size: data.items[0].size_human || 'Direct',
        duration: data.items[0].duration || '00:30',
        thumbnail: data.items[0].thumbnail,
        url: data.items[0].url,
        referer: data.items[0].referer,
        source_page: url,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });

      showToast(`Media dari ${data.platform} siap diunduh!`, 'success');
    } catch (err) {
      setButtonLoading(dom.btnAnalyze, dom.analyzeBtnText, false, 'Analyze');
      showToast(`Kesalahan jaringan: ${err.message}`, 'error');
    }
  });

  dom.btnStartBatchAnalyze.addEventListener('click', async () => {
    const raw = dom.batchUrlsInput.value.trim();
    if (!raw) {
      showToast('Masukkan minimal satu tautan.', 'info');
      return;
    }
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) return;

    dom.btnStartBatchAnalyze.disabled = true;
    dom.btnStartBatchAnalyze.textContent = `Memproses (${lines.length})...`;

    try {
      const res = await fetch('/api/batch-inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          urls: lines,
          use_doh: state.settings.useDoh,
          include_images: dom.chkBatchIncludeImages.checked
        })
      });

      const list = await res.json();
      dom.btnStartBatchAnalyze.disabled = false;
      dom.btnStartBatchAnalyze.textContent = 'Proses Semua Link';

      const allItems = [];
      list.forEach(r => {
        if (r.success && r.items) allItems.push(...r.items);
      });

      if (allItems.length === 0) {
        showToast('Tidak ada media ditemukan dari batch.', 'error');
        return;
      }

      state.collectionItems = allItems;
      renderCollectionGrid(allItems);
      dom.collectionTitle.textContent = `Batch Selesai (${allItems.length} Media)`;
      dom.collectionSection.classList.remove('hidden');
      dom.collectionSection.classList.add('flex');
      dom.batchPanel.classList.add('hidden');
      dom.batchPanel.classList.remove('flex');
      showToast(`Ditemukan ${allItems.length} media!`, 'success');
    } catch (err) {
      dom.btnStartBatchAnalyze.disabled = false;
      dom.btnStartBatchAnalyze.textContent = 'Proses Semua Link';
      showToast(`Kesalahan batch: ${err.message}`, 'error');
    }
  });

  dom.btnFetchAndDownload.addEventListener('click', () => {
    if (!state.activeItem) {
      showToast('Analisis tautan media terlebih dahulu.', 'info');
      return;
    }
    saveItemToLocal(state.activeItem);
  });

  dom.btnAddToQueueStudio.addEventListener('click', () => {
    if (!state.activeItem) {
      showToast('Analisis tautan media terlebih dahulu.', 'info');
      return;
    }
    addToQueue(state.activeItem);
    showToast('Media ditambahkan ke Queue!', 'success');
  });

  dom.btnBrowserDownloadStudio.addEventListener('click', () => {
    if (!state.activeItem) {
      showToast('Analisis tautan media terlebih dahulu.', 'info');
      return;
    }
    triggerBrowserDownload(state.activeItem);
  });

  dom.studioPlayOverlay.addEventListener('click', () => {
    if (state.activeItem) {
      playMediaInStudio(state.activeItem);
    } else {
      showToast('Tempel URL dan klik Analyze untuk memutar preview.', 'info');
    }
  });

  document.querySelectorAll('.pipeline-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.pipeline-tab').forEach(t => {
        t.classList.remove('active', 'bg-indigo-600', 'text-white', 'font-semibold');
        t.classList.add('glass-pill', 'text-slate-700', 'font-medium');
      });
      tab.classList.add('active', 'bg-indigo-600', 'text-white', 'font-semibold');
      tab.classList.remove('glass-pill', 'text-slate-700', 'font-medium');
      showToast(`Format dipilih: ${tab.textContent.trim()}`, 'info');
    });
  });

  dom.btnDownloadAllCollection.addEventListener('click', async () => {
    if (!state.collectionItems || state.collectionItems.length === 0) return;
    showToast(`Mengunduh ${state.collectionItems.length} media...`, 'info');
    for (const item of state.collectionItems) {
      await saveItemToLocal(item, false);
    }
    showToast('Semua koleksi berhasil diunduh!', 'success');
  });
}

function populateMediaStudioCard(item, platform) {
  dom.studioTitle.textContent = item.title;
  dom.studioPlatformTag.textContent = platform || 'Stream';
  dom.studioAuthor.textContent = item.extractor || 'OmniFetch';
  dom.studioSize.textContent = item.size_human || 'Direct Stream';
  dom.btnDownloadSizeBadge.textContent = `${item.size_human || 'Download'} ›`;
  dom.studioDuration.textContent = item.duration || '00:30';
  dom.studioResolution.textContent = item.quality || 'HD';

  if ((platform || '').toLowerCase().includes('tiktok')) {
    dom.badgeWatermark.classList.remove('hidden');
    dom.badgeWatermark.classList.add('inline-flex');
  } else {
    dom.badgeWatermark.classList.add('hidden');
    dom.badgeWatermark.classList.remove('inline-flex');
  }

  const finalThumbSrc = resolveThumbnailUrl(item.thumbnail, platform, item.title);
  dom.studioThumbnailImg.onerror = () => {
    dom.studioThumbnailImg.src = getPlatformFallbackPoster(platform, item.title);
  };
  dom.studioThumbnailImg.src = finalThumbSrc;
  dom.studioThumbnailImg.classList.remove('hidden');
  dom.studioVideoPlayer.classList.add('hidden');
  dom.studioVideoPlayer.pause();
  dom.studioPlayOverlay.classList.remove('hidden');
}

function playMediaInStudio(item) {
  if (item.media_type === 'image') {
    openPreviewModal(item);
    return;
  }
  const previewSrc = `/api/preview?url=${encodeURIComponent(item.url)}&referer=${encodeURIComponent(item.referer || '')}&doh=${state.settings.useDoh}`;
  dom.studioThumbnailImg.classList.add('hidden');
  dom.studioPlayOverlay.classList.add('hidden');
  dom.studioVideoPlayer.classList.remove('hidden');
  dom.studioVideoPlayer.src = previewSrc;
  dom.studioVideoPlayer.load();
  dom.studioVideoPlayer.play().catch(() => {});
}

function renderCollectionGrid(items) {
  dom.collectionGrid.innerHTML = '';
  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'glass-panel rounded-[22px] p-3.5 flex flex-col justify-between gap-2.5';
    const thumbUrl = resolveThumbnailUrl(item.thumbnail, item.extractor, item.title);

    card.innerHTML = `
      <div class="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-900 group cursor-pointer">
        <img
          src="${thumbUrl}"
          class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          alt="Media"
          referrerpolicy="no-referrer"
          onerror="this.onerror=null; this.src=getPlatformFallbackPoster('${escapeXml(item.extractor)}', '${escapeXml(item.title)}')"
        />
        <span class="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-mono">
          ${escapeHtml((item.format || 'mp4').toUpperCase())}
        </span>
      </div>
      <div class="min-w-0">
        <h4 class="text-xs font-bold text-slate-900 truncate" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h4>
        <p class="text-[11px] text-slate-500 mt-0.5">${item.size_human || 'Direct'} • ${escapeHtml(item.extractor || 'Media')}</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" class="btn-item-save nav-pill-active flex-1 py-1.5 rounded-full text-xs font-semibold">Simpan</button>
        <button type="button" class="btn-item-queue glass-pill px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 hover:bg-white">+ Queue</button>
      </div>
    `;

    card.querySelector('.relative').addEventListener('click', () => openPreviewModal(item));
    card.querySelector('.btn-item-save').addEventListener('click', () => saveItemToLocal(item));
    card.querySelector('.btn-item-queue').addEventListener('click', () => {
      addToQueue(item);
      showToast('Ditambahkan ke Queue!', 'success');
    });

    dom.collectionGrid.appendChild(card);
  });
}

function renderRecentTable() {
  if (!dom.recentTableBody) return;
  dom.recentTableBody.innerHTML = '';

  const rows = state.history.slice(0, 5);
  dom.historyCounterBadge.textContent = `${rows.length} Items`;

  if (rows.length === 0) {
    dom.recentTableBody.innerHTML = `
      <tr>
        <td colspan="4" class="py-6 text-center text-xs text-slate-500">
          Belum ada riwayat unduhan. Tempel tautan di atas untuk memulai.
        </td>
      </tr>
    `;
    return;
  }

  rows.forEach(item => {
    const tr = document.createElement('tr');
    tr.className = 'activity-row hover:bg-white/40 transition';
    const thumb = resolveThumbnailUrl(item.thumbnail, item.platform, item.title);

    tr.innerHTML = `
      <td class="py-2.5 pr-2">
        <div class="flex items-center gap-2.5 min-w-0 max-w-[230px]">
          <img src="${thumb}" class="w-9 h-9 rounded-xl object-cover shrink-0 bg-slate-200" referrerpolicy="no-referrer"
            onerror="this.onerror=null; this.src=getPlatformFallbackPoster('${escapeXml(item.platform)}', '${escapeXml(item.title)}')" />
          <span class="font-semibold text-slate-800 truncate">${escapeHtml(item.title)}</span>
        </div>
      </td>
      <td class="py-2.5">
        <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold">${escapeHtml(item.platform || 'Media')}</span>
      </td>
      <td class="py-2.5 text-slate-600 font-mono text-xs">${escapeHtml(item.size || 'Direct')}</td>
      <td class="py-2.5 text-right">
        <button type="button" class="btn-reanalyze px-3 py-1 rounded-full glass-pill text-[11px] font-semibold text-slate-700 hover:bg-white transition">Load</button>
      </td>
    `;

    tr.querySelector('.btn-reanalyze').addEventListener('click', () => {
      dom.urlInput.value = item.source_page || item.url;
      dom.formSingleAnalyze.dispatchEvent(new Event('submit'));
    });

    dom.recentTableBody.appendChild(tr);
  });
}

// ===================================================================
// HLS STREAM MUXER LOGIC
// ===================================================================
function initHlsMuxer() {
  renderHlsVariants([
    { label: 'Stream #0 · Video 1080p @ 60fps', resolution: '1920x1080', bandwidth_kbps: 4800, codecs: 'avc1.64002a' },
    { label: 'Stream #1 · Video 720p @ 30fps', resolution: '1280x720', bandwidth_kbps: 2400, codecs: 'avc1.4d401f' },
    { label: 'Stream #2 · Audio Track AAC', resolution: 'Stereo', bandwidth_kbps: 192, codecs: 'mp4a.40.2' }
  ]);

  dom.btnInspectHls.addEventListener('click', async () => {
    const url = dom.hlsUrlInput.value.trim();
    if (!url) return;

    setButtonLoading(dom.btnInspectHls, dom.btnInspectHlsText, true, 'Inspecting...');

    try {
      const res = await fetch('/api/hls/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, use_doh: state.settings.useDoh })
      });
      const data = await res.json();
      setButtonLoading(dom.btnInspectHls, dom.btnInspectHlsText, false, 'Inspect Stream');

      if (!data.success) {
        showToast(data.error || 'Gagal memparsing manifest HLS.', 'error');
        return;
      }

      dom.hlsStreamsCountBadge.textContent = `${data.total_streams} Streams`;
      renderHlsVariants(data.streams);
      showToast(`Ditemukan ${data.total_streams} varian stream!`, 'success');
    } catch (err) {
      setButtonLoading(dom.btnInspectHls, dom.btnInspectHlsText, false, 'Inspect Stream');
      showToast(`Error HLS: ${err.message}`, 'error');
    }
  });

  document.querySelectorAll('.container-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.container-choice').forEach(b => {
        b.classList.remove('active', 'nav-pill-active', 'font-bold');
        b.classList.add('glass-pill', 'text-slate-700', 'font-semibold');
      });
      btn.classList.add('active', 'nav-pill-active', 'font-bold');
      btn.classList.remove('glass-pill', 'text-slate-700', 'font-semibold');
    });
  });

  document.querySelectorAll('.codec-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.codec-choice').forEach(b => {
        b.classList.remove('active', 'bg-indigo-50', 'border', 'border-indigo-300', 'text-indigo-900', 'font-bold');
        b.classList.add('glass-pill', 'text-slate-700', 'font-semibold');
      });
      btn.classList.add('active', 'bg-indigo-50', 'border', 'border-indigo-300', 'text-indigo-900', 'font-bold');
      btn.classList.remove('glass-pill', 'text-slate-700', 'font-semibold');
    });
  });

  dom.btnRunHlsMux.addEventListener('click', async () => {
    const url = dom.hlsUrlInput.value.trim();
    if (!url) {
      showToast('Masukkan URL HLS (.m3u8) terlebih dahulu.', 'info');
      return;
    }
    const containerBtn = document.querySelector('.container-choice.active');
    const codecBtn = document.querySelector('.codec-choice.active');
    const container = containerBtn ? containerBtn.dataset.val : 'mp4';
    const codec = codecBtn ? codecBtn.dataset.val : 'copy';

    setButtonLoading(dom.btnRunHlsMux, dom.btnRunHlsMuxText, true, 'Muxing...');
    showToast('FFmpeg mulai memproses muxing HLS...', 'info');

    try {
      const res = await fetch('/api/hls/mux', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, output_format: container, video_mode: codec })
      });
      const data = await res.json();
      setButtonLoading(dom.btnRunHlsMux, dom.btnRunHlsMuxText, false, 'Start FFmpeg Muxing');

      if (data.success) {
        showToast(`Muxing Selesai (${data.size_mb} MB): ${data.filename}`, 'success');
        addToHistory({
          title: data.filename,
          platform: 'HLS Muxer',
          size: `${data.size_mb} MB`,
          duration: 'HLS',
          thumbnail: getPlatformFallbackPoster('HLS Live', data.filename),
          url,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      } else {
        showToast(`Gagal muxing: ${data.detail || data.error}`, 'error');
      }
    } catch (err) {
      setButtonLoading(dom.btnRunHlsMux, dom.btnRunHlsMuxText, false, 'Start FFmpeg Muxing');
      showToast(`Error muxing: ${err.message}`, 'error');
    }
  });
}

function renderHlsVariants(streams) {
  if (!streams || streams.length === 0) return;
  dom.hlsStreamVariantsList.innerHTML = '';

  streams.forEach((s, idx) => {
    const row = document.createElement('div');
    const isSelected = idx === 0;
    row.className = `stream-variant-row ${isSelected ? 'bg-indigo-50/90 border-indigo-300' : 'bg-white/60 border-white'} flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition hover:bg-white`;
    row.innerHTML = `
      <div class="min-w-0 pr-2">
        <p class="text-xs font-bold text-slate-900 truncate">${escapeHtml(s.label)}</p>
        <p class="text-[11px] text-slate-500 font-mono truncate">${escapeHtml(s.resolution)} • ${escapeHtml(s.codecs)}</p>
      </div>
      <span class="text-xs font-mono font-bold text-indigo-700 shrink-0">${s.bandwidth_kbps} kbps</span>
    `;
    row.addEventListener('click', () => {
      document.querySelectorAll('.stream-variant-row').forEach(r => {
        r.classList.remove('bg-indigo-50/90', 'border-indigo-300');
        r.classList.add('bg-white/60', 'border-white');
      });
      row.classList.add('bg-indigo-50/90', 'border-indigo-300');
      row.classList.remove('bg-white/60', 'border-white');
    });
    dom.hlsStreamVariantsList.appendChild(row);
  });
}

function loadSampleHls() {
  dom.hlsUrlInput.value = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
  dom.btnInspectHls.click();
}

// ===================================================================
// QUEUE & DOWNLOAD MANAGER
// ===================================================================
function initQueueManager() {
  renderQueueCards();

  dom.queueSearchInput.addEventListener('input', (e) => {
    renderQueueCards(e.target.value.toLowerCase().trim());
  });

  dom.queueFilterChips.querySelectorAll('.queue-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      dom.queueFilterChips.querySelectorAll('.queue-chip').forEach(c => {
        c.classList.remove('active', 'nav-pill-active', 'font-semibold');
        c.classList.add('glass-pill', 'text-slate-700', 'font-medium');
      });
      chip.classList.add('active', 'nav-pill-active', 'font-semibold');
      chip.classList.remove('glass-pill', 'text-slate-700', 'font-medium');
      renderQueueCards('', chip.dataset.filter);
    });
  });

  dom.btnPauseAllQueue.addEventListener('click', () => {
    state.queue.forEach(item => { if (item.status === 'downloading') item.status = 'paused'; });
    saveQueue();
    renderQueueCards();
    showToast('Antrean dijeda.', 'info');
  });

  dom.btnResumeAllQueue.addEventListener('click', () => {
    state.queue.forEach(item => { if (item.status === 'paused') item.status = 'downloading'; });
    saveQueue();
    renderQueueCards();
    showToast('Antrean dilanjutkan.', 'success');
  });

  dom.btnClearCompletedQueue.addEventListener('click', () => {
    state.queue = state.queue.filter(i => i.status !== 'completed');
    saveQueue();
    updateQueueBadges();
    renderQueueCards();
    showToast('Tugas selesai dibersihkan.', 'info');
  });
}

function addToQueue(item) {
  const ext = (item.extractor || '').toLowerCase();
  const pName = ext.includes('tiktok') ? 'tiktok' : ext.includes('instagram') ? 'instagram' : ext.includes('facebook') ? 'facebook' : ext.includes('hls') ? 'hls' : 'media';

  const queueItem = {
    id: `q_${Date.now()}`,
    title: item.title,
    platform: pName,
    resolution: item.quality || '1080p MP4',
    progress: 0,
    speed: '6.4 MB/s',
    eta: '8s',
    status: 'downloading',
    thumbnail: resolveThumbnailUrl(item.thumbnail, pName, item.title),
    url: item.url,
    referer: item.referer
  };

  state.queue.unshift(queueItem);
  saveQueue();
  updateQueueBadges();
  renderQueueCards();
  simulateDownloadProgress(queueItem.id);
}

function simulateDownloadProgress(taskId) {
  const timer = setInterval(() => {
    const task = state.queue.find(t => t.id === taskId);
    if (!task || task.status === 'paused' || task.status === 'completed') {
      clearInterval(timer);
      return;
    }
    task.progress += 20;
    if (task.progress >= 100) {
      task.progress = 100;
      task.status = 'completed';
      clearInterval(timer);
      updateQueueBadges();
    }
    saveQueue();
    renderQueueCards();
  }, 800);
}

function renderQueueCards(searchQuery = '', filterPlatform = 'all') {
  if (!dom.queueCardsContainer) return;
  dom.queueCardsContainer.innerHTML = '';

  let list = state.queue;
  if (filterPlatform && filterPlatform !== 'all') {
    list = list.filter(t => (t.platform || '').includes(filterPlatform));
  }
  if (searchQuery) {
    list = list.filter(t => (t.title || '').toLowerCase().includes(searchQuery));
  }

  if (list.length === 0) {
    dom.queueCardsContainer.innerHTML = `
      <div class="glass-panel rounded-[22px] p-8 text-center">
        <p class="text-sm font-bold text-slate-800">Belum ada antrean download</p>
        <p class="text-xs text-slate-500 mt-1">Tambahkan media dari tab Downloader untuk memantau progres di sini.</p>
      </div>
    `;
    return;
  }

  list.forEach(task => {
    const isDone = task.status === 'completed';
    const isPaused = task.status === 'paused';
    const card = document.createElement('div');
    card.className = 'glass-panel rounded-[22px] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3.5';

    card.innerHTML = `
      <img
        src="${task.thumbnail}"
        class="w-full sm:w-28 h-24 sm:h-16 rounded-xl object-cover shrink-0 bg-slate-200"
        alt="Task"
        referrerpolicy="no-referrer"
        onerror="this.onerror=null; this.src=getPlatformFallbackPoster('${escapeXml(task.platform)}', '${escapeXml(task.title)}')"
      />
      <div class="flex-1 min-w-0 flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <h4 class="text-xs sm:text-sm font-bold text-slate-900 truncate">${escapeHtml(task.title)}</h4>
          <span class="text-xs font-mono font-bold shrink-0 ${isDone ? 'text-emerald-600' : 'text-indigo-600'}">
            ${isDone ? 'Selesai' : isPaused ? 'Dijeda' : `${task.progress}%`}
          </span>
        </div>
        <div class="w-full h-2 rounded-full bg-slate-200/80 overflow-hidden">
          <div class="h-full ${isDone ? 'bg-emerald-500' : 'bg-indigo-600'} rounded-full transition-all" style="width: ${task.progress}%"></div>
        </div>
        <div class="flex items-center justify-between text-[11px] text-slate-500">
          <span>${escapeHtml(task.platform.toUpperCase())} • ${escapeHtml(task.resolution)}</span>
          <div class="flex items-center gap-1.5">
            ${!isDone ? `<button type="button" class="btn-task-pause px-2.5 py-0.5 rounded-full glass-pill text-[11px] font-semibold text-slate-700">${isPaused ? 'Resume' : 'Pause'}</button>` : ''}
            <button type="button" class="btn-task-cancel px-2.5 py-0.5 rounded-full glass-pill text-[11px] font-semibold text-rose-600">Hapus</button>
          </div>
        </div>
      </div>
    `;

    const pauseBtn = card.querySelector('.btn-task-pause');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        task.status = task.status === 'paused' ? 'downloading' : 'paused';
        saveQueue();
        renderQueueCards();
        if (task.status === 'downloading') simulateDownloadProgress(task.id);
      });
    }

    card.querySelector('.btn-task-cancel').addEventListener('click', () => {
      state.queue = state.queue.filter(t => t.id !== task.id);
      saveQueue();
      updateQueueBadges();
      renderQueueCards();
      showToast('Item dihapus dari antrean.', 'info');
    });

    dom.queueCardsContainer.appendChild(card);
  });
}

function saveQueue() {
  localStorage.setItem('omnifetch_queue', JSON.stringify(state.queue));
}

function updateQueueBadges() {
  const activeCount = state.queue.filter(i => i.status !== 'completed').length;
  const doneCount = state.queue.filter(i => i.status === 'completed').length;
  if (dom.badgeQueueCount) dom.badgeQueueCount.textContent = activeCount;
  if (dom.metricActiveTasks) dom.metricActiveTasks.textContent = activeCount;
  if (dom.metricCompletedCount) dom.metricCompletedCount.textContent = doneCount;
}

// ===================================================================
// SETTINGS & COOKIE IMPORTER
// ===================================================================
function initSettingsAndCookies() {
  document.querySelectorAll('.doh-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.doh-choice').forEach(b => {
        b.classList.remove('active', 'bg-indigo-50', 'border', 'border-indigo-300');
        b.classList.add('glass-pill');
        const icon = b.querySelector('.material-symbols-outlined');
        if (icon) {
          icon.textContent = 'radio_button_unchecked';
          icon.className = 'material-symbols-outlined text-[16px] text-slate-400';
        }
      });
      btn.classList.add('active', 'bg-indigo-50', 'border', 'border-indigo-300');
      btn.classList.remove('glass-pill');
      const activeIcon = btn.querySelector('.material-symbols-outlined');
      if (activeIcon) {
        activeIcon.textContent = 'check_circle';
        activeIcon.className = 'material-symbols-outlined text-[16px] text-indigo-600';
      }

      state.settings.dohProvider = btn.dataset.provider;
      const label = state.settings.dohProvider === 'google' ? '8.8.8.8' : state.settings.dohProvider === 'cloudflare' ? '1.1.1.1' : '9.9.9.9';
      if (dom.topDohBadge) dom.topDohBadge.textContent = `DoH: ${label}`;
      if (dom.overviewDohText) dom.overviewDohText.textContent = `${state.settings.dohProvider.toUpperCase()} ${label}`;
    });
  });

  dom.btnTestDoh.addEventListener('click', async () => {
    setButtonLoading(dom.btnTestDoh, dom.btnTestDohText, true, 'Testing...');
    dom.dohBenchmarkResult.textContent = 'Menguji resolusi DoH...';

    try {
      const res = await fetch('/api/doh/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: state.settings.dohProvider, domain: 'instagram.com' })
      });
      const data = await res.json();
      setButtonLoading(dom.btnTestDoh, dom.btnTestDohText, false, 'Test DNS Bypass');

      if (data.success) {
        dom.dohLatencyLabel.textContent = `${data.latency_ms}ms`;
        dom.dohBenchmarkResult.textContent = `DoH ${data.provider.toUpperCase()} aktif (${data.latency_ms}ms)`;
        showToast(`DoH ${data.provider} terhubung (${data.latency_ms}ms)`, 'success');
      } else {
        dom.dohBenchmarkResult.textContent = `Gagal: ${data.error}`;
        showToast('Gagal menguji DoH.', 'error');
      }
    } catch (err) {
      setButtonLoading(dom.btnTestDoh, dom.btnTestDohText, false, 'Test DNS Bypass');
      dom.dohBenchmarkResult.textContent = `Error: ${err.message}`;
    }
  });

  dom.threadSlider.addEventListener('input', (e) => {
    dom.threadValueBadge.textContent = `${e.target.value} Threads`;
    state.settings.threads = parseInt(e.target.value, 10);
  });

  dom.btnPurgeCache.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/cache/purge', { method: 'POST' });
      const data = await res.json();
      showToast(data.message || 'Cache dibersihkan!', 'success');
    } catch (err) {
      showToast(`Error: ${err.message}`, 'error');
    }
  });

  dom.btnBrowseCookieFile.addEventListener('click', () => dom.cookieFileInput.click());

  dom.cookieFileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    showToast('Mengunggah cookies.txt...', 'info');

    try {
      const res = await fetch('/api/cookies/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        checkCookieStatus();
      } else {
        showToast(data.detail || 'Gagal mengimpor cookie.', 'error');
      }
    } catch (err) {
      showToast(`Error: ${err.message}`, 'error');
    }
  });

  dom.btnToggleCookiePaste.addEventListener('click', () => {
    dom.cookiePasteContainer.classList.toggle('hidden');
    dom.cookiePasteContainer.classList.toggle('flex');
  });

  dom.btnSaveCookieText.addEventListener('click', async () => {
    const text = dom.cookieTextInput.value.trim();
    if (!text) {
      showToast('Tempel teks cookie Netscape terlebih dahulu.', 'info');
      return;
    }

    try {
      const res = await fetch('/api/cookies/save-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cookies_text: text })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        dom.cookiePasteContainer.classList.add('hidden');
        dom.cookiePasteContainer.classList.remove('flex');
        dom.cookieTextInput.value = '';
        checkCookieStatus();
      } else {
        showToast(data.detail || 'Gagal menyimpan cookie.', 'error');
      }
    } catch (err) {
      showToast(`Error: ${err.message}`, 'error');
    }
  });

  dom.btnDeleteCookies.addEventListener('click', async () => {
    if (!confirm('Hapus session cookies.txt?')) return;
    try {
      const res = await fetch('/api/cookies', { method: 'DELETE' });
      const data = await res.json();
      showToast(data.message, 'info');
      checkCookieStatus();
    } catch (err) {
      showToast(`Error: ${err.message}`, 'error');
    }
  });

  dom.btnSaveAllSettings.addEventListener('click', () => {
    state.settings.downloadFolder = dom.inputDownloadFolder.value.trim();
    state.settings.customDoh = dom.customDohInput.value.trim();
    state.settings.threads = parseInt(dom.threadSlider.value, 10);

    localStorage.setItem('omnifetch_folder', state.settings.downloadFolder);
    localStorage.setItem('omnifetch_doh_provider', state.settings.dohProvider);
    localStorage.setItem('omnifetch_custom_doh', state.settings.customDoh);
    localStorage.setItem('omnifetch_threads', String(state.settings.threads));

    if (dom.labelDownloadFolder) dom.labelDownloadFolder.textContent = state.settings.downloadFolder;
    showToast('Pengaturan disimpan!', 'success');
  });
}

async function checkCookieStatus() {
  try {
    const res = await fetch('/api/cookies/status');
    const data = await res.json();
    state.cookies = data;

    if (data.active) {
      dom.cookieStatusBadge.textContent = 'Active';
      dom.cookieStatusBadge.className = 'px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0';
      dom.cookieStatusDot.className = 'w-2 h-2 rounded-full bg-emerald-500';
      dom.cookieDetailsTitle.textContent = `${data.total_cookies} Cookies Aktif`;
      dom.cookieSizeText.textContent = `${(data.size_bytes / 1024).toFixed(1)} KB`;

      if (dom.topCookieDot) dom.topCookieDot.className = 'w-2 h-2 rounded-full bg-emerald-500';
      if (dom.topCookieText) dom.topCookieText.textContent = `Cookies: ${data.total_cookies} Aktif`;
      if (dom.overviewCookieText) dom.overviewCookieText.textContent = `${data.total_cookies} Cookies Aktif`;
      if (dom.metalCookieStateBadge) dom.metalCookieStateBadge.textContent = 'Session Active';
      if (dom.metalCookieCta) dom.metalCookieCta.textContent = 'Kelola Cookie';

      if (data.domains && data.domains.length > 0) {
        dom.cookieDomainsStrip.innerHTML = data.domains.map(d => `<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">${escapeHtml(d)}</span>`).join('');
      }
    } else {
      dom.cookieStatusBadge.textContent = 'Kosong';
      dom.cookieStatusBadge.className = 'px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold shrink-0';
      dom.cookieStatusDot.className = 'w-2 h-2 rounded-full bg-slate-400';
      dom.cookieDetailsTitle.textContent = 'Belum Ada Cookies';
      dom.cookieSizeText.textContent = '0 Bytes';

      if (dom.topCookieDot) dom.topCookieDot.className = 'w-2 h-2 rounded-full bg-slate-400';
      if (dom.topCookieText) dom.topCookieText.textContent = 'Cookies: Kosong';
      if (dom.overviewCookieText) dom.overviewCookieText.textContent = 'Public Mode';
      if (dom.metalCookieStateBadge) dom.metalCookieStateBadge.textContent = 'Public Mode';
      if (dom.metalCookieCta) dom.metalCookieCta.textContent = 'Import Cookie';
    }
  } catch (err) {
    console.error('Cookie status error:', err);
  }
}

// ===================================================================
// DOWNLOAD & MODAL HELPERS
// ===================================================================
async function saveItemToLocal(item, notify = true) {
  if (notify) showToast(`Menyimpan: ${item.title}...`, 'info');
  try {
    const res = await fetch('/api/save-local', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        media_url: item.url,
        title: item.title,
        referer: item.referer,
        destination_folder: state.settings.downloadFolder
      })
    });
    const data = await res.json();
    if (data.success) {
      if (notify) showToast(`Tersimpan (${data.size_mb} MB): ${data.filename}`, 'success');
      return true;
    } else {
      if (notify) showToast(`Gagal: ${data.message || data.error}`, 'error');
      return false;
    }
  } catch (err) {
    if (notify) showToast(`Error: ${err.message}`, 'error');
    return false;
  }
}

function triggerBrowserDownload(item) {
  const params = new URLSearchParams({
    url: item.url,
    filename: item.title,
    doh: state.settings.useDoh
  });
  if (item.referer) params.set('referer', item.referer);

  const a = document.createElement('a');
  a.href = `/api/download?${params.toString()}`;
  a.setAttribute('download', item.title);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast(`Mengunduh via browser: ${item.title}`, 'info');
}

function initPreviewModal() {
  dom.btnClosePreviewModal.addEventListener('click', closePreviewModal);
  dom.previewModal.addEventListener('click', (e) => {
    if (e.target === dom.previewModal) closePreviewModal();
  });
  dom.btnModalSaveLocal.addEventListener('click', () => {
    if (state.activeItem) saveItemToLocal(state.activeItem);
  });
}

function openPreviewModal(item) {
  dom.previewModalTitle.textContent = item.title;
  dom.previewModalSubtitle.textContent = `${item.extractor || 'Stream'} • ${(item.format || 'mp4').toUpperCase()}`;
  dom.previewModalDetails.textContent = `${item.size_human || 'Direct'} • ${item.quality || 'HD'}`;

  const previewSrc = `/api/preview?url=${encodeURIComponent(item.url)}&referer=${encodeURIComponent(item.referer || '')}&doh=${state.settings.useDoh}`;
  if (item.media_type === 'image') {
    dom.modalVideoPlayer.classList.add('hidden');
    dom.modalVideoPlayer.pause();
    dom.modalImagePlayer.src = previewSrc;
    dom.modalImagePlayer.classList.remove('hidden');
  } else {
    dom.modalImagePlayer.classList.add('hidden');
    dom.modalVideoPlayer.classList.remove('hidden');
    dom.modalVideoPlayer.src = previewSrc;
    dom.modalVideoPlayer.load();
    dom.modalVideoPlayer.play().catch(() => {});
  }
  dom.previewModal.classList.remove('hidden');
  dom.previewModal.classList.add('flex');
}

function closePreviewModal() {
  dom.modalVideoPlayer.pause();
  dom.modalVideoPlayer.src = '';
  dom.modalImagePlayer.src = '';
  dom.previewModal.classList.add('hidden');
  dom.previewModal.classList.remove('flex');
}

let toastTimer;
function showToast(message) {
  if (!dom.toast) return;
  dom.toast.textContent = message;
  dom.toast.classList.remove('opacity-0', 'translate-y-2');
  dom.toast.classList.add('opacity-100', 'translate-y-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toast.classList.add('opacity-0', 'translate-y-2');
    dom.toast.classList.remove('opacity-100', 'translate-y-0');
  }, 2800);
}

function setButtonLoading(button, textElement, isLoading, text) {
  if (!button) return;
  button.disabled = isLoading;
  button.classList.toggle('opacity-75', isLoading);
  button.classList.toggle('cursor-not-allowed', isLoading);
  if (textElement) textElement.textContent = text;
}

function addToHistory(item) {
  state.history.unshift(item);
  if (state.history.length > 20) state.history.pop();
  localStorage.setItem('omnifetch_history', JSON.stringify(state.history));
  renderRecentTable();
}
