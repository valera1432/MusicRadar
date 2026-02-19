// === Настройка Firebase ===
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_KEY",
  authDomain: "musicradar-club.firebaseapp.com",
  databaseURL: "https://musicradar-club-default-rtdb.firebaseio.com",
  projectId: "musicradar-club",
  storageBucket: "musicradar-club.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
firebase.initializeApp(firebaseConfig);

const db = firebase.database();
let userId = "demo_user"; // В реальности: Telegram.WebApp.initDataUnsafe.user.id

// === Язык и тема ===
let lang = 'ru';
let theme = 'dark';

const translations = {
  ru: {
    'lang-label': 'Язык',
    'theme-label': 'Тема',
    'import-title': 'Добавить в плейлист',
    'import-desc': 'Пришлите аудио боту, чтобы добавить в свой плейлист',
    'import-btn': 'Как добавить?',
    'search-title': 'Поиск музыки',
    'playlist-title': 'Ваш плейлист',
    'add-to-playlist': 'Добавить',
    'track-added': 'Трек добавлен!',
    'no-tracks': 'Нет треков',
    'theme-light': 'Светлая',
    'theme-dark': 'Тёмкая',
    'instructions': '📌 Пришлите аудио-файл боту @MusicRadarBot — он автоматически добавится в ваш плейлист!'
  },
  en: {
    'lang-label': 'Language',
    'theme-label': 'Theme',
    'import-title': 'Add to playlist',
    'import-desc': 'Send audio to the bot to add to your playlist',
    'import-btn': 'How to add?',
    'search-title': 'Search music',
    'playlist-title': 'Your playlist',
    'add-to-playlist': 'Add',
    'track-added': 'Track added!',
    'no-tracks': 'No tracks',
    'theme-light': 'Light',
    'theme-dark': 'Dark',
    'instructions': '📌 Send an audio file to @MusicRadarBot — it will be added automatically!'
  }
};

function setLang(l) {
  lang = l;
  document.getElementById('ru-btn').classList.toggle('active', l === 'ru');
  document.getElementById('en-btn').classList.toggle('active', l === 'en');
  updateText();
}

function setTheme(t) {
  theme = t;
  document.body.className = t;
  document.getElementById('light-btn').classList.toggle('active', t === 'light');
  document.getElementById('dark-btn').classList.toggle('active', t === 'dark');
  updateText();
}

function updateText() {
  const t = translations[lang];
  for (let key in t) {
    const el = document.getElementById(key);
    if (el) el.textContent = t[key];
  }
}

// === Поиск музыки (Spotify / Apple Music) ===
async function searchSpotify() {
  const query = document.getElementById('search-input').value.trim();
  if (!query) return alert('Введите название');
  showStatus('Поиск...', 'info');
  // В реальности: вызов Spotify API
  simulateSearchResults(query);
}

async function searchAppleMusic() {
  const query = document.getElementById('search-input').value.trim();
  if (!query) return alert('Введите название');
  showStatus('Поиск...', 'info');
  simulateSearchResults(query);
}

function simulateSearchResults(query) {
  const results = document.getElementById('search-results');
  results.innerHTML = '';
  for (let i = 1; i <= 3; i++) {
    const div = document.createElement('div');
    div.className = 'track';
    div.innerHTML = `
      <div>
        <div>${query} (${i})</div>
        <audio controls src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${i}.mp3"></audio>
      </div>
      <button onclick="addToPlaylist('${query} (${i})')">${translations[lang]['add-to-playlist']}</button>
    `;
    results.appendChild(div);
  }
}

// === Добавление в плейлист ===
function addToPlaylist(title) {
  const playlistRef = db.ref(`users/${userId}/playlist`);
  playlistRef.push({ title, url: `demo-url-${Date.now()}` }, () => {
    showStatus(translations[lang]['track-added'], 'success');
    loadPlaylist();
  });
}

function loadPlaylist() {
  const list = document.getElementById('playlist-items');
  list.innerHTML = 'Загрузка...';
  db.ref(`users/${userId}/playlist`).on('value', (snap) => {
    const data = snap.val();
    list.innerHTML = '';
    if (!data) {
      list.textContent = translations[lang]['no-tracks'];
      return;
    }
    Object.entries(data).forEach(([key, val]) => {
      const li = document.createElement('li');
      li.innerHTML = `
        ${val.title}
        <button class="remove" onclick="removeTrack('${key}')">×</button>
      `;
      list.appendChild(li);
    });
  });
}

function removeTrack(key) {
  db.ref(`users/${userId}/playlist/${key}`).remove();
}

// === Инструкции ===
function showInstructions() {
  alert(translations[lang]['instructions']);
}

// === Уведомления ===
function showStatus(text, type) {
  const status = document.getElementById('status');
  status.textContent = text;
  status.style.display = 'block';
  status.style.color = type === 'success' ? '#00ffcc' : '#ffcc00';
  setTimeout(() => { status.style.display = 'none'; }, 3000);
}

// === Инициализация ===
document.addEventListener('DOMContentLoaded', () => {
  updateText();
  loadPlaylist();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js');
  }

  if (window.Telegram?.WebApp) {
    Telegram.WebApp.ready();
    Telegram.WebApp.expand();
    userId = Telegram.WebApp.initDataUnsafe.user?.id || userId;
  }
});