// Exemple d'intégration avec un backend réel
// À ajouter dans app.js pour remplacer les fetch basiques

class APIClient {
  constructor(baseURL) {
    this.baseURL = baseURL || 'http://localhost:3000';
    this.token = localStorage.getItem('gvsplus_auth_token');
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      if (response.status === 401) {
        // Token expiré
        localStorage.removeItem('gvsplus_auth_token');
        window.location.href = '/?page=auth';
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'API Error');
      }

      return data;
    } catch (error) {
      console.error('[API Error]', error);
      throw error;
    }
  }

  // ===== AUTH =====
  async login(email, password) {
    const data = await this.request('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data.token) {
      localStorage.setItem('gvsplus_auth_token', data.token);
      this.token = data.token;
    }
    return data;
  }

  async signup(name, email, password) {
    const data = await this.request('/api/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    if (data.token) {
      localStorage.setItem('gvsplus_auth_token', data.token);
      this.token = data.token;
    }
    return data;
  }

  async logout() {
    await this.request('/api/logout', { method: 'POST' });
    localStorage.removeItem('gvsplus_auth_token');
    this.token = null;
  }

  // ===== DATA =====
  async getFormations() {
    return this.request('/api/formations');
  }

  async getAnnouncements() {
    return this.request('/api/announcements');
  }

  async getCourses() {
    return this.request('/api/courses');
  }

  async getStats() {
    return this.request('/api/stats');
  }

  // ===== ADMIN =====
  async adminLogin(password) {
    return this.request('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password })
    });
  }

  async addFormation(data) {
    return this.request('/api/admin/formations', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async addAnnouncement(data) {
    return this.request('/api/admin/announcements', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async addCourse(formData) {
    return this.request('/api/admin/courses', {
      method: 'POST',
      body: formData,
      headers: {} // Form-data, pas JSON
    });
  }

  async getUsers() {
    return this.request('/api/admin/users');
  }

  async getInscriptions() {
    return this.request('/api/admin/inscriptions');
  }

  async saveSettings(settings) {
    return this.request('/api/admin/settings', {
      method: 'POST',
      body: JSON.stringify(settings)
    });
  }

  async changePassword(password) {
    return this.request('/api/admin/password', {
      method: 'POST',
      body: JSON.stringify({ password })
    });
  }
}

// Utilisation dans app.js:
// this.api = new APIClient(CONFIG.API_BASE_URL);
// puis utiliser: await this.api.login(email, password);
