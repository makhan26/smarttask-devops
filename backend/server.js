const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Configuration de la connexion PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'smarttask_db',
  user: process.env.DB_USER || 'smartuser',
  password: process.env.DB_PASSWORD || 'smartpassword',
});

// Initialisation automatique de la table si elle n'existe pas encore
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'TODO',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Base de donnees connectee et table `tasks` prete.');
  } catch (err) {
    console.error('⚠️ Erreur lors de l initialisation de la base de donnees (nouvelle tentative possible):', err.message);
  }
};

// Tentative initiale avec delai de reprise
setTimeout(initDb, 2000);

// Routes

// 1. Healthcheck
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({
      status: 'UP',
      service: 'SmartTask Backend API',
      database: 'Connected',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(200).json({
      status: 'DEGRADED',
      service: 'SmartTask Backend API',
      database: 'Disconnected: ' + err.message,
      timestamp: new Date().toISOString()
    });
  }
});

// 2. Obtenir toutes les tâches
app.get('/api/tasks', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tasks ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Erreur GET /api/tasks:', err);
    res.status(500).json({ error: 'Erreur lors de la recuperation des taches' });
  }
});

// 3. Creer une nouvelle tache
app.post('/api/tasks', async (req, res) => {
  const { title, description, status } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Le titre est obligatoire.' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO tasks (title, description, status) VALUES ($1, $2, $3) RETURNING *',
      [title, description || '', status || 'TODO']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Erreur POST /api/tasks:', err);
    res.status(500).json({ error: 'Erreur lors de la creation de la tache' });
  }
});

// 4. Mettre à jour une tâche
app.put('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;
  try {
    const current = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    if (current.rows.length === 0) {
      return res.status(404).json({ error: 'Tache non trouvee' });
    }

    const updatedTitle = title !== undefined ? title : current.rows[0].title;
    const updatedDesc = description !== undefined ? description : current.rows[0].description;
    const updatedStatus = status !== undefined ? status : current.rows[0].status;

    const result = await pool.query(
      'UPDATE tasks SET title = $1, description = $2, status = $3 WHERE id = $4 RETURNING *',
      [updatedTitle, updatedDesc, updatedStatus, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erreur PUT /api/tasks/:id:', err);
    res.status(500).json({ error: 'Erreur lors de la mise a jour de la tache' });
  }
});

// 5. Supprimer une tâche
app.delete('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tache non trouvee' });
    }
    res.json({ message: 'Tache supprimee avec succes', task: result.rows[0] });
  } catch (err) {
    console.error('Erreur DELETE /api/tasks/:id:', err);
    res.status(500).json({ error: 'Erreur lors de la suppression de la tache' });
  }
});

// Demarrage du serveur
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 SmartTask Backend ecoute sur http://0.0.0.0:${PORT}`);
});
