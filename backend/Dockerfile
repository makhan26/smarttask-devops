# Utiliser une image Node.js legere officielle LTS
FROM node:20-alpine

# Definir le repertoire de travail
WORKDIR /app

# Copier les fichiers de dependances
COPY package*.json ./

# Installer les dependances de production
RUN npm install --only=production

# Copier le code source
COPY . .

# Exposer le port de l'API
EXPOSE 5000

# Variables d'environnement par defaut
ENV PORT=5000 \
    NODE_ENV=production

# Verifier la sante du conteneur (Healthcheck)
HEALTHCHECK --interval=5s --timeout=5s --start-period=10s --retries=5 \
  CMD node -e "require('http').get('http://localhost:5000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)}).on('error', () => process.exit(1))"

# Demarrer l'application
CMD ["node", "server.js"]
