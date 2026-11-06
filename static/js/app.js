/**
 * OmniFetch PRO — Universal Video Downloader & HLS Muxer
 * Frontend Application Engine (Liquid Crystal Pro Design)
 */

// Global Application State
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
    userAgent: localStorage.getItem('omnifetch_ua') || 'safari',
    useDoh: localStorage.getItem('omnifetch_doh_active') !== 'false'
  },
  cookies: {
    active: false,
    total: 0,
    domains: []
  }
};

// DOM References
const dom = {
  navTabs: document.querySelectorAll('.nav-tab'),
  viewContainers: document.querySelectorAll('.view-container'),
  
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
  
  // Media Studio Card
  mediaStudioCard: document.getElementById('mediaStudioCard'),
  studioVideoPlayer: document.getElementById('studioVideoPlayer'),
  studioThumbnailImg: document.getElementById('studioThumbnailImg'),
  studioPlayOverlay: document.getElementById('studioPlayOverlay'),
  badgeOrientation: document.getElementById('badgeOrientation'),
  badgeWatermark: document.getElementById('badgeWatermark'),
  studioDuration: document.getElementById('studioDuration'),
  studioBitrate: document.getElementById('studioBitrate'),
  studioResolution: document.getElementById('studioResolution'),
  studioAudioTitle: document.getElementById('studioAudioTitle'),
  studioPlatformTag: document.getElementById('studioPlatformTag'),
  studioMediaId: document.getElementById('studioMediaId'),
  studioTitle: document.getElementById('studioTitle'),
  studioAuthor: document.getElementById('studioAuthor'),
  studioSize: document.getElementById('studioSize'),
  formatPipelineTabs: document.getElementById('formatPipelineTabs'),
  renditionMatrixGrid: document.getElementById('renditionMatrixGrid'),
  labelDownloadFolder: document.getElementById('labelDownloadFolder'),
  chkUseDohStudio: document.getElementById('chkUseDohStudio'),
  btnFetchAndDownload: document.getElementById('btnFetchAndDownload'),
  btnDownloadSizeBadge: document.getElementById('btnDownloadSizeBadge'),
  btnAddToQueueStudio: document.getElementById('btnAddToQueueStudio'),
  btnBrowserDownloadStudio: document.getElementById('btnBrowserDownloadStudio'),

  // Collection
  collectionSection: document.getElementById('collectionSection'),
  collectionTitle: document.getElementById('collectionTitle'),
  collectionGrid: document.getElementById('collectionGrid'),
  btnDownloadAllCollection: document.getElementById('btnDownloadAllCollection'),

  // Recent History
  recentCardsGrid: document.getElementById('recentCardsGrid'),
  historyCounterBadge: document.getElementById('historyCounterBadge'),

  // HLS Stream Muxer
  hlsUrlInput: document.getElementById('hlsUrlInput'),
  btnInspectHls: document.getElementById('btnInspectHls'),
  btnInspectHlsText: document.getElementById('btnInspectHlsText'),
  hlsStreamsCountBadge: document.getElementById('hlsStreamsCountBadge'),
  hlsStreamVariantsList: document.getElementById('hlsStreamVariantsList'),
  segmentMatrixContainer: document.getElementById('segmentMatrixContainer'),
  segmentRatioText: document.getElementById('segmentRatioText'),
  hlsContainerSelector: document.getElementById('hlsContainerSelector'),
  hlsCodecSelector: document.getElementById('hlsCodecSelector'),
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
  badgeQueueCountMobile: document.getElementById('badgeQueueCountMobile'),
  metricActiveTasks: document.getElementById('metricActiveTasks'),
  metricQueuedTasks: document.getElementById('metricQueuedTasks'),
  metricCompletedCount: document.getElementById('metricCompletedCount'),

  // Network & DoH Settings
  dohProviderGrid: document.getElementById('dohProviderGrid'),
  customDohInput: document.getElementById('customDohInput'),
  dohLatencyLabel: document.getElementById('dohLatencyLabel'),
  dohBenchmarkResult: document.getElementById('dohBenchmarkResult'),
  btnTestDoh: document.getElementById('btnTestDoh'),
  btnTestDohText: document.getElementById('btnTestDohText'),
  threadSlider: document.getElementById('threadSlider'),
  threadValueBadge: document.getElementById('threadValueBadge'),
  inputDownloadFolder: document.getElementById('inputDownloadFolder'),
  btnPurgeCache: document.getElementById('btnPurgeCache'),
  selectUserAgent: document.getElementById('selectUserAgent'),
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

  // Toast Container
  toastContainer: document.getElementById('toastContainer')
};

// ===================================================================
// DYNAMIC SVG POSTER GENERATOR (100% Guaranteed Visuals)
// ===================================================================
function getPlatformFallbackPoster(platform = 'OmniFetch', title = 'High-Definition Media Stream') {
  const p = (platform || '').toLowerCase();
  let grad1 = '#0ea5e9';
  let grad2 = '#6b38d4';
  let iconText = '🎬';

  if (p.includes('tiktok')) {
    grad1 = '#00f2fe';
    grad2 = '#fe0979';
    iconText = '🎵';
  } else if (p.includes('instagram')) {
    grad1 = '#f58529';
    grad2 = '#dd2a7b';
    iconText = '📸';
  } else if (p.includes('facebook')) {
    grad1 = '#1877f2';
    grad2 = '#0044bb';
    iconText = '▶️';
  } else if (p.includes('whatsapp')) {
    grad1 = '#25d366';
    grad2 = '#128c7e';
    iconText = '💬';
  } else if (p.includes('hls') || p.includes('stream')) {
    grad1 = '#8b5cf6';
    grad2 = '#0ea5e9';
    iconText = '📡';
  } else if (p.includes('youtube')) {
    grad1 = '#ff0000';
    grad2 = '#990000';
    iconText = '📺';
  }

  const cleanTitle = escapeXml((title || 'OmniFetch Ingestion Stream').slice(0, 32));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="100%" height="100%">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${grad1}"/>
        <stop offset="100%" stop-color="${grad2}"/>
      </linearGradient>
      <filter id="b" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="20"/>
      </filter>
    </defs>
    <rect width="600" height="400" fill="#0f172a"/>
    <circle cx="200" cy="150" r="160" fill="${grad1}" opacity="0.4" filter="url(#b)"/>
    <circle cx="450" cy="250" r="140" fill="${grad2}" opacity="0.4" filter="url(#b)"/>
    <rect x="30" y="30" width="540" height="340" rx="24" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
    <circle cx="300" cy="180" r="46" fill="rgba(255,255,255,0.9)" filter="drop-shadow(0 8px 16px rgba(0,0,0,0.3))"/>
    <polygon points="292,164 316,180 292,196" fill="${grad2}"/>
    <text x="300" y="270" font-family="Inter, sans-serif" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">${cleanTitle}</text>
    <rect x="230" y="295" width="140" height="26" rx="13" fill="rgba(0,0,0,0.4)"/>
    <text x="300" y="313" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="#89ceff" text-anchor="middle">${escapeXml(platform.toUpperCase())} ${iconText}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function resolveThumbnailUrl(thumbUrl, platform, title) {
  if (!thumbUrl) {
    return getPlatformFallbackPoster(platform, title);
  }
  if (thumbUrl.startsWith('data:image/')) {
    return thumbUrl;
  }
  // Route through proxy to bypass ISP blocking & anti-hotlinking
  if (thumbUrl.startsWith('http://') || thumbUrl.startsWith('https://')) {
    return `/api/proxy-thumbnail?url=${encodeURIComponent(thumbUrl)}`;
  }
  return thumbUrl;
}

function escapeXml(unsafe) {
  return String(unsafe).replace(/[<>&'"]/g, c => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
    }
  });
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
  renderSegmentMatrix(84);
  renderRecentCards();
  checkCookieStatus();
  updateQueueBadges();

  // Set initial default preview poster
  if (dom.studioThumbnailImg) {
    dom.studioThumbnailImg.src = getPlatformFallbackPoster('TikTok Spatial Reel', 'Liquid Crystal Pro UI Stream');
  }
});

// ===================================================================
// NAVIGATION & TABS
// ===================================================================
function initNavigation() {
  dom.navTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      const target = tab.dataset.target;
      switchTab(target);
    });
  });
}

function switchTab(tabId) {
  state.currentTab = tabId;
  
  dom.navTabs.forEach(tab => {
    if (tab.dataset.target === tabId) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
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

// ===================================================================
// UNIVERSAL DOWNLOADER LOGIC
// ===================================================================
function initUniversalDownloader() {
  // Preset chips auto-fill
  document.querySelectorAll('.preset-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const sampleUrl = chip.dataset.sample;
      dom.urlInput.value = sampleUrl;
      showToast('Preset tautan dipilih. Menganalisis...', 'info');
      dom.formSingleAnalyze.dispatchEvent(new Event('submit'));
    });
  });

  // Paste button
  if (dom.btnPasteUrl) {
    dom.btnPasteUrl.addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          dom.urlInput.value = text.trim();
          showToast('Tautan berhasil ditempel dari clipboard!', 'success');
        }
      } catch (err) {
        dom.urlInput.focus();
        showToast('Gunakan Ctrl+V untuk menempel URL.', 'info');
      }
    });
  }

  // Toggle batch panel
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

  // Single URL Analyze Form Submit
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
          url: url,
          use_doh: state.settings.useDoh,
          include_images: true
        })
      });

      const data = await res.json();
      setButtonLoading(dom.btnAnalyze, dom.analyzeBtnText, false, 'Analyze Media');

      if (!data.success || !data.items || data.items.length === 0) {
        showToast(data.error || 'Gagal mengekstrak media dari tautan ini.', 'error');
        return;
      }

      state.activeItem = data.items[0];
      populateMediaStudioCard(data.items[0], data.platform);

      // If collection
      if (data.items.length > 1) {
        state.collectionItems = data.items;
        renderCollectionGrid(data.items);
        dom.collectionTitle.textContent = `Koleksi Terdeteksi: ${data.items.length} Media (${data.platform})`;
        dom.collectionSection.classList.remove('hidden');
        dom.collectionSection.classList.add('flex');
      } else {
        dom.collectionSection.classList.add('hidden');
        dom.collectionSection.classList.remove('flex');
      }

      // Add to recent history
      addToHistory({
        title: data.items[0].title,
        platform: data.platform,
        size: data.items[0].size_human || 'Direct',
        duration: data.items[0].duration || '00:30',
        thumbnail: data.items[0].thumbnail,
        url: data.items[0].url,
        referer: data.items[0].referer,
        time: new Date().toLocaleTimeString()
      });

      showToast(`Berhasil menganalisis media dari ${data.platform}!`, 'success');

    } catch (err) {
      setButtonLoading(dom.btnAnalyze, dom.analyzeBtnText, false, 'Analyze Media');
      showToast(`Kesalahan jaringan: ${err.message}`, 'error');
    }
  });

  // Batch Analyze Submit
  dom.btnStartBatchAnalyze.addEventListener('click', async () => {
    const raw = dom.batchUrlsInput.value.trim();
    if (!raw) {
      showToast('Masukkan minimal satu tautan pada teks batch.', 'info');
      return;
    }
    const lines = raw.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length === 0) return;

    dom.btnStartBatchAnalyze.disabled = true;
    dom.btnStartBatchAnalyze.innerHTML = `<span class="material-symbols-outlined text-[15px] animate-spin">refresh</span> Memproses (${lines.length})...`;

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
      dom.btnStartBatchAnalyze.innerHTML = `<span class="material-symbols-outlined text-[15px]">play_arrow</span> Proses Semua Link`;

      const allItems = [];
      list.forEach(r => {
        if (r.success && r.items) {
          allItems.push(...r.items);
        }
      });

      if (allItems.length === 0) {
        showToast('Tidak ada media yang berhasil diekstrak dari batch.', 'error');
        return;
      }

      state.collectionItems = allItems;
      renderCollectionGrid(allItems);
      dom.collectionTitle.textContent = `Batch Berhasil: Total ${allItems.length} Media`;
      dom.collectionSection.classList.remove('hidden');
      dom.collectionSection.classList.add('flex');
      dom.batchPanel.classList.add('hidden');
      dom.batchPanel.classList.remove('flex');

      showToast(`Batch selesai! ${allItems.length} media ditemukan.`, 'success');

    } catch (err) {
      dom.btnStartBatchAnalyze.disabled = false;
      dom.btnStartBatchAnalyze.innerHTML = `<span class="material-symbols-outlined text-[15px]">play_arrow</span> Proses Semua Link`;
      showToast(`Kesalahan batch: ${err.message}`, 'error');
    }
  });

  // Studio Save Local CTA
  dom.btnFetchAndDownload.addEventListener('click', () => {
    if (!state.activeItem) {
      showToast('Silakan analisis media terlebih dahulu.', 'info');
      return;
    }
    saveItemToLocal(state.activeItem);
  });

  // Studio Add to Queue CTA
  dom.btnAddToQueueStudio.addEventListener('click', () => {
    if (!state.activeItem) {
      showToast('Silakan analisis media terlebih dahulu.', 'info');
      return;
    }
    addToQueue(state.activeItem);
    showToast('Media dimasukkan ke antrean download!', 'success');
  });

  // Studio Browser DL CTA
  dom.btnBrowserDownloadStudio.addEventListener('click', () => {
    if (!state.activeItem) {
      showToast('Silakan analisis media terlebih dahulu.', 'info');
      return;
    }
    triggerBrowserDownload(state.activeItem);
  });

  // Studio Play Preview Overlay (Plays inside studio frame)
  dom.studioPlayOverlay.addEventListener('click', () => {
    if (state.activeItem) {
      playMediaInStudio(state.activeItem);
    }
  });

  // Format pipeline tabs
  document.querySelectorAll('.pipeline-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.pipeline-tab').forEach(t => {
        t.classList.remove('active', 'bg-white', 'text-primary', 'shadow-xs', 'font-semibold');
        t.classList.add('text-on-surface-variant');
      });
      tab.classList.add('active', 'bg-white', 'text-primary', 'shadow-xs', 'font-semibold');
      tab.classList.remove('text-on-surface-variant');
      showToast(`Target Pipeline: ${tab.textContent.trim()}`, 'info');
    });
  });

  // Download All Collection
  dom.btnDownloadAllCollection.addEventListener('click', async () => {
    if (!state.collectionItems || state.collectionItems.length === 0) return;
    showToast(`Memulai download beruntun ${state.collectionItems.length} media...`, 'info');
    for (const item of state.collectionItems) {
      await saveItemToLocal(item, false);
    }
    showToast('Seluruh koleksi media telah berhasil diunduh!', 'success');
  });
}

function populateMediaStudioCard(item, platform) {
  dom.studioTitle.textContent = item.title;
  dom.studioPlatformTag.textContent = platform || 'Universal Stream';
  dom.studioMediaId.textContent = `ID: ${item.id}`;
  dom.studioAuthor.innerHTML = `<span class="material-symbols-outlined text-[14px] text-primary">account_circle</span> <span>${item.extractor}</span>`;
  dom.studioSize.textContent = item.size_human || 'Direct Stream';
  dom.btnDownloadSizeBadge.textContent = item.size_human || '42.6 MB';

  // Badges & Orientations
  if (item.duration) {
    dom.studioDuration.innerHTML = `<span class="material-symbols-outlined text-[13px] text-primary-fixed-dim">schedule</span> ${item.duration}`;
  }
  if (item.quality) {
    dom.studioResolution.textContent = item.quality;
    if (item.quality.includes('x')) {
      const parts = item.quality.split('x');
      const w = parseInt(parts[0], 10);
      const h = parseInt(parts[1], 10);
      dom.badgeOrientation.textContent = h > w ? '9:16 VERTICAL' : '16:9 HORIZONTAL';
    }
  }

  // Watermark badge for TikTok
  if (platform.toLowerCase().includes('tiktok')) {
    dom.badgeWatermark.style.display = 'inline-flex';
  } else {
    dom.badgeWatermark.style.display = 'none';
  }

  // Robust Thumbnail display
  const finalThumbSrc = resolveThumbnailUrl(item.thumbnail, platform, item.title);
  dom.studioThumbnailImg.onerror = () => {
    dom.studioThumbnailImg.src = getPlatformFallbackPoster(platform, item.title);
  };
  dom.studioThumbnailImg.src = finalThumbSrc;
  dom.studioThumbnailImg.classList.remove('hidden');
  dom.studioVideoPlayer.classList.add('hidden');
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
    card.className = 'glass-card rounded-2xl p-3 flex flex-col justify-between gap-2.5 transition-all hover:shadow-md';
    
    const thumbUrl = resolveThumbnailUrl(item.thumbnail, item.extractor, item.title);
    
    card.innerHTML = `
      <div class="relative w-full aspect-video rounded-xl overflow-hidden bg-black/10 group cursor-pointer">
        <img 
          src="${thumbUrl}" 
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
          alt="Thumb"
          referrerpolicy="no-referrer"
          onerror="this.onerror=null; this.src=getPlatformFallbackPoster('${escapeXml(item.extractor)}', '${escapeXml(item.title)}')"
        />
        <div class="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <span class="w-8 h-8 rounded-full bg-white/95 text-primary flex items-center justify-center shadow-md">
            <span class="material-symbols-outlined text-[18px] ml-0.5">play_arrow</span>
          </span>
        </div>
        <span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-mono">
          ${item.format.toUpperCase()}
        </span>
      </div>
      <div class="flex flex-col gap-0.5">
        <h4 class="text-xs font-bold text-on-surface truncate" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h4>
        <div class="flex items-center justify-between text-[10px] text-outline font-mono">
          <span>${item.size_human || 'Direct'}</span>
          <span class="text-primary font-semibold">${item.extractor}</span>
        </div>
      </div>
      <div class="flex items-center gap-1.5 pt-0.5">
        <button class="btn-item-save flex-1 py-1.5 px-2 rounded-xl bg-primary text-white text-xs font-semibold shadow-xs hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1">
          <span class="material-symbols-outlined text-[13px]">download</span>
          <span>Simpan</span>
        </button>
        <button class="btn-item-queue p-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface-variant transition-colors" title="Add to Queue">
          <span class="material-symbols-outlined text-[15px]">playlist_add</span>
        </button>
      </div>
    `;

    // Preview
    card.querySelector('.relative').addEventListener('click', () => openPreviewModal(item));
    // Save
    card.querySelector('.btn-item-save').addEventListener('click', () => saveItemToLocal(item));
    // Queue
    card.querySelector('.btn-item-queue').addEventListener('click', () => {
      addToQueue(item);
      showToast('Media dimasukkan ke antrean download!', 'success');
    });

    dom.collectionGrid.appendChild(card);
  });
}

function renderRecentCards() {
  dom.recentCardsGrid.innerHTML = '';
  const samples = state.history.slice(0, 4);

  // If empty, fill with default showcase samples using guaranteed vector posters
  if (samples.length === 0) {
    const demoItems = [
      {
        title: 'Architectural Spatial Moods 2026',
        platform: 'Instagram Reels',
        size: '28.4 MB',
        duration: '0:32',
        thumbnail: getPlatformFallbackPoster('Instagram Reels', 'Architectural Spatial Moods 2026'),
        url: 'https://instagram.com/reels'
      },
      {
        title: 'Synthesizer Workflow Masterclass',
        platform: 'Facebook Watch',
        size: '89.1 MB',
        duration: '1:45',
        thumbnail: getPlatformFallbackPoster('Facebook Watch', 'Synthesizer Workflow Masterclass'),
        url: 'https://facebook.com/watch'
      },
      {
        title: 'Liquid Chrome Shaders 4K',
        platform: 'TikTok (Clean)',
        size: '14.8 MB',
        duration: '0:15',
        thumbnail: getPlatformFallbackPoster('TikTok (Clean)', 'Liquid Chrome Shaders 4K'),
        url: 'https://tiktok.com/@trend/video'
      },
      {
        title: 'Bali Drone Sunset Raw HDR',
        platform: 'WhatsApp HD',
        size: '22.1 MB',
        duration: '0:29',
        thumbnail: getPlatformFallbackPoster('WhatsApp HD', 'Bali Drone Sunset Raw HDR'),
        url: 'https://whatsapp.com'
      }
    ];
    samples.push(...demoItems);
  }

  dom.historyCounterBadge.textContent = `${samples.length} Sessions`;

  samples.forEach(item => {
    const card = document.createElement('div');
    card.className = 'p-2.5 rounded-2xl bg-surface-container-lowest/80 backdrop-blur-xl shadow-xs hover:shadow-md transition-all flex gap-2.5 items-center border border-white/70 group';
    
    const finalThumb = resolveThumbnailUrl(item.thumbnail, item.platform, item.title);

    card.innerHTML = `
      <div class="w-16 h-18 sm:w-16 sm:h-20 rounded-xl overflow-hidden bg-surface-container shrink-0 relative">
        <img 
          src="${finalThumb}" 
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
          alt="Recent"
          referrerpolicy="no-referrer"
          onerror="this.onerror=null; this.src=getPlatformFallbackPoster('${escapeXml(item.platform)}', '${escapeXml(item.title)}')"
        />
        <span class="absolute bottom-1 right-1 font-mono text-[8px] px-1 rounded bg-black/80 text-white">
          ${item.duration || '0:30'}
        </span>
      </div>
      <div class="flex flex-col justify-between flex-1 min-w-0">
        <div class="flex flex-col">
          <div class="flex items-center gap-1 text-[10px] font-mono text-primary font-semibold truncate">
            <span>${item.platform || 'Media'}</span>
          </div>
          <span class="text-xs font-bold text-on-surface truncate">${escapeHtml(item.title)}</span>
          <span class="text-[10px] text-outline font-mono truncate">${item.size || 'Direct'}</span>
        </div>
        <div class="flex items-center justify-between mt-1">
          <span class="text-[11px] font-mono font-bold text-primary">${item.size || 'Parsed'}</span>
          <button class="w-6 h-6 rounded-full bg-surface-container-low hover:bg-primary hover:text-white flex items-center justify-center text-on-surface-variant transition-colors" title="Buka dan Unduh">
            <span class="material-symbols-outlined text-[14px]">file_download</span>
          </button>
        </div>
      </div>
    `;

    card.querySelector('button').addEventListener('click', () => {
      dom.urlInput.value = item.url;
      dom.formSingleAnalyze.dispatchEvent(new Event('submit'));
    });

    dom.recentCardsGrid.appendChild(card);
  });
}

// ===================================================================
// HLS STREAM MUXER LOGIC
// ===================================================================
function initHlsMuxer() {
  // Populate initial demo stream variants
  renderHlsVariants([
    { label: "Stream #0 · Video 1080p @ 60fps", resolution: "1920x1080", bandwidth_kbps: 4800, codecs: "avc1.64002a" },
    { label: "Stream #1 · Video 720p @ 30fps", resolution: "1280x720", bandwidth_kbps: 2400, codecs: "avc1.4d401f" },
    { label: "Stream #2 · Audio Track EN (Primary Master)", resolution: "AAC Stereo", bandwidth_kbps: 192, codecs: "mp4a.40.2" }
  ]);

  // Inspect Manifest
  dom.btnInspectHls.addEventListener('click', async () => {
    const url = dom.hlsUrlInput.value.trim();
    if (!url) return;

    setButtonLoading(dom.btnInspectHls, dom.btnInspectHlsText, true, 'Parsing Manifest...');

    try {
      const res = await fetch('/api/hls/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url,
          use_doh: state.settings.useDoh
        })
      });

      const data = await res.json();
      setButtonLoading(dom.btnInspectHls, dom.btnInspectHlsText, false, 'Inspect Manifest');

      if (!data.success) {
        showToast(data.error || 'Gagal memparsing manifest HLS.', 'error');
        return;
      }

      dom.hlsStreamsCountBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-primary"></span> <span>PARSED ${data.total_streams} STREAMS</span>`;
      renderHlsVariants(data.streams, data.audio_tracks);
      renderSegmentMatrix(100);
      showToast(`Berhasil menganalisis HLS: ${data.total_streams} varian stream ditemukan!`, 'success');

    } catch (err) {
      setButtonLoading(dom.btnInspectHls, dom.btnInspectHlsText, false, 'Inspect Manifest');
      showToast(`Error HLS inspect: ${err.message}`, 'error');
    }
  });

  // Container selector
  document.querySelectorAll('.container-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.container-choice').forEach(b => {
        b.classList.remove('active', 'bg-primary', 'text-white', 'font-bold');
        b.classList.add('bg-surface-container-high', 'text-on-surface', 'font-medium');
      });
      btn.classList.add('active', 'bg-primary', 'text-white', 'font-bold');
      btn.classList.remove('bg-surface-container-high', 'text-on-surface', 'font-medium');
    });
  });

  // Codec selector
  document.querySelectorAll('.codec-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.codec-choice').forEach(b => {
        b.classList.remove('active', 'bg-primary-fixed', 'text-on-primary-fixed', 'font-bold');
        b.classList.add('bg-surface-container-high', 'text-on-surface', 'font-medium');
      });
      btn.classList.add('active', 'bg-primary-fixed', 'text-on-primary-fixed', 'font-bold');
      btn.classList.remove('bg-surface-container-high', 'text-on-surface', 'font-medium');
    });
  });

  // Run Muxing
  dom.btnRunHlsMux.addEventListener('click', async () => {
    const url = dom.hlsUrlInput.value.trim();
    if (!url) {
      showToast('Masukkan URL HLS (.m3u8) terlebih dahulu.', 'info');
      return;
    }

    const containerBtn = document.querySelector('.container-choice.active');
    const container = containerBtn ? containerBtn.dataset.val : 'mp4';

    const codecBtn = document.querySelector('.codec-choice.active');
    const codec = codecBtn ? codecBtn.dataset.val : 'copy';

    setButtonLoading(dom.btnRunHlsMux, dom.btnRunHlsMuxText, true, 'Muxing with FFmpeg...');
    showToast('FFmpeg multiplexing dimulai. Muxing segmen video & audio...', 'info');

    try {
      const res = await fetch('/api/hls/mux', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url,
          output_format: container,
          video_mode: codec
        })
      });

      const data = await res.json();
      setButtonLoading(dom.btnRunHlsMux, dom.btnRunHlsMuxText, false, 'Start FFmpeg Stream Muxing');

      if (data.success) {
        showToast(`Muxing Selesai! (${data.size_mb} MB) -> ${data.filename}`, 'success');
        addToHistory({
          title: data.filename,
          platform: 'HLS Live Muxer',
          size: `${data.size_mb} MB`,
          duration: 'Live Stream',
          thumbnail: getPlatformFallbackPoster('HLS Live', data.filename),
          url: url,
          time: new Date().toLocaleTimeString()
        });
      } else {
        showToast(`Gagal muxing: ${data.detail || data.error}`, 'error');
      }
    } catch (err) {
      setButtonLoading(dom.btnRunHlsMux, dom.btnRunHlsMuxText, false, 'Start FFmpeg Stream Muxing');
      showToast(`Kesalahan muxing: ${err.message}`, 'error');
    }
  });
}

function renderHlsVariants(streams, audioTracks) {
  if (!streams || streams.length === 0) return;
  dom.hlsStreamVariantsList.innerHTML = '';

  streams.forEach((s, idx) => {
    const row = document.createElement('div');
    const isSelected = idx === 0;
    row.className = `stream-variant-row ${isSelected ? 'selected bg-primary-fixed/40 border-primary-fixed' : 'bg-surface-container-low border-transparent hover:bg-surface-container'} flex items-center justify-between p-2.5 sm:p-3 rounded-xl text-on-surface shadow-xs transition-all cursor-pointer border`;
    row.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-5 h-5 sm:w-6 sm:h-6 rounded-lg ${isSelected ? 'bg-primary text-white' : 'bg-surface-container-highest text-on-surface-variant'} flex items-center justify-center text-xs shrink-0">
          ${isSelected ? '<span class="material-symbols-outlined text-[15px]">check</span>' : '<span class="w-1.5 h-1.5 rounded-full bg-outline-variant"></span>'}
        </div>
        <div class="flex flex-col min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-xs font-bold text-on-surface truncate">${escapeHtml(s.label)}</span>
            <span class="text-[9px] font-mono px-1 rounded ${isSelected ? 'bg-primary-container text-white' : 'bg-surface-container-high text-on-surface-variant'} font-bold shrink-0">${s.resolution}</span>
          </div>
          <span class="text-[10px] text-on-surface-variant font-mono truncate">Codec: ${s.codecs}</span>
        </div>
      </div>
      <div class="flex items-center gap-1.5 pl-2 shrink-0">
        <span class="text-xs font-mono font-bold text-primary">${s.bandwidth_kbps} kbps</span>
        <span class="material-symbols-outlined text-[16px] text-primary">videocam</span>
      </div>
    `;

    row.addEventListener('click', () => {
      document.querySelectorAll('.stream-variant-row').forEach(r => {
        r.classList.remove('selected', 'bg-primary-fixed/40', 'border-primary-fixed');
        r.classList.add('bg-surface-container-low', 'border-transparent');
      });
      row.classList.add('selected', 'bg-primary-fixed/40', 'border-primary-fixed');
      row.classList.remove('bg-surface-container-low', 'border-transparent');
    });

    dom.hlsStreamVariantsList.appendChild(row);
  });
}

function renderSegmentMatrix(count = 84) {
  dom.segmentMatrixContainer.innerHTML = '';
  for (let i = 0; i < 100; i++) {
    const block = document.createElement('div');
    block.className = 'h-2.5 sm:h-3 rounded-xs transition-colors duration-500';
    if (i < count) {
      block.classList.add('bg-primary-container');
    } else if (i < count + 6) {
      block.classList.add('bg-secondary', 'animate-pulse');
    } else {
      block.classList.add('bg-surface-container-high');
    }
    dom.segmentMatrixContainer.appendChild(block);
  }
}

function loadSampleHls() {
  dom.hlsUrlInput.value = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
  dom.btnInspectHls.dispatchEvent(new Event('click'));
}

// ===================================================================
// QUEUE & DOWNLOAD MANAGER LOGIC
// ===================================================================
function initQueueManager() {
  if (state.queue.length === 0) {
    state.queue = [
      {
        id: 'q_101',
        title: 'Viral Sound Trends — Compilation 2026 #dance #viral',
        platform: 'tiktok',
        resolution: '1080x1920 MP4',
        progress: 72,
        speed: '12.4 MB/s',
        eta: '3s',
        status: 'downloading',
        thumbnail: getPlatformFallbackPoster('TikTok', 'Viral Sound Trends 2026'),
        url: 'https://tiktok.com'
      },
      {
        id: 'q_102',
        title: 'Cyberpunk Drone Infiltration Cinema 4K',
        platform: 'instagram',
        resolution: '2160x3840 MP4',
        progress: 45,
        speed: '18.1 MB/s',
        eta: '8s',
        status: 'downloading',
        thumbnail: getPlatformFallbackPoster('Instagram', 'Cyberpunk Drone Infiltration Cinema 4K'),
        url: 'https://instagram.com'
      },
      {
        id: 'q_103',
        title: 'Live Stage Festival Master Stream (HLS)',
        platform: 'hls',
        resolution: '1080p60 HLS Mux',
        progress: 94,
        speed: '24.2 MB/s',
        eta: '1s',
        status: 'downloading',
        thumbnail: getPlatformFallbackPoster('HLS Live', 'Live Stage Festival Master Stream'),
        url: 'https://streamflow.net'
      }
    ];
    saveQueue();
  }

  renderQueueCards();

  // Search queue
  dom.queueSearchInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    renderQueueCards(q);
  });

  // Filter chips
  dom.queueFilterChips.querySelectorAll('.queue-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      dom.queueFilterChips.querySelectorAll('.queue-chip').forEach(c => {
        c.classList.remove('active', 'bg-primary', 'text-white', 'font-semibold');
        c.classList.add('bg-white', 'text-on-surface-variant', 'font-medium');
      });
      chip.classList.add('active', 'bg-primary', 'text-white', 'font-semibold');
      chip.classList.remove('bg-white', 'text-on-surface-variant', 'font-medium');

      const filter = chip.dataset.filter;
      renderQueueCards('', filter);
    });
  });

  // Controls
  dom.btnPauseAllQueue.addEventListener('click', () => {
    state.queue.forEach(item => {
      if (item.status === 'downloading') item.status = 'paused';
    });
    saveQueue();
    renderQueueCards();
    showToast('Seluruh antrean download dijeda.', 'info');
  });

  dom.btnResumeAllQueue.addEventListener('click', () => {
    state.queue.forEach(item => {
      if (item.status === 'paused') item.status = 'downloading';
    });
    saveQueue();
    renderQueueCards();
    showToast('Seluruh antrean download dilanjutkan.', 'success');
  });

  dom.btnClearCompletedQueue.addEventListener('click', () => {
    state.queue = state.queue.filter(i => i.status !== 'completed');
    saveQueue();
    renderQueueCards();
    showToast('Tugas yang selesai telah dibersihkan.', 'info');
  });
}

function addToQueue(item) {
  const pName = item.extractor.toLowerCase().includes('tiktok') ? 'tiktok' : item.extractor.toLowerCase().includes('instagram') ? 'instagram' : 'media';
  const queueItem = {
    id: `q_${Date.now()}`,
    title: item.title,
    platform: pName,
    resolution: item.quality || '1080p MP4',
    progress: 0,
    speed: '4.8 MB/s',
    eta: '12s',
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
  let timer = setInterval(() => {
    const task = state.queue.find(t => t.id === taskId);
    if (!task || task.status === 'paused' || task.status === 'completed') {
      clearInterval(timer);
      return;
    }
    task.progress += 10;
    if (task.progress >= 100) {
      task.progress = 100;
      task.status = 'completed';
      clearInterval(timer);
      showToast(`Tugas selesai: ${task.title}`, 'success');
      updateQueueBadges();
    }
    saveQueue();
    renderQueueCards();
  }, 1000);
}

function renderQueueCards(searchQuery = '', filterPlatform = 'all') {
  dom.queueCardsContainer.innerHTML = '';
  
  let list = state.queue;
  if (filterPlatform && filterPlatform !== 'all') {
    list = list.filter(t => t.platform.includes(filterPlatform));
  }
  if (searchQuery) {
    list = list.filter(t => t.title.toLowerCase().includes(searchQuery));
  }

  if (list.length === 0) {
    dom.queueCardsContainer.innerHTML = `
      <div class="p-6 text-center glass-surface rounded-2xl flex flex-col items-center justify-center gap-1.5">
        <span class="material-symbols-outlined text-[32px] text-outline">inbox</span>
        <span class="text-xs sm:text-sm font-semibold text-on-surface">Tidak ada antrean download</span>
        <span class="text-[11px] text-outline">Tambahkan media dari Universal Downloader atau HLS Muxer</span>
      </div>
    `;
    return;
  }

  list.forEach(task => {
    const card = document.createElement('article');
    card.className = 'glass-card rounded-2xl p-3 sm:p-4 transition-all hover:shadow-md flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4';

    const isDone = task.status === 'completed';
    const isPaused = task.status === 'paused';

    card.innerHTML = `
      <div class="relative w-full sm:w-40 lg:w-48 h-28 sm:h-24 rounded-xl overflow-hidden bg-black/10 shrink-0 shadow-inner">
        <img 
          src="${task.thumbnail}" 
          class="w-full h-full object-cover" 
          alt="Task Thumb"
          referrerpolicy="no-referrer"
          onerror="this.onerror=null; this.src=getPlatformFallbackPoster('${task.platform}', '${escapeXml(task.title)}')"
        />
        <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md text-white text-[9px] font-mono flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full ${task.platform === 'tiktok' ? 'bg-primary' : 'bg-secondary'}"></span>
          <span>${task.platform.toUpperCase()}</span>
        </span>
        <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/75 text-white font-mono text-[9px]">
          ${isDone ? 'DONE' : `${task.progress}%`}
        </span>
      </div>

      <div class="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <h3 class="text-xs sm:text-sm font-bold text-on-surface truncate">${escapeHtml(task.title)}</h3>
            <p class="text-[11px] text-outline font-mono mt-0.5">${task.resolution} · ${isDone ? 'Completed' : task.speed}</p>
          </div>
          <span class="text-xs font-mono font-bold shrink-0 ${isDone ? 'text-secondary' : isPaused ? 'text-tertiary' : 'text-primary'}">
            ${isDone ? 'SELESAI' : isPaused ? 'DIJEDA' : `${task.progress}%`}
          </span>
        </div>

        <!-- Progress Bar -->
        <div class="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
          <div class="h-full ${isDone ? 'bg-secondary' : 'bg-gradient-to-r from-primary-container to-secondary-container'} rounded-full transition-all duration-300" style="width: ${task.progress}%"></div>
        </div>

        <div class="flex items-center justify-between text-[11px] text-outline font-mono">
          <span>${isDone ? 'Saved to PC' : `ETA: ${task.eta}`}</span>
          <div class="flex items-center gap-1">
            ${!isDone ? `
              <button class="btn-task-pause w-6 h-6 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors">
                <span class="material-symbols-outlined text-[14px]">${isPaused ? 'play_arrow' : 'pause'}</span>
              </button>
            ` : ''}
            <button class="btn-task-cancel w-6 h-6 rounded-full bg-surface-container hover:bg-error hover:text-white text-on-surface-variant flex items-center justify-center transition-colors" title="Hapus">
              <span class="material-symbols-outlined text-[14px]">close</span>
            </button>
          </div>
        </div>
      </div>
    `;

    // Pause toggle
    const pauseBtn = card.querySelector('.btn-task-pause');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        task.status = task.status === 'paused' ? 'downloading' : 'paused';
        saveQueue();
        renderQueueCards();
        if (task.status === 'downloading') simulateDownloadProgress(task.id);
      });
    }

    // Cancel / Remove
    const cancelBtn = card.querySelector('.btn-task-cancel');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        state.queue = state.queue.filter(t => t.id !== task.id);
        saveQueue();
        updateQueueBadges();
        renderQueueCards();
        showToast('Tugas dihapus dari antrean.', 'info');
      });
    }

    dom.queueCardsContainer.appendChild(card);
  });
}

function saveQueue() {
  localStorage.setItem('omnifetch_queue', JSON.stringify(state.queue));
}

function updateQueueBadges() {
  const activeCount = state.queue.filter(i => i.status !== 'completed').length;
  dom.badgeQueueCount.textContent = activeCount;
  dom.badgeQueueCountMobile.textContent = activeCount;
  dom.metricActiveTasks.textContent = activeCount;
}

// ===================================================================
// SETTINGS & COOKIE IMPORTER LOGIC
// ===================================================================
function initSettingsAndCookies() {
  // DoH Choices
  document.querySelectorAll('.doh-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.doh-choice').forEach(b => {
        b.classList.remove('active', 'bg-primary-fixed/40', 'border-primary-fixed');
        b.classList.add('bg-surface-container-low', 'border-transparent');
        b.querySelector('.material-symbols-outlined').textContent = 'radio_button_unchecked';
        b.querySelector('.material-symbols-outlined').className = 'material-symbols-outlined text-[16px] text-outline';
      });
      btn.classList.add('active', 'bg-primary-fixed/40', 'border-primary-fixed');
      btn.classList.remove('bg-surface-container-low', 'border-transparent');
      btn.querySelector('.material-symbols-outlined').textContent = 'check_circle';
      btn.querySelector('.material-symbols-outlined').className = 'material-symbols-outlined text-[16px] text-primary';

      state.settings.dohProvider = btn.dataset.provider;
      dom.topDohBadge.textContent = `DoH: ${state.settings.dohProvider === 'google' ? '8.8.8.8' : state.settings.dohProvider === 'cloudflare' ? '1.1.1.1' : '9.9.9.9'}`;
    });
  });

  // DoH Ping Test
  dom.btnTestDoh.addEventListener('click', async () => {
    setButtonLoading(dom.btnTestDoh, dom.btnTestDohText, true, 'Testing...');
    dom.dohBenchmarkResult.textContent = 'Menghubungkan ke DoH resolver...';

    try {
      const res = await fetch('/api/doh/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: state.settings.dohProvider,
          domain: 'instagram.com'
        })
      });

      const data = await res.json();
      setButtonLoading(dom.btnTestDoh, dom.btnTestDohText, false, 'Test DNS Bypass');

      if (data.success) {
        dom.dohLatencyLabel.textContent = `Ping: ${data.latency_ms}ms`;
        dom.dohBenchmarkResult.textContent = `DoH ${data.provider.toUpperCase()} sukses bypass ISP! Resolusi: ${data.latency_ms}ms`;
        showToast(`DoH ${data.provider} aktif: respon ${data.latency_ms}ms!`, 'success');
      } else {
        dom.dohBenchmarkResult.textContent = `Uji DoH gagal: ${data.error}`;
        showToast('Gagal terhubung ke server DoH.', 'error');
      }
    } catch (err) {
      setButtonLoading(dom.btnTestDoh, dom.btnTestDohText, false, 'Test DNS Bypass');
      dom.dohBenchmarkResult.textContent = `Kesalahan: ${err.message}`;
    }
  });

  // Thread slider
  dom.threadSlider.addEventListener('input', (e) => {
    const val = e.target.value;
    dom.threadValueBadge.textContent = `${val} Threads`;
    state.settings.threads = parseInt(val, 10);
  });

  // Purge cache
  dom.btnPurgeCache.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/cache/purge', { method: 'POST' });
      const data = await res.json();
      showToast(data.message || 'Cache berhasil dibersihkan!', 'success');
    } catch (err) {
      showToast(`Error purge cache: ${err.message}`, 'error');
    }
  });

  // Cookie File Browse
  dom.btnBrowseCookieFile.addEventListener('click', () => {
    dom.cookieFileInput.click();
  });

  dom.cookieFileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    showToast('Mengunggah cookies.txt...', 'info');

    try {
      const res = await fetch('/api/cookies/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        checkCookieStatus();
      } else {
        showToast(data.detail || 'Gagal mengimpor cookies.', 'error');
      }
    } catch (err) {
      showToast(`Error upload cookie: ${err.message}`, 'error');
    }
  });

  // Cookie Paste Toggle
  dom.btnToggleCookiePaste.addEventListener('click', () => {
    dom.cookiePasteContainer.classList.toggle('hidden');
    dom.cookiePasteContainer.classList.toggle('flex');
  });

  // Cookie Text Save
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
      showToast(`Error save cookie: ${err.message}`, 'error');
    }
  });

  // Delete cookies
  dom.btnDeleteCookies.addEventListener('click', async () => {
    if (!confirm('Hapus file cookies.txt?')) return;
    try {
      const res = await fetch('/api/cookies', { method: 'DELETE' });
      const data = await res.json();
      showToast(data.message, 'info');
      checkCookieStatus();
    } catch (err) {
      showToast(`Error: ${err.message}`, 'error');
    }
  });

  // Save all settings
  dom.btnSaveAllSettings.addEventListener('click', () => {
    state.settings.downloadFolder = dom.inputDownloadFolder.value.trim();
    state.settings.customDoh = dom.customDohInput.value.trim();
    state.settings.threads = parseInt(dom.threadSlider.value, 10);

    localStorage.setItem('omnifetch_folder', state.settings.downloadFolder);
    localStorage.setItem('omnifetch_doh_provider', state.settings.dohProvider);
    localStorage.setItem('omnifetch_custom_doh', state.settings.customDoh);
    localStorage.setItem('omnifetch_threads', state.settings.threads);

    dom.labelDownloadFolder.textContent = state.settings.downloadFolder;
    showToast('Konfigurasi berhasil disimpan!', 'success');
  });
}

async function checkCookieStatus() {
  try {
    const res = await fetch('/api/cookies/status');
    const data = await res.json();
    state.cookies = data;

    if (data.active) {
      dom.cookieStatusBadge.textContent = 'Active Session';
      dom.cookieStatusBadge.className = 'text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-white font-bold';
      dom.cookieStatusDot.className = 'w-2 h-2 rounded-full bg-secondary animate-pulse';
      dom.cookieDetailsTitle.textContent = `Aktif: ${data.total_cookies} Cookies Terdaftar`;
      dom.cookieSizeText.textContent = `${(data.size_bytes / 1024).toFixed(1)} KB`;

      dom.topCookiePill.className = 'hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border bg-secondary/10 border-secondary/30 text-secondary cursor-pointer';
      dom.topCookieText.textContent = `Cookies: ${data.total_cookies} Aktif (IG/FB)`;

      if (data.domains && data.domains.length > 0) {
        dom.cookieDomainsStrip.innerHTML = data.domains.map(d => `<span class="px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-mono text-[9px]">${escapeHtml(d)}</span>`).join('');
      }
    } else {
      dom.cookieStatusBadge.textContent = 'Not Configured';
      dom.cookieStatusBadge.className = 'text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-medium';
      dom.cookieStatusDot.className = 'w-2 h-2 rounded-full bg-outline-variant';
      dom.cookieDetailsTitle.textContent = 'Belum Ada Cookies (Mode Publik)';
      dom.cookieSizeText.textContent = '0 Bytes';

      dom.topCookiePill.className = 'hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border bg-surface-container-low border-outline-variant/20 text-on-surface-variant cursor-pointer';
      dom.topCookieText.textContent = 'Cookies: Kosong';
    }
  } catch (err) {
    console.error('Check cookie status error', err);
  }
}

function resetSettingsDefaults() {
  dom.threadSlider.value = 8;
  dom.threadValueBadge.textContent = '8 Threads';
  dom.inputDownloadFolder.value = 'D:\\Rizkia\\Project Software\\Video Downloader\\Downloads';
  showToast('Pengaturan dikembalikan ke default.', 'info');
}

// ===================================================================
// DOWNLOAD EXECUTION HELPERS
// ===================================================================
async function saveItemToLocal(item, notify = true) {
  if (notify) showToast(`Menyimpan media: ${item.title}...`, 'info');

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
      if (notify) showToast(`Berhasil disimpan! (${data.size_mb} MB) -> ${data.filename}`, 'success');
      addToHistory({
        title: data.filename || item.title,
        platform: item.extractor || 'Media',
        size: `${data.size_mb} MB`,
        duration: item.duration || '00:30',
        thumbnail: item.thumbnail,
        url: item.url,
        time: new Date().toLocaleTimeString()
      });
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

  const dlUrl = `/api/download?${params.toString()}`;
  showToast(`Mulai streaming download: ${item.title}`, 'info');

  const a = document.createElement('a');
  a.href = dlUrl;
  a.setAttribute('download', item.title);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ===================================================================
// PREVIEW MODAL
// ===================================================================
function initPreviewModal() {
  dom.btnClosePreviewModal.addEventListener('click', closePreviewModal);
  dom.previewModal.addEventListener('click', (e) => {
    if (e.target === dom.previewModal) closePreviewModal();
  });

  dom.btnModalSaveLocal.addEventListener('click', () => {
    if (state.activeItem) {
      saveItemToLocal(state.activeItem);
    }
  });
}

function openPreviewModal(item) {
  dom.previewModalTitle.textContent = item.title;
  dom.previewModalSubtitle.textContent = `Platform: ${item.extractor} · Format: ${item.format.toUpperCase()}`;
  dom.previewModalDetails.textContent = `${item.size_human || 'Direct'} · ${item.quality || 'HD Source'}`;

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

// ===================================================================
// UTILITY FUNCTIONS & TOAST
// ===================================================================
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  const bg = type === 'success' 
    ? 'bg-primary-container text-white shadow-md' 
    : type === 'error' 
      ? 'bg-error text-white shadow-md' 
      : 'bg-surface-container-lowest/95 text-on-surface border border-white/80 shadow-lg';
      
  const icon = type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info';

  toast.className = `p-2.5 sm:p-3 rounded-2xl flex items-center gap-2 text-xs font-semibold backdrop-blur-xl transition-all duration-300 pointer-events-auto transform translate-y-2 opacity-0 ${bg}`;
  toast.innerHTML = `
    <span class="material-symbols-outlined text-[17px] shrink-0">${icon}</span>
    <span class="truncate flex-1">${escapeHtml(message)}</span>
  `;

  dom.toastContainer.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function setButtonLoading(button, textElement, isLoading, text) {
  if (isLoading) {
    button.disabled = true;
    button.classList.add('opacity-75', 'cursor-not-allowed');
    if (textElement) textElement.textContent = text;
  } else {
    button.disabled = false;
    button.classList.remove('opacity-75', 'cursor-not-allowed');
    if (textElement) textElement.textContent = text;
  }
}

function addToHistory(item) {
  state.history.unshift(item);
  if (state.history.length > 20) state.history.pop();
  localStorage.setItem('omnifetch_history', JSON.stringify(state.history));
  renderRecentCards();
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}
