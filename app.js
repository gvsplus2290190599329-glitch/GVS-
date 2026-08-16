// Classe principale de l'application GVS+

class GVSApp {
  constructor() {
    this.user = null;
    this.isAdmin = false;
    this.formations = [];
    this.announcements = [];
    this.courses = [];
    this.notifications = 0;
    this.init();
  }

  async init() {
    console.log('🚀 GVS+ App initializing...');
    
    // Enregistrer le Service Worker
    if ('serviceWorker' in navigator) {
      try {
        await navigator.serviceWorker.register('service-worker.js');
        console.log('✅ Service Worker registered');
      } catch (error) {
        console.error('❌ Service Worker registration failed:', error);
      }
    }

    // Demander la permission pour les notifications
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Charger les données locales
    this.loadFromStorage();

    // Si utilisateur connecté, charger les données
    if (this.user) {
      this.show('home');
      await this.loadData();
    } else {
      this.show('auth');
    }

    // Écouter les changements d'URL
    window.addEventListener('popstate', e => {
      const page = new URLSearchParams(window.location.search).get('page') || 'home';
      this.show(page);
    });

    // Charger les données toutes les 5 minutes
    setInterval(() => this.loadData(), 300000);
  }

  // ===== NAVIGATION =====
  show(page) {
    console.log('📄 Showing page:', page);
    
    // Vérifier si l'utilisateur est connecté
    if (page !== 'auth' && !this.user) {
      this.show('auth');
      return;
    }

    // Masquer toutes les pages
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    
    // Afficher la page demandée
    const element = document.getElementById(page);
    if (element) {
      element.classList.remove('hidden');
      window.history.pushState({ page }, '', `?page=${page}`);
    }

    // Mettre à jour la navigation
    document.querySelectorAll('.bottomnav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });

    // Charger le contenu de la page
    switch (page) {
      case 'formations':
        this.renderFormations();
        break;
      case 'annonces':
        this.renderAnnouncements();
        break;
      case 'cours':
        this.renderCourses();
        break;
      case 'profil':
        this.renderProfile();
        break;
      case 'home':
        this.renderHome();
        break;
    }
  }

  // ===== AUTH =====
  async doLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const errorEl = document.getElementById('loginErr');
    const btn = document.getElementById('loginBtn');

    if (!email || !password) {
      errorEl.textContent = '⚠️ Veuillez remplir tous les champs';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Connexion...';

    try {
      // Simulation: en production utiliser l'API
      if (email && password.length >= 6) {
        this.user = {
          id: 'user_' + Date.now(),
          name: email.split('@')[0],
          email: email,
          phone: ''
        };
        this.saveToStorage();
        this.show('home');
        this.showToast('✅ Connecté avec succès!');
      } else {
        errorEl.textContent = '❌ Identifiants incorrects';
      }
    } catch (error) {
      errorEl.textContent = '❌ ' + (error.message || 'Erreur de connexion');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Se connecter';
    }
  }

  async doSignup() {
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();
    const errorEl = document.getElementById('signupErr');
    const btn = document.getElementById('signupBtn');

    if (!name || !email || !password) {
      errorEl.textContent = '⚠️ Veuillez remplir tous les champs';
      return;
    }

    if (password.length < 6) {
      errorEl.textContent = '⚠️ Le mot de passe doit contenir au moins 6 caractères';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Création...';

    try {
      this.user = {
        id: 'user_' + Date.now(),
        name: name,
        email: email,
        phone: ''
      };
      this.saveToStorage();
      this.show('home');
      this.showToast('✅ Compte créé avec succès!');
    } catch (error) {
      errorEl.textContent = '❌ ' + (error.message || 'Erreur');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Créer mon compte';
    }
  }

  doLogout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter?')) {
      this.user = null;
      this.saveToStorage();
      document.getElementById('loginEmail').value = '';
      document.getElementById('loginPassword').value = '';
      document.getElementById('signupName').value = '';
      document.getElementById('signupEmail').value = '';
      document.getElementById('signupPassword').value = '';
      this.show('auth');
      this.showToast('👋 Déconnecté');
    }
  }

  // ===== DONNÉES =====
  async loadData() {
    console.log('📡 Loading data...');
    try {
      // Simulation de données
      this.formations = [
        {
          id: 1,
          title: 'Excel Avancé',
          description: 'Maîtrisez Excel avec les formules avancées, les graphiques et l\'analyse de données',
          price: '10 000 F',
          duration: '2 mois',
          maxParticipants: 30
        },
        {
          id: 2,
          title: 'Développement Web',
          description: 'Apprenez HTML, CSS, JavaScript et créez des sites web modernes',
          price: '15 000 F',
          duration: '3 mois',
          maxParticipants: 20
        },
        {
          id: 3,
          title: 'Gestion de Projet',
          description: 'Gérez vos projets avec les meilleures pratiques et outils',
          price: '8 000 F',
          duration: '1 mois',
          maxParticipants: 25
        }
      ];

      this.announcements = [
        {
          id: 1,
          title: 'Nouvelle formation: Intelligence Artificielle',
          content: 'Découvrez l\'IA et ses applications pratiques dans votre domaine',
          date: new Date().toLocaleDateString('fr-FR')
        },
        {
          id: 2,
          title: 'Ouverture du centre de Cotonou',
          content: 'GVS+ s\'installe maintenant à Cotonou avec un nouveau centre de formation',
          date: new Date(Date.now() - 86400000).toLocaleDateString('fr-FR')
        }
      ];

      this.courses = [
        { id: 1, title: 'Module 1: Les bases', formation: 'Excel Avancé' },
        { id: 2, title: 'Module 2: Les formules', formation: 'Excel Avancé' },
        { id: 3, title: 'Module 1: HTML', formation: 'Développement Web' }
      ];

      this.notifications = 1;
      this.updateNotificationBadge();
      this.saveToStorage();
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
    }
  }

  // ===== RENDU =====
  renderHome() {
    document.getElementById('accountLabel').textContent = this.user.name;
    const announceEl = document.getElementById('homeAnnouncement');
    if (this.announcements.length > 0) {
      const latest = this.announcements[0];
      announceEl.textContent = latest.title;
    }
    document.getElementById('homeUserCount').textContent = '1,234';
  }

  renderFormations() {
    const container = document.getElementById('formationList');
    container.innerHTML = this.formations
      .map(f => `
        <div class="formation-card">
          <h3>${f.title}</h3>
          <p>${f.description}</p>
          <div class="formation-meta">
            <span>💰 ${f.price}</span>
            <span>⏱️ ${f.duration}</span>
            <span>👥 ${f.maxParticipants} places</span>
          </div>
          <button class="btn full amber sm" onclick="app.showToast('📝 Inscription à ${f.title}')">S'inscrire</button>
        </div>
      `)
      .join('');
  }

  renderAnnouncements() {
    const container = document.getElementById('announcementList');
    container.innerHTML = this.announcements
      .map(a => `
        <div class="announcement-card">
          <h3>${a.title}</h3>
          <p>${a.content}</p>
          <small>📅 ${a.date}</small>
        </div>
      `)
      .join('');
  }

  renderCourses() {
    const container = document.getElementById('courseCarousel');
    const empty = document.getElementById('courseEmpty');
    
    if (this.courses.length === 0) {
      container.classList.add('hidden');
      empty.classList.remove('hidden');
      return;
    }
    
    container.classList.remove('hidden');
    empty.classList.add('hidden');
    container.innerHTML = this.courses
      .map(c => `
        <div class="course-card">
          <div style="background: linear-gradient(135deg, #0066CC, #FF9800); height: 200px; display: flex; align-items: center; justify-content: center; color: white; font-size: 48px;">
            📚
          </div>
          <h3>${c.title}</h3>
        </div>
      `)
      .join('');
  }

  renderProfile() {
    document.getElementById('pname').value = this.user.name || '';
    document.getElementById('pphone').value = this.user.phone || '';
  }

  // ===== ACTIONS =====
  saveProfile() {
    this.user.name = document.getElementById('pname').value.trim();
    this.user.phone = document.getElementById('pphone').value.trim();
    this.saveToStorage();
    this.showToast('✅ Profil sauvegardé');
  }

  doSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const results = document.getElementById('searchResults');
    
    if (!query) {
      results.innerHTML = '';
      return;
    }

    const filtered = this.formations.filter(f => 
      f.title.toLowerCase().includes(query) || 
      f.description.toLowerCase().includes(query)
    );

    results.innerHTML = filtered
      .map(f => `
        <div class="card search-result">
          <h4>${f.title}</h4>
          <small>${f.description.substring(0, 80)}...</small>
        </div>
      `)
      .join('');
  }

  exportData() {
    const data = {
      user: this.user,
      formations: this.formations,
      announcements: this.announcements,
      courses: this.courses,
      exported: new Date().toISOString()
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gvsplus-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('✅ Données exportées');
  }

  importData(input) {
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.user) this.user = data.user;
        if (data.formations) this.formations = data.formations;
        if (data.announcements) this.announcements = data.announcements;
        if (data.courses) this.courses = data.courses;
        this.saveToStorage();
        this.show('home');
        this.showToast('✅ Données importées');
      } catch (error) {
        this.showToast('❌ Erreur lors de l\'import');
      }
    };
    reader.readAsText(file);
  }

  markNotificationsSeen() {
    this.notifications = 0;
    this.updateNotificationBadge();
  }

  updateNotificationBadge() {
    const badge = document.getElementById('notifBadge');
    if (this.notifications > 0) {
      badge.textContent = this.notifications;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  // ===== STORAGE =====
  saveToStorage() {
    localStorage.setItem('gvsplus_user', JSON.stringify(this.user));
    localStorage.setItem('gvsplus_data', JSON.stringify({
      formations: this.formations,
      announcements: this.announcements,
      courses: this.courses
    }));
  }

  loadFromStorage() {
    const user = localStorage.getItem('gvsplus_user');
    if (user) {
      this.user = JSON.parse(user);
    }

    const data = localStorage.getItem('gvsplus_data');
    if (data) {
      const parsed = JSON.parse(data);
      this.formations = parsed.formations || [];
      this.announcements = parsed.announcements || [];
      this.courses = parsed.courses || [];
    }
  }

  // ===== UI =====
  showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }
}

// ===== FONCTIONS GLOBALES =====
const app = new GVSApp();

function show(page) {
  app.show(page);
}

function doLogin() {
  app.doLogin();
}

function doSignup() {
  app.doSignup();
}

function doLogout() {
  app.doLogout();
}

function switchAuthTab(tab) {
  const loginTab = document.getElementById('loginTab');
  const signupTab = document.getElementById('signupTab');
  const tabLoginBtn = document.getElementById('tabLoginBtn');
  const tabSignupBtn = document.getElementById('tabSignupBtn');

  if (tab === 'login') {
    loginTab.classList.remove('hidden');
    signupTab.classList.add('hidden');
    tabLoginBtn.classList.add('active');
    tabSignupBtn.classList.remove('active');
  } else {
    loginTab.classList.add('hidden');
    signupTab.classList.remove('hidden');
    tabLoginBtn.classList.remove('active');
    tabSignupBtn.classList.add('active');
  }
}

function saveProfile() {
  app.saveProfile();
}

function doSearch() {
  app.doSearch();
}

function exportData() {
  app.exportData();
}

function importData(input) {
  app.importData(input);
}

function markNotificationsSeen() {
  app.markNotificationsSeen();
}

function toggleTheme() {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme');
  const newTheme = current === 'light' ? 'dark' : 'light';
  html.setAttribute('data-theme', newTheme);
  localStorage.setItem('gvsplus_theme', newTheme);
}

// Charger le thème sauvegardé
const savedTheme = localStorage.getItem('gvsplus_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
