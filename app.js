// GVS+ Application - Logique métier complète et PWA
class GVSApp {
  constructor() {
    this.currentUser = null;
    this.adminLoggedIn = false;
    this.db = new IDBDatabase();
    this.init();
  }

  async init() {
    console.log('[GVS+] Initialisation de l\'application');
    
    // Enregistrer le Service Worker
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js', {
          scope: '/'
        });
        console.log('[SW] Enregistré avec succès:', registration);
        this.swRegistration = registration;
        this.checkForUpdates();
      } catch (error) {
        console.error('[SW] Erreur enregistrement:', error);
      }
    }

    // Demander la permission pour les notifications
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Charger les données locales
    await this.db.init();
    this.loadLocalData();
    
    // Afficher la page d'accueil ou auth
    this.currentUser = this.db.getUser();
    if (this.currentUser) {
      this.show('home');
    } else {
      this.show('auth');
    }

    // Charger les données depuis l'API
    this.syncData();

    // Écouter les changements de connectivité
    window.addEventListener('online', () => this.onOnline());
    window.addEventListener('offline', () => this.onOffline());

    // Gestion du theme
    this.initTheme();

    // Gestion des gestes tactiles
    this.initGestures();
  }

  // ===== AUTHENTIFICATION =====
  async doLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errDiv = document.getElementById('loginErr');
    const btn = document.getElementById('loginBtn');

    if (!email || !password) {
      errDiv.textContent = 'Veuillez remplir tous les champs';
      return;
    }

    btn.disabled = true;
    btn.textContent = '⏳ Connexion en cours...';

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        this.currentUser = data.user;
        this.db.setUser(this.currentUser);
        errDiv.textContent = '';
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
        this.show('home');
        this.updateUI();
        this.toast('✅ Bienvenue ' + this.currentUser.name);
      } else {
        errDiv.textContent = data.message || 'Identifiants incorrects';
      }
    } catch (error) {
      console.error('Erreur connexion:', error);
      errDiv.textContent = 'Erreur réseau. Vérifiez votre connexion.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Se connecter';
    }
  }

  async doSignup() {
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const errDiv = document.getElementById('signupErr');
    const btn = document.getElementById('signupBtn');

    if (!name || !email || !password) {
      errDiv.textContent = 'Veuillez remplir tous les champs';
      return;
    }

    if (password.length < 6) {
      errDiv.textContent = 'Le mot de passe doit faire au moins 6 caractères';
      return;
    }

    btn.disabled = true;
    btn.textContent = '⏳ Création en cours...';

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (response.ok) {
        this.currentUser = data.user;
        this.db.setUser(this.currentUser);
        errDiv.textContent = '';
        document.getElementById('signupName').value = '';
        document.getElementById('signupEmail').value = '';
        document.getElementById('signupPassword').value = '';
        this.switchAuthTab('login');
        this.show('home');
        this.updateUI();
        this.toast('✅ Compte créé avec succès!');
      } else {
        errDiv.textContent = data.message || 'Erreur lors de la création';
      }
    } catch (error) {
      console.error('Erreur signup:', error);
      errDiv.textContent = 'Erreur réseau.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Créer mon compte';
    }
  }

  doLogout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter?')) {
      this.currentUser = null;
      this.db.setUser(null);
      this.show('auth');
      this.updateUI();
      this.toast('👋 Déconnecté');
    }
  }

  // ===== NAVIGATION =====
  show(pageName) {
    // Masquer toutes les pages
    document.querySelectorAll('.page').forEach(page => {
      page.classList.add('hidden');
    });

    // Afficher la page demandée
    const page = document.getElementById(pageName);
    if (page) {
      page.classList.remove('hidden');
    }

    // Mettre à jour la barre de navigation
    document.querySelectorAll('.bottomnav button').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.page === pageName) {
        btn.classList.add('active');
      }
    });

    // Actions spécifiques par page
    if (pageName === 'home') this.loadHome();
    else if (pageName === 'formations') this.loadFormations();
    else if (pageName === 'annonces') this.loadAnnouncements();
    else if (pageName === 'cours') this.loadCourses();
    else if (pageName === 'profil') this.loadProfile();
  }

  switchAuthTab(tab) {
    const loginTab = document.getElementById('loginTab');
    const signupTab = document.getElementById('signupTab');
    const loginBtn = document.getElementById('tabLoginBtn');
    const signupBtn = document.getElementById('tabSignupBtn');

    if (tab === 'login') {
      loginTab.classList.remove('hidden');
      signupTab.classList.add('hidden');
      loginBtn.classList.add('active');
      signupBtn.classList.remove('active');
    } else {
      loginTab.classList.add('hidden');
      signupTab.classList.remove('hidden');
      loginBtn.classList.remove('active');
      signupBtn.classList.add('active');
    }
  }

  // ===== CHARGEMENT DES PAGES =====
  async loadHome() {
    try {
      const data = await this.fetchData('/api/stats');
      document.getElementById('homeUserCount').textContent = data.userCount || 0;
      document.getElementById('homeAnnouncement').textContent = 
        data.latestAnnouncement?.title || 'Aucune annonce';
    } catch (error) {
      console.error('Erreur chargement home:', error);
    }
  }

  async loadFormations() {
    try {
      const formations = await this.fetchData('/api/formations');
      const container = document.getElementById('formationList');
      
      if (!formations.length) {
        container.innerHTML = '<div class="empty">Aucune formation disponible</div>';
        return;
      }

      container.innerHTML = formations.map(f => `
        <div class="formation-card">
          <h3>${f.title}</h3>
          <p>${f.description}</p>
          <div class="formation-meta">
            <span>💰 ${f.price}</span>
            <span>⏱️ ${f.duration}</span>
          </div>
          <button class="btn amber full sm" onclick="app.openInscription()">S'inscrire</button>
        </div>
      `).join('');
    } catch (error) {
      console.error('Erreur formations:', error);
    }
  }

  async loadAnnouncements() {
    try {
      const announcements = await this.fetchData('/api/announcements');
      const container = document.getElementById('announcementList');
      
      if (!announcements.length) {
        container.innerHTML = '<div class="empty">Aucune annonce</div>';
        return;
      }

      container.innerHTML = announcements.map(a => `
        <div class="announcement-card">
          <h3>${a.title}</h3>
          <p>${a.content}</p>
          <small>${new Date(a.date).toLocaleDateString('fr-FR')}</small>
        </div>
      `).join('');
    } catch (error) {
      console.error('Erreur annonces:', error);
    }
  }

  async loadCourses() {
    try {
      const courses = await this.fetchData('/api/courses');
      const container = document.getElementById('courseCarousel');
      const emptyDiv = document.getElementById('courseEmpty');

      if (!courses.length) {
        container.classList.add('hidden');
        emptyDiv.classList.remove('hidden');
        return;
      }

      container.classList.remove('hidden');
      emptyDiv.classList.add('hidden');

      container.innerHTML = courses.map(c => `
        <div class="course-card">
          <img src="${c.image}" alt="${c.title}" loading="lazy">
          <h3>${c.title}</h3>
        </div>
      `).join('');
    } catch (error) {
      console.error('Erreur cours:', error);
    }
  }

  async loadProfile() {
    if (!this.currentUser) return;
    document.getElementById('accountLabel').textContent = this.currentUser.name;
    document.getElementById('pname').value = this.currentUser.name || '';
    document.getElementById('pphone').value = this.currentUser.phone || '';
  }

  // ===== FONCTIONNALITÉS =====
  doSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    if (!query) {
      document.getElementById('searchResults').innerHTML = '';
      return;
    }

    Promise.all([
      this.fetchData('/api/formations'),
      this.fetchData('/api/announcements'),
      this.fetchData('/api/courses')
    ]).then(([formations, announcements, courses]) => {
      const results = [
        ...formations.filter(f => 
          f.title.toLowerCase().includes(query) || 
          f.description.toLowerCase().includes(query)
        ).map(f => ({ type: 'formation', ...f })),
        ...announcements.filter(a => 
          a.title.toLowerCase().includes(query) || 
          a.content.toLowerCase().includes(query)
        ).map(a => ({ type: 'announcement', ...a })),
        ...courses.filter(c => 
          c.title.toLowerCase().includes(query)
        ).map(c => ({ type: 'course', ...c }))
      ];

      const container = document.getElementById('searchResults');
      if (!results.length) {
        container.innerHTML = '<div class="empty">Aucun résultat</div>';
        return;
      }

      container.innerHTML = results.map(r => `
        <div class="search-result">
          <h4>${r.title}</h4>
          <small>${r.type}</small>
        </div>
      `).join('');
    });
  }

  openInscription() {
    const formLink = this.db.getSettings()?.registrationForm || '#';
    if (formLink && formLink !== '#') {
      window.open(formLink, '_blank');
    } else {
      this.toast('⚠️ Lien d\'inscription non configuré');
    }
  }

  saveProfile() {
    const name = document.getElementById('pname').value;
    const phone = document.getElementById('pphone').value;

    if (!name) {
      this.toast('⚠️ Veuillez entrer votre nom');
      return;
    }

    this.currentUser.name = name;
    this.currentUser.phone = phone;
    this.db.setUser(this.currentUser);
    this.toast('✅ Profil enregistré localement');
  }

  // ===== ADMINISTRATION =====
  async login() {
    const pass = document.getElementById('pass').value;
    if (!pass) {
      this.toast('⚠️ Veuillez entrer le mot de passe');
      return;
    }

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pass })
      });

      if (response.ok) {
        this.adminLoggedIn = true;
        document.getElementById('loginBox').classList.add('hidden');
        document.getElementById('panel').classList.remove('hidden');
        this.loadAdminPanel();
        this.toast('✅ Connecté en tant qu\'administrateur');
      } else {
        this.toast('❌ Mot de passe incorrect');
      }
    } catch (error) {
      this.toast('❌ Erreur de connexion');
    }
  }

  logout() {
    if (confirm('Déconnecter l\'administration?')) {
      this.adminLoggedIn = false;
      document.getElementById('loginBox').classList.remove('hidden');
      document.getElementById('panel').classList.add('hidden');
      document.getElementById('pass').value = '';
      this.toast('👋 Déconnecté');
    }
  }

  async loadAdminPanel() {
    try {
      const [users, formations, courses, announcements, inscriptions] = await Promise.all([
        this.fetchData('/api/admin/users'),
        this.fetchData('/api/formations'),
        this.fetchData('/api/admin/courses'),
        this.fetchData('/api/admin/announcements'),
        this.fetchData('/api/admin/inscriptions')
      ]);

      document.getElementById('userCount').textContent = users.length;
      document.getElementById('inscCount').textContent = inscriptions.length;

      // Afficher les utilisateurs
      document.getElementById('userList').innerHTML = users.map(u => `
        <div class="admin-item">
          <strong>${u.name}</strong><br>
          <small>${u.email}</small>
        </div>
      `).join('');

      // Afficher les formations
      document.getElementById('adminFormations').innerHTML = formations.map(f => `
        <div class="admin-item">
          <strong>${f.title}</strong>
          <button class="btn ghost sm" onclick="app.deleteFormation('${f.id}')">Supprimer</button>
        </div>
      `).join('');

      // Afficher les annonces
      document.getElementById('adminAnnouncements').innerHTML = announcements.map(a => `
        <div class="admin-item">
          <strong>${a.title}</strong>
          <button class="btn ghost sm" onclick="app.deleteAnnouncement('${a.id}')">Supprimer</button>
        </div>
      `).join('');

      // Afficher les inscriptions
      document.getElementById('inscList').innerHTML = inscriptions.map(i => `
        <div class="admin-item">
          <strong>${i.name}</strong><br>
          <small>${i.email} • ${i.formation}</small>
        </div>
      `).join('');
    } catch (error) {
      console.error('Erreur admin panel:', error);
    }
  }

  async addFormation() {
    const title = document.getElementById('fTitle').value;
    const desc = document.getElementById('fDesc').value;
    const price = document.getElementById('fPrice').value;
    const duration = document.getElementById('fDuration').value;

    if (!title || !desc) {
      this.toast('⚠️ Remplissez au moins le titre et la description');
      return;
    }

    try {
      const response = await fetch('/api/admin/formations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description: desc, price, duration })
      });

      if (response.ok) {
        document.getElementById('fTitle').value = '';
        document.getElementById('fDesc').value = '';
        document.getElementById('fPrice').value = '';
        document.getElementById('fDuration').value = '';
        this.toast('✅ Formation ajoutée');
        this.loadAdminPanel();
      }
    } catch (error) {
      this.toast('❌ Erreur');
    }
  }

  async addAnnouncement() {
    const title = document.getElementById('aTitle').value;
    const text = document.getElementById('aText').value;
    const hideSearch = document.getElementById('aHideSearch').checked;

    if (!title || !text) {
      this.toast('⚠️ Veuillez remplir titre et contenu');
      return;
    }

    try {
      const response = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content: text, hideFromSearch: hideSearch })
      });

      if (response.ok) {
        document.getElementById('aTitle').value = '';
        document.getElementById('aText').value = '';
        document.getElementById('aHideSearch').checked = false;
        this.toast('✅ Annonce publiée');
        this.loadAdminPanel();
      }
    } catch (error) {
      this.toast('❌ Erreur');
    }
  }

  async addCourse() {
    const title = document.getElementById('cTitle').value;
    const fileInput = document.getElementById('cImage');
    const files = fileInput.files;

    if (!title || !files.length) {
      this.toast('⚠️ Titre et images requis');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    Array.from(files).forEach(file => {
      formData.append('images', file);
    });

    try {
      const response = await fetch('/api/admin/courses', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        document.getElementById('cTitle').value = '';
        fileInput.value = '';
        document.getElementById('cImagePreview').innerHTML = '';
        this.toast('✅ Cours ajouté');
        this.loadAdminPanel();
      }
    } catch (error) {
      this.toast('❌ Erreur');
    }
  }

  async addAdBanner() {
    const fileInput = document.getElementById('adImage');
    const title = document.getElementById('adTitle').value;
    const file = fileInput.files[0];

    if (!file) {
      this.toast('⚠️ Veuillez choisir une image');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    formData.append('title', title);

    try {
      const response = await fetch('/api/admin/banners', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        fileInput.value = '';
        document.getElementById('adTitle').value = '';
        document.getElementById('adPreview').innerHTML = '';
        this.toast('✅ Affiche ajoutée');
      }
    } catch (error) {
      this.toast('❌ Erreur');
    }
  }

  previewCourseImage(input) {
    const preview = document.getElementById('cImagePreview');
    preview.innerHTML = '';
    Array.from(input.files).forEach((file, idx) => {
      if (idx < 10) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = document.createElement('img');
          img.src = e.target.result;
          preview.appendChild(img);
        };
        reader.readAsDataURL(file);
      }
    });
    preview.classList.remove('hidden');
  }

  previewAdImage(input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = document.getElementById('adPreview');
      preview.innerHTML = `<img src="${e.target.result}" alt="Aperçu">`;
      preview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }

  async saveSettings() {
    const regForm = document.getElementById('reg').value;
    const wa = document.getElementById('wa').value;
    const fb = document.getElementById('fb').value;
    const tt = document.getElementById('tt').value;

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationForm: regForm,
          whatsapp: wa,
          facebook: fb,
          tiktok: tt
        })
      });

      if (response.ok) {
        this.toast('✅ Paramètres enregistrés');
        this.db.setSettings({ registrationForm: regForm, whatsapp: wa, facebook: fb, tiktok: tt });
      }
    } catch (error) {
      this.toast('❌ Erreur');
    }
  }

  async changePass() {
    const newPass = document.getElementById('newPass').value;

    if (!newPass || newPass.length < 6) {
      this.toast('⚠️ Minimum 6 caractères');
      return;
    }

    try {
      const response = await fetch('/api/admin/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPass })
      });

      if (response.ok) {
        document.getElementById('newPass').value = '';
        this.toast('✅ Mot de passe changé');
      }
    } catch (error) {
      this.toast('❌ Erreur');
    }
  }

  async exportData() {
    const data = {
      user: this.currentUser,
      exported: new Date().toISOString(),
      version: '1.0'
    };

    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gvsplus-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast('✅ Données exportées');
  }

  async importData(input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.user) {
          this.db.setUser(data.user);
          this.toast('✅ Données importées');
          location.reload();
        }
      } catch (error) {
        this.toast('❌ Fichier invalide');
      }
    };
    reader.readAsText(file);
  }

  // ===== UTILITAIRES =====
  async fetchData(url) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return await response.json();
      }
      return this.db.getCache(url) || [];
    } catch (error) {
      console.warn('Erreur fetch, utilisation du cache:', error);
      return this.db.getCache(url) || [];
    }
  }

  async syncData() {
    if (!navigator.onLine) return;

    try {
      const urls = [
        '/api/formations',
        '/api/announcements',
        '/api/courses',
        '/api/stats'
      ];

      for (const url of urls) {
        const data = await this.fetchData(url);
        this.db.setCache(url, data);
      }

      console.log('[SYNC] Données synchronisées');
    } catch (error) {
      console.error('Erreur sync:', error);
    }
  }

  loadLocalData() {
    const settings = this.db.getSettings();
    const regForm = document.getElementById('reg');
    if (regForm && settings?.registrationForm) {
      regForm.value = settings.registrationForm;
    }
  }

  updateUI() {
    if (this.currentUser) {
      document.getElementById('accountLabel').textContent = this.currentUser.name;
    }
  }

  // ===== THEME =====
  initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeIcon(savedTheme);
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    this.updateThemeIcon(newTheme);
    this.toast(`🌙 Thème ${newTheme === 'dark' ? 'sombre' : 'clair'}`);
  }

  updateThemeIcon(theme) {
    const icon = document.getElementById('themeIcon');
    if (!icon) return;
    // L'SVG reste identique, juste le CSS change via data-theme
  }

  // ===== NOTIFICATIONS =====
  markNotificationsSeen() {
    const badge = document.getElementById('notifBadge');
    badge.classList.add('hidden');
    this.toast('📬 Pas de nouvelles notifications');
  }

  // ===== GESTES TACTILES =====
  initGestures() {
    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, false);

    document.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe();
    }, false);

    const handleSwipe = () => {
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          console.log('Swipe vers la gauche');
        } else {
          console.log('Swipe vers la droite');
        }
      }
    };

    this.handleSwipe = handleSwipe;
  }

  // ===== NOTIFICATIONS TOAST =====
  toast(message) {
    const toastEl = document.getElementById('toast');
    toastEl.textContent = message;
    toastEl.classList.add('show');
    setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  }

  // ===== FERMETURE APP =====
  closeApp() {
    if (confirm('Fermer l\'application?')) {
      window.close();
    }
  }

  // ===== CONNECTIVITÉ =====
  onOnline() {
    console.log('[NET] En ligne');
    this.syncData();
    this.toast('✅ Connexion rétablie');
  }

  onOffline() {
    console.log('[NET] Hors ligne');
    this.toast('⚠️ Mode offline activé');
  }

  // ===== UPDATE CHECKER =====
  checkForUpdates() {
    if (!this.swRegistration) return;

    this.swRegistration.addEventListener('updatefound', () => {
      const newWorker = this.swRegistration.installing;
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          this.toast('📦 Mise à jour disponible');
          if (confirm('Nouvelle version disponible. Recharger?')) {
            newWorker.postMessage({ type: 'SKIP_WAITING' });
            window.location.reload();
          }
        }
      });
    });
  }
}

// ===== INDEXEDDB DATABASE =====
class IDBDatabase {
  constructor() {
    this.db = null;
    this.storeName = 'gvsplus';
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('GVSPLUS', 1);

      request.onerror = () => {
        console.error('Erreur IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('[IDB] Base ouverte');
        resolve();
      };

      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
          console.log('[IDB] Object store créé');
        }
      };
    });
  }

  setUser(user) {
    return this.set('user', user);
  }

  getUser() {
    return this.get('user');
  }

  setSettings(settings) {
    return this.set('settings', settings);
  }

  getSettings() {
    return this.get('settings') || {};
  }

  setCache(key, data) {
    return this.set('cache_' + key, data);
  }

  getCache(key) {
    return this.get('cache_' + key);
  }

  set(key, value) {
    if (!this.db) return Promise.reject('DB not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const request = store.put(value, key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  get(key) {
    if (!this.db) return null;

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}

// ===== INITIALISATION GLOBALE =====
let app;

document.addEventListener('DOMContentLoaded', () => {
  app = new GVSApp();
});

// Fonctions globales pour HTML (onclick)
function show(page) { app?.show(page); }
function doLogin() { app?.doLogin(); }
function doSignup() { app?.doSignup(); }
function doLogout() { app?.doLogout(); }
function switchAuthTab(tab) { app?.switchAuthTab(tab); }
function doSearch() { app?.doSearch(); }
function openInscription() { app?.openInscription(); }
function saveProfile() { app?.saveProfile(); }
function markNotificationsSeen() { app?.markNotificationsSeen(); }
function toggleTheme() { app?.toggleTheme(); }
function closeApp() { app?.closeApp(); }

// Admin
function login() { app?.login(); }
function logout() { app?.logout(); }
function addFormation() { app?.addFormation(); }
function addAnnouncement() { app?.addAnnouncement(); }
function addCourse() { app?.addCourse(); }
function addAdBanner() { app?.addAdBanner(); }
function previewCourseImage(el) { app?.previewCourseImage(el); }
function previewAdImage(el) { app?.previewAdImage(el); }
function saveSettings() { app?.saveSettings(); }
function changePass() { app?.changePass(); }
function exportData() { app?.exportData(); }
function importData(el) { app?.importData(el); }
