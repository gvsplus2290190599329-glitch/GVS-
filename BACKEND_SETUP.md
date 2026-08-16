# Backend API Setup - GVS+

## 🚀 Setup rapide avec Node.js + Express

### 1. Installation

```bash
mkdir gvsplus-backend
cd gvsplus-backend
npm init -y
npm install express cors dotenv multer bcryptjs jsonwebtoken mongodb
```

### 2. Structure du projet

```
gvsplus-backend/
├── server.js
├── .env
├── .gitignore
├── routes/
│   ├── auth.js
│   ├── formations.js
│   ├── announcements.js
│   ├── courses.js
│   └── admin.js
├── models/
│   ├── User.js
│   ├── Formation.js
│   ├── Announcement.js
│   ├── Course.js
│   └── Inscription.js
├── middleware/
│   ├── auth.js
│   └── admin.js
└── uploads/
    ├── courses/
    ├── banners/
    └── avatars/
```

### 3. Fichier .env

```env
PORT=3000
NODE_ENV=development

# Base de données
MONGODB_URI=mongodb://localhost:27017/gvsplus

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d

# Admin
ADMIN_PASSWORD=GVS+2026

# CORS
CORS_ORIGIN=http://localhost:8000,https://gvsplus.example.com

# Email (optionnel)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### 4. server.js

```javascript
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(','),
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.static('../'));
app.use('/uploads', express.static('uploads'));

// MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// Routes
app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/formations'));
app.use('/api', require('./routes/announcements'));
app.use('/api', require('./routes/courses'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ 
    error: err.message || 'Internal server error' 
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 GVS+ Backend running on port ${PORT}`);
});
```

### 5. Modèles (MongoDB)

#### models/User.js
```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: String,
  avatar: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Hash password avant save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Méthode pour vérifier le mot de passe
userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

#### models/Formation.js
```javascript
const mongoose = require('mongoose');

const formationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: String,
  duration: String,
  image: String,
  maxParticipants: Number,
  startDate: Date,
  endDate: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Formation', formationSchema);
```

#### models/Announcement.js
```javascript
const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  image: String,
  hideFromSearch: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Announcement', announcementSchema);
```

### 6. Routes - routes/auth.js

```javascript
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Identifiants incorrects' });
    }
    
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Identifiants incorrects' });
    }
    
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );
    
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Tous les champs requis' });
    }
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email déjà utilisé' });
    }
    
    const user = new User({ name, email, password });
    await user.save();
    
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );
    
    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
```

### 7. Routes - routes/formations.js

```javascript
const express = require('express');
const Formation = require('../models/Formation');

const router = express.Router();

// Get all formations
router.get('/formations', async (req, res) => {
  try {
    const formations = await Formation.find().sort({ createdAt: -1 });
    res.json(formations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single formation
router.get('/formations/:id', async (req, res) => {
  try {
    const formation = await Formation.findById(req.params.id);
    if (!formation) return res.status(404).json({ error: 'Not found' });
    res.json(formation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

### 8. Middleware - middleware/admin.js

```javascript
const verifyAdmin = (req, res, next) => {
  const adminPassword = req.body.password || req.headers['x-admin-password'];
  
  if (adminPassword !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Admin password incorrect' });
  }
  
  req.isAdmin = true;
  next();
};

module.exports = { verifyAdmin };
```

### 9. Lancer le serveur

```bash
node server.js
# ou avec nodemon en développement
npm install -g nodemon
nodemon server.js
```

## 🌐 Déploiement Backend

### Avec Heroku
```bash
heroku login
heroku create gvsplus-backend
heroku addons:create mongolab:sandbox
git push heroku main
```

### Avec Railway
```bash
railway login
railway init
railway up
```

### Avec Render
1. Connecter GitHub
2. Créer Web Service
3. Connecter MongoDB Atlas

## 📝 Variables d'environnement en production

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/gvsplus
JWT_SECRET=use_a_strong_random_secret
CORS_ORIGIN=https://gvsplus.example.com
```

## ✅ Checklist de sécurité

- [ ] JWT secret fort (>20 caractères)
- [ ] HTTPS en production
- [ ] CORS configuré (domaines autorisés)
- [ ] Rate limiting sur endpoints sensibles
- [ ] Validation des inputs
- [ ] Hashage des mots de passe
- [ ] Logs des erreurs sécurisés
- [ ] Gestion des tokens expirés
- [ ] Protection contre les injections SQL
- [ ] Headers de sécurité (helmet.js)

## 🆘 Support

Pour plus de détails: consultez la doc GVS+ sur GitHub
