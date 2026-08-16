// Detection intelligente de l'URL de l'API (Reverse proxy Nginx '/api' ou direct)
const API_URL = window.location.port === '3000' 
  ? 'http://' + window.location.hostname + ':5000/api'
  : '/api';

let currentFilter = 'ALL';
let tasksCache = [];

// Elements DOM
const taskForm = document.getElementById('taskForm');
const taskTitle = document.getElementById('taskTitle');
const taskDesc = document.getElementById('taskDesc');
const taskStatus = document.getElementById('taskStatus');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const apiDot = document.getElementById('apiDot');
const apiStatus = document.getElementById('apiStatus');
const filterBtns = document.querySelectorAll('.filter-btn');

// Verification de la sante de l'API
async function checkHealth() {
    try {
        const response = await fetch(`${API_URL}/health`);
        const data = await response.json();
        if (data.status === 'UP' || data.status === 'DEGRADED') {
            apiDot.className = 'dot online';
            apiStatus.textContent = 'API En Ligne (DB ' + data.database + ')';
        } else {
            throw new Error('API down');
        }
    } catch (err) {
        apiDot.className = 'dot offline';
        apiStatus.textContent = 'API Hors Ligne';
    }
}

// Charger les tâches
async function loadTasks() {
    try {
        const response = await fetch(`${API_URL}/tasks`);
        if (!response.ok) throw new Error('Erreur HTTP ' + response.status);
        tasksCache = await response.json();
        renderTasks();
    } catch (err) {
        console.error('Erreur chargement tâches:', err);
        taskList.innerHTML = `
            <div class="empty-state">
                <p>⚠️ Impossible de charger les tâches.</p>
                <small>${err.message}</small>
            </div>
        `;
    }
}

// Afficher les tâches filtrées
function renderTasks() {
    const filtered = tasksCache.filter(t => currentFilter === 'ALL' || t.status === currentFilter);
    taskCount.textContent = filtered.length;

    if (filtered.length === 0) {
        taskList.innerHTML = `<div class="empty-state">Aucune tâche trouvée pour ce filtre.</div>`;
        return;
    }

    taskList.innerHTML = filtered.map(t => `
        <div class="task-item" data-id="${t.id}">
            <div class="task-info">
                <h4>${escapeHtml(t.title)}</h4>
                ${t.description ? `<p>${escapeHtml(t.description)}</p>` : ''}
                <span class="task-meta">📅 ${new Date(t.created_at).toLocaleString('fr-FR')}</span>
            </div>
            <div class="task-actions">
                <select class="status-select" onchange="updateTaskStatus(${t.id}, this.value)">
                    <option value="TODO" ${t.status === 'TODO' ? 'selected' : ''}>📌 TODO</option>
                    <option value="IN_PROGRESS" ${t.status === 'IN_PROGRESS' ? 'selected' : ''}>⏳ IN_PROGRESS</option>
                    <option value="DONE" ${t.status === 'DONE' ? 'selected' : ''}>✅ DONE</option>
                </select>
                <button class="btn-icon" title="Supprimer" onclick="deleteTask(${t.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Ajouter une tâche
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newTask = {
        title: taskTitle.value.trim(),
        description: taskDesc.value.trim(),
        status: taskStatus.value
    };

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask)
        });

        if (response.ok) {
            taskTitle.value = '';
            taskDesc.value = '';
            taskStatus.value = 'TODO';
            await loadTasks();
        } else {
            alert('Erreur lors de l ajout de la tâche');
        }
    } catch (err) {
        alert('Erreur réseau : ' + err.message);
    }
});

// Mettre à jour le statut
window.updateTaskStatus = async function(id, newStatus) {
    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        if (response.ok) {
            await loadTasks();
        }
    } catch (err) {
        console.error('Erreur mise à jour:', err);
    }
};

// Supprimer une tâche
window.deleteTask = async function(id) {
    if (!confirm('Voulez-vous supprimer cette tâche ?')) return;
    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE'
        });
        if (response.ok) {
            await loadTasks();
        }
    } catch (err) {
        console.error('Erreur suppression:', err);
    }
};

// Gestion des filtres
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialisation
checkHealth();
loadTasks();
setInterval(checkHealth, 10000);
