# Utiliser l'image Nginx legere Alpine
FROM nginx:1.25-alpine

# Supprimer la configuration par defaut de Nginx
RUN rm -rf /etc/nginx/conf.d/default.conf

# Copier la configuration personnalisee avec reverse proxy
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copier les fichiers statiques du frontend dans le dossier Nginx
COPY index.html style.css app.js /usr/share/nginx/html/

# Exposer le port 80 (HTTP)
EXPOSE 80

# Verifier la disponibilite de Nginx
HEALTHCHECK --interval=10s --timeout=3s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:80/ || exit 1

# Demarrer Nginx au premier plan
CMD ["nginx", "-g", "daemon off;"]
