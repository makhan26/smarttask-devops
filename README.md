# 🚀 SmartTask DevOps Platform (SmartTech)

> **Examen Microservices, Docker & Jenkins** - Master 1 ISI 2025-2026  
> **Professeur :** Constantin S.E BASSENE  
> **Auteur :** Papa Makhan Ibrahima Camara  
 

---

## 📖 Sommaire
1. [Présentation du Projet](#-présentation-du-projet)
2. [Architecture Microservices](#-architecture-microservices)
3. [Structure du Dépôt](#-structure-du-dépôt)
4. [Projet 1 : Conteneurisation Docker](#-projet-1--conteneurisation-docker)
5. [Projet 2 : Déploiement Docker Compose](#-projet-2--déploiement-docker-compose)
6. [Projet 3 : Gestion du Code Source avec GitHub](#-projet-3--gestion-du-code-source-avec-github)
7. [Projet 4 : Pipeline CI/CD Jenkins Multibranch](#-projet-4--pipeline-cicd-jenkins-multibranch)
8. [Vérification et Tests](#-vérification-et-tests)

---

## 🌟 Présentation du Projet
Dans le cadre de la modernisation des processus de développement et de déploiement de **SmartTech**, ce projet met en place une démarche **DevOps complète** pour l'application de gestion de tâches **SmartTask**.

L'application est composée de trois services indépendants :
- **Frontend** : Interface utilisateur web moderne, réactive et intuitive (servie par Nginx avec reverse-proxy intégré).
- **Backend** : API REST développée en Node.js Express connectée à la base de données.
- **Base de Données** : PostgreSQL 16 Alpine avec persistance des données via volume Docker.

---

## 🏗️ Architecture Microservices

```text
[ Navigateur Web ]
       │ (Port 80)
       ▼
┌───────────────────────────────────────────────────────────┐
│              Réseau Docker : smarttask-network            │
│                                                           │
│  ┌──────────────────┐           ┌──────────────────────┐  │
│  │     Frontend     │  /api/*   │       Backend        │  │
│  │ (Nginx : Port 80)├──────────►│(Node.js : Port 5000) │  │
│  └──────────────────┘           └──────────┬───────────┘  │
│                                            │ (Port 5432)  │
│                                            ▼              │
│                                 ┌──────────────────────┐  │
│                                 │     Base de Données  │  │
│                                 │(PostgreSQL 16: 5432) │  │
│                                 └──────────┬───────────┘  │
│                                            │              │
└────────────────────────────────────────────┼──────────────┘
                                             ▼
                                  [ Volume : postgres_data ]
```

---

## 📂 Structure du Dépôt

```text
smarttask-devops/
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── index.html
│   ├── style.css
│   └── app.js
├── database/
│   └── init.sql
├── docker-compose.yml
├── Jenkinsfile
└── README.md
```

---

## 🐳 Projet 1 : Conteneurisation Docker

### 1. Construction des images
```bash
# Backend
docker build -t smarttask-backend:latest ./backend

# Frontend
docker build -t smarttask-frontend:latest ./frontend
```

### 2. Lancement manuel sur réseau dédié
```bash
docker network create smarttask-network

# Lancer PostgreSQL
docker run -d --name smarttask-database \
  --network smarttask-network \
  -e POSTGRES_DB=smarttask_db \
  -e POSTGRES_USER=smartuser \
  -e POSTGRES_PASSWORD=smartpassword \
  -p 5432:5432 \
  postgres:16-alpine

# Lancer le Backend
docker run -d --name smarttask-backend \
  --network smarttask-network \
  -e DB_HOST=smarttask-database \
  -e DB_USER=smartuser \
  -e DB_PASSWORD=smartpassword \
  -e DB_NAME=smarttask_db \
  -p 5000:5000 \
  smarttask-backend:latest

# Lancer le Frontend
docker run -d --name smarttask-frontend \
  --network smarttask-network \
  -p 80:80 \
  smarttask-frontend:latest
```

---

## 🐙 Projet 2 : Déploiement Docker Compose

Pour démarrer toute la pile avec un seul fichier :
```bash
# Démarrer tous les services en arrière-plan
docker compose up -d --build

# Vérifier le statut des conteneurs
docker compose ps

# Voir les logs en temps réel
docker compose logs -f

# Arrêter les services
docker compose down
```

Accès à l'application :
- **Interface Web :** `http://localhost:80` ou `http://IP_SERVEUR:80`
- **API Healthcheck :** `http://localhost:5000/api/health`
- **Liste des tâches :** `http://localhost:5000/api/tasks`

---

## 🌿 Projet 3 : Gestion du Code Source avec GitHub

Branches créées conformément aux exigences :
- `Dev` : Branche de développement et d'intégration continue
- `Prod` : Branche de production / release stable

### Commandes Git utilisées :
```bash
git init
git add .
git commit -m "feat: Initialisation projet SmartTask DevOps"
git branch -M Prod
git branch Dev
git remote add origin https://github.com/<VOTRE_USER>/smarttask-devops.git
git push -u origin Prod
git push -u origin Dev
```

---

## ⚙️ Projet 4 : Pipeline CI/CD Jenkins Multibranch

Le fichier `Jenkinsfile` automatise :
1. **Récupération du code** (`Checkout SCM`)
2. **Validation des fichiers** (`Lint & Validation`)
3. **Build des images Docker** (`Construction des Images Docker`)
4. **Attribution des tags** (`Attribution des Tags`) selon la branche et le numéro de build
5. **Connexion sécurisée à Docker Hub** (`withCredentials`)
6. **Publication (Push)** des images vers le registre public Docker Hub

---

## 📊 Livrables Fournis
- ✅ Dépôt GitHub : `https://github.com/<VOTRE_USER>/smarttask-devops`
- ✅ Rapport d'ingénierie DevOps détaillé avec captures d'écran
- ✅ Présentation PowerPoint pour la soutenance orale
