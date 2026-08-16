-- Initialisation de la base de données SmartTask

CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'TODO',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insertion de quelques tâches exemples pour la démonstration
INSERT INTO tasks (title, description, status) VALUES
('Conteneuriser le Frontend et Backend', 'Créer les Dockerfiles et tester les builds', 'DONE'),
('Configurer Docker Compose', 'Définir les services, le réseau dédié et les volumes', 'IN_PROGRESS'),
('Mettre en place la CI/CD Jenkins', 'Créer le pipeline multibranche avec publication Docker Hub', 'TODO')
ON CONFLICT DO NOTHING;
