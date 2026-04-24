/* ===================== CHILD CARE - SCRIPT.JS ===================== */

const ACCOUNTS = {
  crianca: { password: '1234', type: 'child' },
  responsavel: { password: '1234', type: 'parent' }
};

let state = {
  currentUser: null,
  userType: null,
  loginTab: 'crianca',

  childProfile: {
    name: 'Pequenino',
    age: 8,
    avatar: '😊'
  },

  studyTasks: [
    { id: 1, text: 'Lição de Matemática', done: false },
    { id: 2, text: 'Ler livro de Português', done: false },
    { id: 3, text: 'Exercícios de Ciências', done: false }
  ],

  routineTasks: [
    { id: 1, text: 'Escovar os dentes', time: '07:00', cat: 'higiene', done: false },
    { id: 2, text: 'Café da manhã', time: '07:30', cat: 'refeicao', done: false },
    { id: 3, text: 'Estudar por 1 hora', time: '14:00', cat: 'estudo', done: false },
    { id: 4, text: 'Lanche da tarde', time: '16:00', cat: 'refeicao', done: false },
    { id: 5, text: 'Dormir', time: '21:00', cat: 'sono', done: false }
  ],

  stars: 3,
  messages: [],
  childLocation: null,
  nextTaskId: 100,
  nextRoutineId: 100,

  maps: {
    child: null,
    parent: null,
    childMarker: null,
    parentMarker: null,
    knownMarkers: []
  }
};

const LOCATIONS = {
  casa:   { name: 'Casa', emoji: '🏠', lat: -23.5505, lng: -46.6333 },
  escola: { name: 'Escola', emoji: '🏫', lat: -23.5560, lng: -46.6390 },
  parque: { name: 'Parque', emoji: '🌳', lat: -23.5470, lng: -46.6280 },
  avos:   { name: 'Avós', emoji: '👴', lat: -23.5540, lng: -46.6420 }
};

const LEVELS = [
  { name: 'Iniciante', max: 10 },
  { name: 'Explorador', max: 25 },
  { name: 'Aventureiro', max: 50 },
  { name: 'Herói', max: 80 },
  { name: 'Lenda', max: Infinity }
];

const CELEBRATIONS = [
  { emoji: '🎉', title: 'Incrível!', msg: 'Você completou uma tarefa! Continue assim!' },
  { emoji: '⭐', title: 'Muito bem!', msg: 'Você ganhou uma estrela!' },
  { emoji: '🏆', title: 'Campeão!', msg: 'Que desempenho fantástico!' },
  { emoji: '🚀', title: 'Decolando!', msg: 'Você está arrasando!' },
  { emoji: '💪', title: 'Poderoso!', msg: 'Cada tarefa te deixa mais forte!' }
];

/* ===================== LOGIN ===================== */

function switchLoginTab(tab) {
  state.loginTab = tab;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
  document.getElementById('login-error').textContent = '';
}

function fillDemo(type) {
  switchLoginTab(type);
  document.getElementById('login-user').value = type;
  document.getElementById('login-pass').value = '1234';
}

function handleLogin() {
  const user = document.getElementById('login-user').value.trim().toLowerCase();
  const pass = document.getElementById('login-pass').value;
  const errorEl = document.getElementById('login-error');

  if (!user || !pass) {
    errorEl.textContent = 'Preencha usuário e senha!';
    return;
  }

  const account = ACCOUNTS[user];
  if (!account || account.password !== pass) {
    errorEl.textContent = 'Usuário ou senha incorretos!';
    shakeElement(document.querySelector('.login-form'));
    return;
  }

  if (account.type !== state.loginTab) {
    errorEl.textContent = `Esta conta é do tipo "${account.type === 'child' ? 'Criança' : 'Responsável'}". Selecione a aba correta.`;
    return;
  }

  state.currentUser = user;
  state.userType = account.type;

  if (account.type === 'child') {
    showScreen('screen-child');
    initChildDashboard();
  } else {
    showScreen('screen-parent');
    initParentDashboard();
  }
}

function logout() {
  state.currentUser = null;
  state.userType = null;
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
  document.getElementById('login-error').textContent = '';
  showScreen('screen-login');
  destroyMaps();
}

/* ===================== SCREEN MANAGEMENT ===================== */

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function shakeElement(el) {
  el.style.animation = 'none';
  el.offsetHeight;
  el.style.animation = 'shake 0.4s ease';
  setTimeout(() => { el.style.animation = ''; }, 400);
}

/* ===================== CHILD DASHBOARD ===================== */

function initChildDashboard() {
  updateChildProfile();
  renderStudyTasks();
  renderChildRoutine();
  renderMessages();
  updateStats();
  updateGamification();
  setTimeout(() => initChildMap(), 200);
}

function childNav(sectionId, btn) {
  document.querySelectorAll('.child-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.child-nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(sectionId).classList.add('active');
  btn.classList.add('active');

  if (sectionId === 'child-map' && !state.maps.child) {
    setTimeout(() => initChildMap(), 100);
  }
}

function updateChildProfile() {
  const { name, age, avatar } = state.childProfile;
  document.getElementById('child-display-name').textContent = name;
  document.getElementById('child-display-age').textContent = age;
  document.getElementById('child-avatar').textContent = avatar;
  document.getElementById('child-name-input').value = name;
  document.getElementById('child-age-input').value = age;
  document.getElementById('parent-child-avatar').textContent = avatar;
  document.getElementById('parent-child-name').textContent = name;
}

function saveChildProfile() {
  const name = document.getElementById('child-name-input').value.trim();
  const age = parseInt(document.getElementById('child-age-input').value);

  if (!name) { showToast('Por favor, insira seu nome! 😊'); return; }
  if (!age || age < 1 || age > 18) { showToast('Idade deve ser entre 1 e 18! 🎂'); return; }

  state.childProfile.name = name;
  state.childProfile.age = age;
  updateChildProfile();
  showToast('Perfil salvo com sucesso! ✨');
  celebrate({ emoji: '🎊', title: 'Perfil Atualizado!', msg: `Olá, ${name}! Bem-vindo ao CHILD CARE!` });
}

function setAvatar(emoji) {
  state.childProfile.avatar = emoji;
  document.getElementById('child-avatar').textContent = emoji;
  document.getElementById('parent-child-avatar').textContent = emoji;
  document.querySelectorAll('.avatar-opt').forEach(btn => {
    btn.classList.toggle('selected', btn.textContent === emoji);
  });
  showToast(`Avatar ${emoji} selecionado!`);
}

/* ===================== STUDY TASKS ===================== */

function renderStudyTasks() {
  const list = document.getElementById('study-tasks-list');
  const empty = document.getElementById('study-empty');
  const tasks = state.studyTasks;

  if (tasks.length === 0) {
    list.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    list.innerHTML = tasks.map(task => `
      <div class="task-item ${task.done ? 'done' : ''}" id="task-${task.id}">
        <button class="task-check ${task.done ? 'checked' : ''}" onclick="toggleStudyTask(${task.id})">
          ${task.done ? '✓' : ''}
        </button>
        <span class="task-text">${escHtml(task.text)}</span>
        <button class="task-delete" onclick="deleteStudyTask(${task.id})">🗑</button>
      </div>
    `).join('');
  }

  updateStudiesProgress();
}

function addStudyTask() {
  const input = document.getElementById('new-study-task');
  const text = input.value.trim();
  if (!text) { showToast('Digite uma tarefa primeiro! 📝'); return; }

  state.studyTasks.push({ id: state.nextTaskId++, text, done: false });
  input.value = '';
  renderStudyTasks();
  updateStats();
  showToast('Tarefa adicionada! 📚');
}

function toggleStudyTask(id) {
  const task = state.studyTasks.find(t => t.id === id);
  if (!task) return;

  task.done = !task.done;
  if (task.done) {
    addStar();
    const c = CELEBRATIONS[Math.floor(Math.random() * CELEBRATIONS.length)];
    celebrate(c);
  }

  renderStudyTasks();
  updateStats();
  updateGamification();
  updateParentDashboard();
}

function deleteStudyTask(id) {
  state.studyTasks = state.studyTasks.filter(t => t.id !== id);
  renderStudyTasks();
  updateStats();
  updateParentDashboard();
  showToast('Tarefa removida!');
}

function updateStudiesProgress() {
  const total = state.studyTasks.length;
  const done = state.studyTasks.filter(t => t.done).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  document.getElementById('studies-percent').textContent = pct + '%';
  document.getElementById('studies-progress-bar').style.width = pct + '%';
}

/* ===================== ROUTINE TASKS ===================== */

function renderChildRoutine() {
  const list = document.getElementById('child-routine-list');
  const empty = document.getElementById('routine-empty');
  const tasks = state.routineTasks;

  if (tasks.length === 0) {
    list.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    list.innerHTML = tasks.map(task => `
      <div class="task-item routine-item ${task.done ? 'done' : ''}">
        <button class="task-check ${task.done ? 'checked' : ''}" onclick="toggleRoutineTask(${task.id})">
          ${task.done ? '✓' : ''}
        </button>
        <span class="task-text">${escHtml(task.text)}</span>
        ${task.time ? `<span class="task-time">${task.time}</span>` : ''}
        <span class="task-cat">${getCatEmoji(task.cat)}</span>
      </div>
    `).join('');
  }

  updateRoutineProgress();
}

function toggleRoutineTask(id) {
  const task = state.routineTasks.find(t => t.id === id);
  if (!task) return;

  task.done = !task.done;
  if (task.done) {
    addStar();
    showToast('Atividade concluída! ⭐');
  }

  renderChildRoutine();
  updateStats();
  updateGamification();
  updateParentDashboard();
}

function updateRoutineProgress() {
  const total = state.routineTasks.length;
  const done = state.routineTasks.filter(t => t.done).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  document.getElementById('routine-percent').textContent = pct + '%';
  document.getElementById('routine-progress-bar').style.width = pct + '%';
}

/* ===================== PARENT ROUTINE MANAGER ===================== */

function addRoutineTask() {
  const text = document.getElementById('new-routine-text').value.trim();
  const time = document.getElementById('new-routine-time').value;
  const cat = document.getElementById('new-routine-cat').value;

  if (!text) { showToast('Digite uma atividade!'); return; }

  const newTask = {
    id: state.nextRoutineId++,
    text,
    time: time || '',
    cat,
    done: false
  };

  state.routineTasks.push(newTask);

  document.getElementById('new-routine-text').value = '';
  document.getElementById('new-routine-time').value = '';

  renderParentRoutineList();
  renderChildRoutine();
  updateStats();
  updateParentDashboard();
  showToast('Atividade adicionada à rotina! ✅');
}

function renderParentRoutineList() {
  const list = document.getElementById('parent-routine-list');
  const empty = document.getElementById('parent-routine-empty');
  const tasks = state.routineTasks;

  if (tasks.length === 0) {
    list.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    list.innerHTML = tasks.map(task => `
      <div class="routine-item-parent">
        <div class="routine-item-info">
          <div class="routine-item-name">${escHtml(task.text)}</div>
          <div class="routine-item-meta">
            ${task.time ? `<span class="routine-item-time">⏰ ${task.time}</span>` : ''}
            <span class="routine-item-cat">${getCatEmoji(task.cat)} ${getCatName(task.cat)}</span>
            ${task.done ? '<span style="color:#4CAF50;font-size:0.75rem;font-weight:700;">✓ Concluída</span>' : ''}
          </div>
        </div>
        <button class="btn-delete-routine" onclick="deleteRoutineTask(${task.id})">🗑</button>
      </div>
    `).join('');
  }
}

function deleteRoutineTask(id) {
  state.routineTasks = state.routineTasks.filter(t => t.id !== id);
  renderParentRoutineList();
  renderChildRoutine();
  updateStats();
  updateParentDashboard();
  showToast('Atividade removida!');
}

/* ===================== GAMIFICATION ===================== */

function addStar() {
  state.stars++;
  document.getElementById('child-stars-count').textContent = state.stars;
  document.getElementById('stat-stars').textContent = state.stars;
  document.getElementById('ov-stars').textContent = state.stars;
  updateGamification();
  updateStarsDisplay();
}

function updateGamification() {
  const stars = state.stars;

  let levelIdx = 0;
  let prevMax = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (stars < LEVELS[i].max) { levelIdx = i; break; }
    if (i === LEVELS.length - 1) levelIdx = i;
    prevMax = LEVELS[i].max;
  }

  const level = LEVELS[levelIdx];
  const levelMax = level.max === Infinity ? stars + 10 : level.max;
  const progress = Math.min(((stars - prevMax) / (levelMax - prevMax)) * 100, 100);

  document.getElementById('level-name').textContent = level.name;
  document.getElementById('child-level-badge').textContent = level.name + ' ⭐';
  document.getElementById('level-progress-text').textContent = `${stars} / ${level.max === Infinity ? '∞' : level.max} estrelas`;
  document.getElementById('level-progress-bar').style.width = progress + '%';

  if (stars >= 1) unlockAchievement('ach-1');
  if (stars >= 5) unlockAchievement('ach-2');
  if (stars >= 15) unlockAchievement('ach-3');
  if (stars >= 30) unlockAchievement('ach-4');
}

function unlockAchievement(id) {
  const el = document.getElementById(id);
  if (el && el.classList.contains('locked')) {
    el.classList.remove('locked');
    el.classList.add('unlocked');
  }
}

function updateStarsDisplay() {
  const display = document.getElementById('stars-display');
  if (!display) return;
  display.innerHTML = '';
  for (let i = 0; i < Math.min(state.stars, 30); i++) {
    const chip = document.createElement('div');
    chip.className = 'star-chip';
    chip.textContent = '⭐ Estrela #' + (i + 1);
    display.appendChild(chip);
  }
  if (state.stars === 0) {
    display.innerHTML = '<span style="color:var(--gray);font-size:0.85rem;">Nenhuma estrela conquistada ainda.</span>';
  }
}

/* ===================== STATS ===================== */

function updateStats() {
  const tasksDone = state.studyTasks.filter(t => t.done).length;
  const tasksTotal = state.studyTasks.length;
  const routineDone = state.routineTasks.filter(t => t.done).length;

  document.getElementById('stat-tasks-done').textContent = tasksDone;
  document.getElementById('stat-routine-done').textContent = routineDone;
  document.getElementById('stat-stars').textContent = state.stars;
}

/* ===================== MESSAGES ===================== */

function sendQuickMessage(text) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const msg = {
    id: Date.now(),
    text,
    time: timeStr,
    urgent: text.includes('ajuda') || text.includes('⚠️')
  };

  state.messages.unshift(msg);
  renderMessages();
  renderParentMessages();
  updateParentDashboard();
  showToast('Mensagem enviada! 📤');

  if (msg.urgent) {
    celebrate({ emoji: '⚠️', title: 'Pedido de Ajuda!', msg: 'Responsável foi notificado!' });
  }
}

function renderMessages() {
  const list = document.getElementById('message-list');
  if (!list) return;

  if (state.messages.length === 0) {
    list.innerHTML = '<p style="color:var(--gray);font-size:0.82rem;">Nenhuma mensagem enviada ainda.</p>';
    return;
  }

  list.innerHTML = state.messages.slice(0, 8).map(msg => `
    <div class="msg-item ${msg.urgent ? 'urgent' : ''}">
      <span style="font-size:1.2rem;">${msg.urgent ? '⚠️' : '💬'}</span>
      <span class="msg-text">${escHtml(msg.text)}</span>
      <span class="msg-time">${msg.time}</span>
    </div>
  `).join('');
}

function renderParentMessages() {
  const list = document.getElementById('parent-message-list');
  const empty = document.getElementById('parent-msg-empty');
  if (!list) return;

  if (state.messages.length === 0) {
    list.innerHTML = '';
    if (empty) empty.style.display = 'block';
    return;
  }

  if (empty) empty.style.display = 'none';
  list.innerHTML = state.messages.map(msg => `
    <div class="msg-item ${msg.urgent ? 'urgent' : ''}">
      <span style="font-size:1.2rem;">${msg.urgent ? '⚠️' : '💬'}</span>
      <div style="flex:1;">
        <div class="msg-text">${escHtml(msg.text)}</div>
        <div style="font-size:0.72rem;color:var(--gray);margin-top:2px;">
          De: ${state.childProfile.name} • ${msg.time}
        </div>
      </div>
    </div>
  `).join('');
}

/* ===================== MAP ===================== */

function initChildMap() {
  if (state.maps.child) return;

  const center = [-23.5505, -46.6333];
  const map = L.map('child-map-container', {
    center,
    zoom: 14,
    zoomControl: true,
    scrollWheelZoom: false
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 18
  }).addTo(map);

  Object.entries(LOCATIONS).forEach(([key, loc]) => {
    const marker = L.marker([loc.lat, loc.lng], {
      icon: L.divIcon({
        html: `<div style="
          background:rgba(30,30,30,0.9);
          border:2px solid rgba(233,30,140,0.5);
          border-radius:50%;
          width:36px;height:36px;
          display:flex;align-items:center;justify-content:center;
          font-size:1.1rem;
          box-shadow:0 2px 8px rgba(0,0,0,0.5);
        ">${loc.emoji}</div>`,
        className: '',
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      })
    }).addTo(map);
    marker.bindPopup(`<b>${loc.name}</b>`);
    state.maps.knownMarkers.push(marker);
  });

  state.maps.child = map;

  if (state.childLocation) {
    updateMapMarker(LOCATIONS[state.childLocation]);
  }
}

function initParentMap() {
  if (state.maps.parent) return;

  const center = [-23.5505, -46.6333];
  const map = L.map('parent-map-container', {
    center,
    zoom: 14,
    zoomControl: true,
    scrollWheelZoom: false
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 18
  }).addTo(map);

  Object.entries(LOCATIONS).forEach(([key, loc]) => {
    const marker = L.marker([loc.lat, loc.lng], {
      icon: L.divIcon({
        html: `<div style="
          background:rgba(30,30,30,0.9);
          border:2px solid rgba(233,30,140,0.5);
          border-radius:50%;
          width:36px;height:36px;
          display:flex;align-items:center;justify-content:center;
          font-size:1.1rem;
          box-shadow:0 2px 8px rgba(0,0,0,0.5);
        ">${loc.emoji}</div>`,
        className: '',
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      })
    }).addTo(map);
    marker.bindPopup(`<b>${loc.name}</b>`);
  });

  state.maps.parent = map;

  if (state.childLocation) {
    updateParentMapMarker(LOCATIONS[state.childLocation]);
  }
}

function setChildLocation(locKey) {
  const loc = LOCATIONS[locKey];
  if (!loc) return;

  state.childLocation = locKey;

  document.getElementById('current-loc-text').textContent = `${loc.emoji} ${loc.name}`;
  document.getElementById('parent-loc-text').textContent = `${loc.emoji} ${loc.name}`;
  document.getElementById('parent-loc-text-big').textContent = `${loc.emoji} ${loc.name}`;

  document.querySelectorAll('.loc-btn').forEach(btn => btn.classList.remove('active-loc'));
  document.querySelectorAll('.loc-btn').forEach(btn => {
    if (btn.textContent.includes(loc.emoji)) btn.classList.add('active-loc');
  });

  if (state.maps.child) updateMapMarker(loc);
  if (state.maps.parent) updateParentMapMarker(loc);

  updateParentDashboard();
  showToast(`Localização: ${loc.emoji} ${loc.name}`);
}

function updateMapMarker(loc) {
  const map = state.maps.child;
  if (!map) return;

  if (state.maps.childMarker) {
    state.maps.childMarker.remove();
  }

  state.maps.childMarker = L.marker([loc.lat, loc.lng], {
    icon: L.divIcon({
      html: `<div style="
        background:linear-gradient(135deg,#E91E8C,#C2185B);
        border:3px solid white;
        border-radius:50%;
        width:44px;height:44px;
        display:flex;align-items:center;justify-content:center;
        font-size:1.3rem;
        box-shadow:0 0 20px rgba(233,30,140,0.6);
        animation:pulse 2s infinite;
      ">${state.childProfile.avatar}</div>`,
      className: '',
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    })
  }).addTo(map);

  state.maps.childMarker.bindPopup(`<b>${state.childProfile.name} está aqui!</b><br>${loc.emoji} ${loc.name}`).openPopup();
  map.flyTo([loc.lat, loc.lng], 15, { duration: 1.5 });
}

function updateParentMapMarker(loc) {
  const map = state.maps.parent;
  if (!map) return;

  if (state.maps.parentMarker) {
    state.maps.parentMarker.remove();
  }

  state.maps.parentMarker = L.marker([loc.lat, loc.lng], {
    icon: L.divIcon({
      html: `<div style="
        background:linear-gradient(135deg,#E91E8C,#C2185B);
        border:3px solid white;
        border-radius:50%;
        width:44px;height:44px;
        display:flex;align-items:center;justify-content:center;
        font-size:1.3rem;
        box-shadow:0 0 20px rgba(233,30,140,0.6);
      ">${state.childProfile.avatar}</div>`,
      className: '',
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    })
  }).addTo(map);

  state.maps.parentMarker.bindPopup(`<b>${state.childProfile.name}</b><br>${loc.emoji} ${loc.name}`).openPopup();
  map.flyTo([loc.lat, loc.lng], 15, { duration: 1.5 });
}

function destroyMaps() {
  if (state.maps.child) { state.maps.child.remove(); state.maps.child = null; }
  if (state.maps.parent) { state.maps.parent.remove(); state.maps.parent = null; }
  state.maps.childMarker = null;
  state.maps.parentMarker = null;
  state.maps.knownMarkers = [];
}

/* ===================== PARENT DASHBOARD ===================== */

function initParentDashboard() {
  updateParentDashboard();
  renderParentRoutineList();
  renderParentMessages();
  updateStarsDisplay();
}

function parentNav(sectionId, btn) {
  document.querySelectorAll('.parent-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.sidebar-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(sectionId).classList.add('active');
  btn.classList.add('active');

  const titles = {
    'parent-dashboard': 'Dashboard',
    'parent-location': 'Localização',
    'parent-routine': 'Gerenciar Rotina',
    'parent-progress': 'Monitoramento',
    'parent-messages-view': 'Mensagens'
  };
  document.getElementById('parent-section-title').textContent = titles[sectionId] || 'Dashboard';

  if (sectionId === 'parent-location' && !state.maps.parent) {
    setTimeout(() => initParentMap(), 100);
  }

  if (sectionId === 'parent-progress') {
    updateProgressPanels();
    updateStarsDisplay();
  }

  closeSidebar();
}

function updateParentDashboard() {
  const tasksDone = state.studyTasks.filter(t => t.done).length;
  const tasksTotal = state.studyTasks.length;
  const routineDone = state.routineTasks.filter(t => t.done).length;

  document.getElementById('ov-tasks-done').textContent = tasksDone;
  document.getElementById('ov-tasks-total').textContent = tasksTotal;
  document.getElementById('ov-stars').textContent = state.stars;
  document.getElementById('ov-routine-done').textContent = routineDone;

  const studiesPct = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0;
  const routinePct = state.routineTasks.length > 0
    ? Math.round((routineDone / state.routineTasks.length) * 100) : 0;

  document.getElementById('parent-studies-bar').style.width = studiesPct + '%';
  document.getElementById('parent-studies-pct').textContent = studiesPct + '%';
  document.getElementById('parent-routine-bar').style.width = routinePct + '%';
  document.getElementById('parent-routine-pct').textContent = routinePct + '%';

  if (state.childLocation) {
    const loc = LOCATIONS[state.childLocation];
    document.getElementById('parent-loc-text').textContent = `${loc.emoji} ${loc.name}`;
    document.getElementById('parent-loc-text-big').textContent = `${loc.emoji} ${loc.name}`;
  }

  const lastMsgEl = document.getElementById('parent-last-msg');
  if (state.messages.length > 0) {
    const last = state.messages[0];
    lastMsgEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.5rem;">
        <span style="font-size:1.1rem;">${last.urgent ? '⚠️' : '💬'}</span>
        <span>${escHtml(last.text)}</span>
      </div>
      <small style="color:var(--gray);font-size:0.72rem;">${last.time}</small>
    `;
  }

  document.getElementById('parent-child-avatar').textContent = state.childProfile.avatar;
  document.getElementById('parent-child-name').textContent = state.childProfile.name;
}

function updateProgressPanels() {
  const tasksDone = state.studyTasks.filter(t => t.done).length;
  const tasksTotal = state.studyTasks.length;
  const routineDone = state.routineTasks.filter(t => t.done).length;
  const routineTotal = state.routineTasks.length;

  const studiesPct = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0;
  const routinePct = routineTotal > 0 ? Math.round((routineDone / routineTotal) * 100) : 0;

  const studiesOffset = 314 - (314 * studiesPct / 100);
  const routineOffset = 314 - (314 * routinePct / 100);

  const circleStudies = document.getElementById('circle-studies');
  const circleRoutine = document.getElementById('circle-routine');
  if (circleStudies) {
    circleStudies.style.transition = 'stroke-dashoffset 1s ease';
    circleStudies.style.strokeDashoffset = studiesOffset;
  }
  if (circleRoutine) {
    circleRoutine.style.transition = 'stroke-dashoffset 1s ease';
    circleRoutine.style.strokeDashoffset = routineOffset;
  }

  document.getElementById('circle-studies-label').textContent = studiesPct + '%';
  document.getElementById('circle-routine-label').textContent = routinePct + '%';

  const studyDetail = document.getElementById('parent-study-detail-list');
  if (studyDetail) {
    studyDetail.innerHTML = state.studyTasks.slice(0, 5).map(t => `
      <div class="progress-detail-item ${t.done ? 'done' : 'pending'}">
        <span>${t.done ? '✓' : '○'}</span>
        <span>${escHtml(t.text)}</span>
      </div>
    `).join('') || '<span style="color:var(--gray);font-size:0.82rem;">Nenhuma tarefa.</span>';
  }

  const routineDetail = document.getElementById('parent-routine-detail-list');
  if (routineDetail) {
    routineDetail.innerHTML = state.routineTasks.slice(0, 5).map(t => `
      <div class="progress-detail-item ${t.done ? 'done' : 'pending'}">
        <span>${t.done ? '✓' : '○'}</span>
        <span>${escHtml(t.text)}</span>
      </div>
    `).join('') || '<span style="color:var(--gray);font-size:0.82rem;">Nenhuma atividade.</span>';
  }
}

/* ===================== SIDEBAR TOGGLE ===================== */

function toggleSidebar() {
  const sidebar = document.getElementById('parent-sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const isOpen = sidebar.classList.contains('open');

  if (isOpen) {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  } else {
    sidebar.classList.add('open');
    overlay.classList.add('show');
  }
}

function closeSidebar() {
  if (window.innerWidth <= 900) {
    document.getElementById('parent-sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('show');
  }
}

/* ===================== TOAST ===================== */

let toastTimer = null;

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ===================== CELEBRATION ===================== */

function celebrate(data) {
  const el = document.getElementById('celebration');
  document.getElementById('celebration-emoji').textContent = data.emoji;
  document.getElementById('celebration-title').textContent = data.title;
  document.getElementById('celebration-msg').textContent = data.msg;
  el.style.display = 'flex';
}

function closeCelebration() {
  document.getElementById('celebration').style.display = 'none';
}

/* ===================== HELPERS ===================== */

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getCatEmoji(cat) {
  const map = { higiene: '🧼', refeicao: '🍽️', estudo: '📚', lazer: '🎮', exercicio: '🏃', sono: '😴' };
  return map[cat] || '📋';
}

function getCatName(cat) {
  const map = { higiene: 'Higiene', refeicao: 'Refeição', estudo: 'Estudo', lazer: 'Lazer', exercicio: 'Exercício', sono: 'Sono' };
  return map[cat] || cat;
}

/* ===================== KEYBOARD & EVENTS ===================== */

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-pass').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleLogin();
  });
  document.getElementById('login-user').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleLogin();
  });

  const studyInput = document.getElementById('new-study-task');
  if (studyInput) {
    studyInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') addStudyTask();
    });
  }

  document.getElementById('celebration').addEventListener('click', e => {
    if (e.target === document.getElementById('celebration')) closeCelebration();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeCelebration();
  });

  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-8px); }
      40%, 80% { transform: translateX(8px); }
    }
    @keyframes pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(233,30,140,0.5); }
      50% { box-shadow: 0 0 0 10px rgba(233,30,140,0); }
    }
  `;
  document.head.appendChild(style);
});
