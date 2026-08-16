#!/bin/bash
# Script pour créer un ZIP du projet GVS+

echo "📦 Création du fichier ZIP..."

# Créer un répertoire temporaire
mkdir -p dist

# Copier tous les fichiers essentiels
zip -r dist/GVS-Plus-App.zip \
  index.html \
  app.js \
  config.js \
  api-client.js \
  styles.css \
  service-worker.js \
  manifest.json \
  README.md \
  BACKEND_SETUP.md \
  .gitignore \
  vercel.json \
  netlify.toml \
  timezone-clock.html

echo "✅ ZIP créé: dist/GVS-Plus-App.zip"
echo "📥 Vous pouvez maintenant télécharger le fichier!"
