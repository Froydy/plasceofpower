let appData = {
  scheduleMain: {},
  scheduleSummer: {},
  trainers: {},
  galleryMain: [],
  gallerySummer: [],
  pricing: []
};

let currentDayMain = 'mon';
let currentDaySummer = 'mon';

document.addEventListener('DOMContentLoaded', () => {
  fetchData();

  // Sidebar mobile toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');

  if (mobileToggle && sidebar && sidebarOverlay) {
    const closeSidebar = () => {
      sidebar.classList.remove('open');
      sidebarOverlay.classList.remove('active');
    };
    
    mobileToggle.addEventListener('click', () => {
      sidebar.classList.add('open');
      sidebarOverlay.classList.add('active');
    });

    sidebarOverlay.addEventListener('click', closeSidebar);
    
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
      item.addEventListener('click', () => {
        if (window.innerWidth < 1024) closeSidebar();
      });
    });
  }

  // Tab switching
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(n => n.classList.remove('active'));

      item.classList.add('active');
      const target = item.getAttribute('data-target');
      document.getElementById(target).classList.add('active');
      document.getElementById('pageTitle').textContent = item.textContent.replace(/[🏠👤📅☀️🖼🎟]/g, '').trim();
    });
  });

  // Schedule tabs
  document.querySelectorAll('#schedMainTabs .sched-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#schedMainTabs .sched-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentDayMain = tab.getAttribute('data-day');
      document.getElementById('schedMainDayTitle').textContent = tab.textContent;
      renderScheduleMain();
    });
  });

  document.querySelectorAll('#schedSummerTabs .sched-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#schedSummerTabs .sched-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentDaySummer = tab.getAttribute('data-day');
      document.getElementById('schedSummerDayTitle').textContent = tab.textContent;
      renderScheduleSummer();
    });
  });

  // Save changes button
  document.getElementById('saveDataBtn').addEventListener('click', saveData);

  // Forms
  document.getElementById('trainerForm').addEventListener('submit', saveTrainer);
  document.getElementById('scheduleForm').addEventListener('submit', saveSchedule);
  document.getElementById('pricingForm').addEventListener('submit', savePricing);
});

async function fetchData() {
  try {
    const res = await fetch('/api/data');
    if (res.ok) {
      appData = await res.json();
      appData.scheduleMain = appData.scheduleMain || {};
      appData.scheduleSummer = appData.scheduleSummer || {};
      appData.trainers = appData.trainers || {};
      appData.galleryMain = appData.galleryMain || [];
      appData.gallerySummer = appData.gallerySummer || [];
      appData.pricing = appData.pricing || [];
      renderAll();
    }
  } catch (err) {
    showMsg('Помилка завантаження даних', 'error');
  }
}

async function saveData() {
  const btn = document.getElementById('saveDataBtn');
  btn.textContent = 'Збереження...';
  try {
    const res = await fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appData)
    });
    if (res.ok) {
      showMsg('Всі зміни успішно збережено!', 'success');
    } else {
      showMsg('Помилка збереження', 'error');
    }
  } catch (err) {
    showMsg('Помилка збереження', 'error');
  }
  btn.textContent = 'Зберегти всі зміни';
}

function showMsg(msg, type) {
  const el = document.getElementById('statusMsg');
  el.textContent = msg;
  el.className = 'status-msg ' + type;
  setTimeout(() => el.className = 'status-msg', 3000);
}

function renderAll() {
  renderTrainers();
  renderScheduleMain();
  renderScheduleSummer();
  renderGalleryMain();
  renderGallerySummer();
  renderVideos('videosMain');
  renderVideos('videosSummer');
  renderPricing();
}

// --- TRAINERS ---
function renderTrainers() {
  const tbody = document.getElementById('trainersTableBody');
  tbody.innerHTML = '';

  const sortedTrainers = Object.entries(appData.trainers).map(([id, t]) => ({ id, ...t }));
  sortedTrainers.sort((a, b) => (a.order || 0) - (b.order || 0));

  for (const t of sortedTrainers) {
    let photo = t.images && t.images[0] ? t.images[0] : '';
    if (photo.startsWith('./')) photo = '.' + photo; // turn ./img into ../img for admin
    else if (!photo.startsWith('http') && !photo.startsWith('/')) photo = '../' + photo;

    tbody.innerHTML += `
      <tr>
        <td data-label="Фото"><img src="${photo}" class="thumb-img" alt=""></td>
        <td data-label="Ім'я">${t.name}</td>
        <td data-label="Посада">${t.role}</td>
        <td data-label="Дії">
          <div class="action-btns">
            <button class="btn btn-sm btn-secondary" onclick="editTrainer('${t.id}')">Редагувати</button>
            <button class="btn btn-sm btn-outline" onclick="deleteTrainer('${t.id}')">Видалити</button>
          </div>
        </td>
      </tr>
    `;
  }
}

function openTrainerModal() {
  document.getElementById('trainerForm').reset();
  document.getElementById('trainerId').value = '';
  document.getElementById('trainerModalTitle').textContent = 'Додати тренера';
  openModal('trainerModal');
}

function editTrainer(id) {
  const t = appData.trainers[id];
  document.getElementById('trainerId').value = id;
  document.getElementById('trName').value = t.name || '';
  document.getElementById('trRole').value = t.role || '';
  document.getElementById('trPhoto').value = t.images?.[0] || '';
  document.getElementById('trExperience').value = t.experience || '';
  document.getElementById('trSpec').value = t.specialization || '';
  document.getElementById('trPricePers').value = t.pricePersonal || '';
  document.getElementById('trPriceGroup').value = t.priceGroup || '';
  document.getElementById('trInsta').value = t.instagram || '';
  document.getElementById('trainerModalTitle').textContent = 'Редагувати тренера';
  openModal('trainerModal');
}

function saveTrainer(e) {
  e.preventDefault();
  const oldId = document.getElementById('trainerId').value;
  const newId = oldId || 'tr_' + Date.now().toString(36);
  const t = {
    name: document.getElementById('trName').value,
    role: document.getElementById('trRole').value,
    images: [document.getElementById('trPhoto').value],
    badge: 'PLACE OF POWER EXPERT',
    experience: document.getElementById('trExperience').value,
    specialization: document.getElementById('trSpec').value,
    pricePersonal: document.getElementById('trPricePers').value,
    priceGroup: document.getElementById('trPriceGroup').value,
    instagram: document.getElementById('trInsta').value,
    imagePosition: 'center'
  };

  const existing = appData.trainers[oldId] || appData.trainers[newId];
  t.order = existing && existing.order ? existing.order : Date.now();

  if (oldId && oldId !== newId) {
    delete appData.trainers[oldId];
  }
  appData.trainers[newId] = t;

  closeModals();
  renderAll();
  showMsg('Тренера додано/змінено. Не забудьте зберегти всі зміни.', 'success');
}

function deleteTrainer(id) {
  if (confirm('Ви впевнені, що хочете видалити цього тренера?')) {
    delete appData.trainers[id];
    renderAll();
    showMsg('Тренера видалено. Не забудьте зберегти всі зміни.', 'success');
  }
}


// --- SCHEDULE ---
function renderScheduleMain() {
  const tbody = document.getElementById('schedMainTableBody');
  tbody.innerHTML = '';
  const dayData = appData.scheduleMain[currentDayMain] || [];
  dayData.forEach((s, i) => {
    tbody.innerHTML += `
      <tr>
        <td data-label="Час">${s.time}</td>
        <td data-label="Назва">${s.name}</td>
        <td data-label="Тренер">${s.trainer}</td>
        <td data-label="Абревіатура"><span class="sched-tag tag-${s.tag}">${s.abbr || s.name}</span></td>
        <td data-label="Дії">
          <div class="action-btns">
            <button class="btn btn-sm btn-secondary" onclick="editSchedule('main', '${currentDayMain}', ${i})">Редагувати</button>
            <button class="btn btn-sm btn-outline" onclick="deleteSchedule('main', '${currentDayMain}', ${i})">Видалити</button>
          </div>
        </td>
      </tr>
    `;
  });
}

function renderScheduleSummer() {
  const tbody = document.getElementById('schedSummerTableBody');
  tbody.innerHTML = '';
  const dayData = appData.scheduleSummer[currentDaySummer] || [];
  dayData.forEach((s, i) => {
    tbody.innerHTML += `
      <tr>
        <td data-label="Час">${s.time}</td>
        <td data-label="Назва">${s.name}</td>
        <td data-label="Тренер">${s.trainer}</td>
        <td data-label="Абревіатура"><span class="sched-tag tag-${s.tag}">${s.abbr || s.name}</span></td>
        <td data-label="Дії">
          <div class="action-btns">
            <button class="btn btn-sm btn-secondary" onclick="editSchedule('summer', '${currentDaySummer}', ${i})">Редагувати</button>
            <button class="btn btn-sm btn-outline" onclick="deleteSchedule('summer', '${currentDaySummer}', ${i})">Видалити</button>
          </div>
        </td>
      </tr>
    `;
  });
}

function openScheduleModal(type) {
  document.getElementById('scheduleForm').reset();
  document.getElementById('schedType').value = type;
  document.getElementById('schedDay').value = type === 'main' ? currentDayMain : currentDaySummer;
  document.getElementById('schedIndex').value = '';
  document.getElementById('scheduleModalTitle').textContent = 'Додати заняття';

  populateTrainerSelect();
  updateActivityColor(document.getElementById('schActivity'));

  openModal('scheduleModal');
}

function editSchedule(type, day, index) {
  const s = type === 'main' ? appData.scheduleMain[day][index] : appData.scheduleSummer[day][index];
  document.getElementById('schedType').value = type;
  document.getElementById('schedDay').value = day;
  document.getElementById('schedIndex').value = index;

  const [h, m] = (s.time || '').split(':');
  document.getElementById('schHour').value = h || '';
  document.getElementById('schMinute').value = m || '';

  populateTrainerSelect(s.trainer);

  const activitySelect = document.getElementById('schActivity');
  activitySelect.value = s.tag || 'fnk';
  updateActivityColor(activitySelect);

  document.getElementById('scheduleModalTitle').textContent = 'Редагувати заняття';
  openModal('scheduleModal');
}

function saveSchedule(e) {
  e.preventDefault();
  const type = document.getElementById('schedType').value;
  const day = document.getElementById('schedDay').value;
  const index = document.getElementById('schedIndex').value;

  const acts = {
    'fnk': { name: 'Функціональні', tag: 'fnk', abbr: 'ФНК' },
    'df': { name: 'Дитячий фітнес', tag: 'df', abbr: 'ДФ' },
    'lfk': { name: 'ЛФК', tag: 'lfk', abbr: 'ЛФК' },
    'roz': { name: 'Розтяжка', tag: 'roz', abbr: 'РОЗ' }
  };
  const act = acts[document.getElementById('schActivity').value] || acts['fnk'];

  const h = document.getElementById('schHour').value.padStart(2, '0');
  const m = document.getElementById('schMinute').value.padStart(2, '0');

  const obj = {
    time: `${h}:${m}`,
    name: act.name,
    trainer: document.getElementById('schTrainer').value,
    tag: act.tag,
    abbr: act.abbr,
  };

  const target = type === 'main' ? appData.scheduleMain : appData.scheduleSummer;
  if (!target[day]) target[day] = [];

  if (index === '') {
    target[day].push(obj);
    // Sort by time
    target[day].sort((a, b) => a.time.localeCompare(b.time));
  } else {
    target[day][index] = obj;
  }

  closeModals();
  renderAll();
  showMsg('Розклад оновлено. Не забудьте зберегти всі зміни.', 'success');
}

function deleteSchedule(type, day, index) {
  if (confirm('Видалити це заняття?')) {
    const target = type === 'main' ? appData.scheduleMain : appData.scheduleSummer;
    target[day].splice(index, 1);
    renderAll();
  }
}

function populateTrainerSelect(selectedTrainer = '') {
  const sel = document.getElementById('schTrainer');
  sel.innerHTML = '';

  const trainers = Object.values(appData.trainers);
  trainers.forEach(t => {
    const parts = t.name.split(' ');
    let formattedName = t.name;
    if (parts.length >= 2) {
      formattedName = `${parts[0]} ${parts[1].charAt(0)}.`;
    }
    const option = document.createElement('option');
    option.value = formattedName;
    option.textContent = formattedName;
    if (formattedName === selectedTrainer || t.name === selectedTrainer) {
      option.selected = true;
    }
    sel.appendChild(option);
  });

  if (selectedTrainer && !Array.from(sel.options).some(o => o.value === selectedTrainer)) {
    const option = document.createElement('option');
    option.value = selectedTrainer;
    option.textContent = selectedTrainer;
    option.selected = true;
    sel.appendChild(option);
  }
}

function updateActivityColor(select) {
  select.className = 'sched-tag tag-' + select.value;
}

// --- GALLERY ---
let currentMainCat = 'gym';
let currentSummerCat = 'gym';

function setGalleryFilter(type, cat) {
  if (type === 'main') {
    currentMainCat = cat;
    renderGalleryMain();
  } else {
    currentSummerCat = cat;
    renderGallerySummer();
  }
}

function renderGalleryMain() {
  const grid = document.getElementById('galMainGrid');
  if (!grid) return;

  // Update counts
  const counts = { gym: 0, group: 0, bar: 0, sauna: 0, reception: 0 };
  appData.galleryMain.forEach(g => {
    if (counts[g.cat] !== undefined) counts[g.cat]++;
  });

  for (const cat in counts) {
    const el = document.getElementById('countMain' + cat.charAt(0).toUpperCase() + cat.slice(1));
    if (el) el.textContent = counts[cat];
  }

  // Update active button
  document.querySelectorAll('#galMainFilters .gal-filter').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('onclick').includes(currentMainCat));
  });

  // Render grid
  const filtered = appData.galleryMain.filter(g => g.cat === currentMainCat);
  grid.innerHTML = filtered.map(g => {
    let src = g.src;
    if (src.startsWith('./')) src = '.' + src;
    else if (!src.startsWith('http') && !src.startsWith('/')) src = '../' + src;
    return `
    <div class="admin-gal-item">
      <img src="${src}" alt="photo">
      <button class="delete-btn" onclick="deleteGalleryPhoto('main', '${g.id}')">×</button>
    </div>
  `}).join('');
}

function renderGallerySummer() {
  const grid = document.getElementById('galSummerGrid');
  if (!grid) return;

  document.getElementById('countSummerGym').textContent = appData.gallerySummer.length;

  grid.innerHTML = appData.gallerySummer.map(g => {
    let src = g.src;
    if (src.startsWith('./')) src = '.' + src;
    else if (!src.startsWith('http') && !src.startsWith('/')) src = '../' + src;
    return `
    <div class="admin-gal-item">
      <img src="${src}" alt="photo">
      <button class="delete-btn" onclick="deleteGalleryPhoto('summer', '${g.id}')">×</button>
    </div>
  `}).join('');
}

function handleDrop(e, type) {
  e.preventDefault();
  const zone = e.currentTarget;
  zone.classList.remove('dragover');
  handleFilesUpload(e.dataTransfer.files, type);
}

// Ensure dragover highlights zone
document.addEventListener('DOMContentLoaded', () => {
  ['uploadZoneMain', 'uploadZoneSummer'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('dragenter', e => { e.preventDefault(); el.classList.add('dragover'); });
      el.addEventListener('dragleave', e => { e.preventDefault(); el.classList.remove('dragover'); });
    }
  });
});

// Helper to convert any image file to WebP base64
async function convertFileToWebpBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        // Convert to WebP, 85% quality
        resolve(canvas.toDataURL('image/webp', 0.85));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadTrainerPhoto(files) {
  if (!files || !files.length) return;
  const file = files[0];
  if (file.type && !file.type.startsWith('image/')) return;
  if (!file.type && !file.name.match(/\.(jpe?g|png|webp|gif|heic|bmp)$/i)) return;

  showMsg('Завантаження фото...', 'success');
  try {
    const base64 = await convertFileToWebpBase64(file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: base64, folder: 'img' })
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById('trPhoto').value = '/' + data.src.replace(/^\.\//, '');
      showMsg('Фото тренера завантажено!', 'success');
    }
  } catch (e) {
    console.error('Upload failed:', e);
    showMsg('Помилка завантаження фото', 'error');
  }
}

async function handleFilesUpload(files, type) {
  if (!files || !files.length) return;
  const targetCat = type === 'main' ? currentMainCat : 'gym';
  const arr = type === 'main' ? appData.galleryMain : appData.gallerySummer;
  const folder = type;

  showMsg('Завантаження фото...', 'success');

  for (const file of files) {
    if (file.type && !file.type.startsWith('image/')) continue;
    if (!file.type && !file.name.match(/\.(jpe?g|png|webp|gif|heic|bmp)$/i)) continue;

    try {
      const base64 = await convertFileToWebpBase64(file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, folder })
      });
      const data = await res.json();
      if (data.success) {

        let label = '';
        if (type === 'main') {
          if (targetCat === 'gym') label = 'Зал';
          else if (targetCat === 'group') label = 'Групові тренування';
          else if (targetCat === 'bar') label = 'Бар';
          else if (targetCat === 'sauna') label = 'Солярій';
          else if (targetCat === 'reception') label = 'Рецепція';
        } else {
          label = 'Літній майданчик';
        }

        arr.unshift({
          id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
          cat: targetCat,
          src: '/' + data.src.replace(/^\.\//, ''), // store as absolute path like /img/...
          alt: label,
          label: label
        });
      }
    } catch (e) {
      console.error('Upload failed:', e);
      showMsg('Помилка завантаження фото', 'error');
    }
  }

  if (type === 'main') renderGalleryMain();
  else renderGallerySummer();

  showMsg('Фото завантажено! Не забудьте зберегти зміни.', 'success');
}

function deleteGalleryPhoto(type, id) {
  if (confirm('Видалити фото?')) {
    const arr = type === 'main' ? appData.galleryMain : appData.gallerySummer;
    const idx = arr.findIndex(x => x.id === id);
    if (idx !== -1) {
      arr.splice(idx, 1);
      if (type === 'main') renderGalleryMain();
      else renderGallerySummer();
    }
  }
}

// --- PRICING ---
function renderPricing() {
  const tbody = document.getElementById('pricingTableBody');
  tbody.innerHTML = '';
  appData.pricing.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td data-label="Назва (Badge)">${p.badge}</td>
        <td data-label="Ціна">${p.amount} ${p.curr}</td>
        <td data-label="Популярний">${p.isPopular ? 'Так' : 'Ні'}</td>
        <td data-label="Дії">
          <div class="action-btns">
            <button class="btn btn-sm btn-secondary" onclick="editPricing('${p.id}')">Редагувати</button>
            <button class="btn btn-sm btn-outline" onclick="deletePricing('${p.id}')">Видалити</button>
          </div>
        </td>
      </tr>
    `;
  });
}

function openPricingModal() {
  document.getElementById('pricingForm').reset();
  document.getElementById('prId').value = '';
  document.getElementById('pricingModalTitle').textContent = 'Додати абонемент';
  openModal('pricingModal');
}

function editPricing(id) {
  const p = appData.pricing.find(x => x.id === id);
  if (!p) return;

  document.getElementById('prId').value = p.id;
  document.getElementById('prBadge').value = p.badge;
  document.getElementById('prAmount').value = p.amount;
  document.getElementById('prFeatures').value = p.features.join('\n');
  document.getElementById('prBtnText').value = p.btnText;
  document.getElementById('prBtnHref').value = p.btnHref;
  document.getElementById('prPopular').checked = p.isPopular;

  document.getElementById('pricingModalTitle').textContent = 'Редагувати абонемент';
  openModal('pricingModal');
}

function savePricing(e) {
  e.preventDefault();
  const id = document.getElementById('prId').value;

  const obj = {
    id: id || Date.now().toString(36),
    badge: document.getElementById('prBadge').value,
    amount: document.getElementById('prAmount').value,
    curr: '₴',
    features: document.getElementById('prFeatures').value.split('\n').map(x => x.trim()).filter(x => x),
    btnText: document.getElementById('prBtnText').value,
    btnHref: document.getElementById('prBtnHref').value,
    isPopular: document.getElementById('prPopular').checked,
    delay: 0
  };

  if (id) {
    const idx = appData.pricing.findIndex(x => x.id === id);
    if (idx !== -1) appData.pricing[idx] = obj;
  } else {
    appData.pricing.push(obj);
  }

  closeModals();
  renderAll();
}

function deletePricing(id) {
  if (confirm('Видалити цей абонемент?')) {
    const idx = appData.pricing.findIndex(x => x.id === id);
    if (idx !== -1) {
      appData.pricing.splice(idx, 1);
      renderAll();
    }
  }
}

// --- MODALS ---
function openModal(id) {
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById(id).classList.add('active');
}

function closeModals() {
  document.getElementById('modalOverlay').classList.remove('active');
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}

// --- VIDEOS ---
function renderVideos(cat) {
  const gridId = cat === 'videosMain' ? 'videosMainGrid' : 'videosSummerGrid';
  const grid = document.getElementById(gridId);
  if (!grid) return;

  const list = appData[cat] || [];
  grid.innerHTML = '';

  list.forEach((item, index) => {
    grid.innerHTML += `
      <div class="admin-video-item">
        <div class="admin-video-thumb">
          <img src="https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg" alt="Video">
          <div class="play-icon"></div>
        </div>
        <button class="delete-btn" onclick="deleteVideo('${cat}', ${index})" title="Видалити">×</button>
      </div>
    `;
  });
}

function addVideoInline(cat) {
  const isMain = cat === 'videosMain';
  const urlInput = document.getElementById(isMain ? 'videoYtUrlMain' : 'videoYtUrlSummer');

  let url = urlInput.value.trim();

  if (!url) {
    showMsg('Введіть посилання на відео', 'error');
    return;
  }

  // Extract YouTube ID
  let videoId = url;
  const ytMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
  if (ytMatch) {
    videoId = ytMatch[1];
  } else if (url.length === 11) {
    // Already an ID
    videoId = url;
  } else {
    showMsg('Некоректне посилання на YouTube', 'error');
    return;
  }

  if (!appData[cat]) appData[cat] = [];

  appData[cat].unshift({
    id: 'v_' + Date.now().toString(36),
    videoId: videoId
  });

  urlInput.value = '';

  renderVideos(cat);
  showMsg('Відео додано! Не забудьте зберегти.', 'success');
}

function deleteVideo(cat, index) {
  if (!confirm('Видалити відео?')) return;
  appData[cat].splice(index, 1);
  renderVideos(cat);
  showMsg('Відео видалено. Не забудьте зберегти.', 'success');
}
