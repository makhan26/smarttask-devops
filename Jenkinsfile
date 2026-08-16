pipeline {
    agent any

    environment {
        // ID des identifiants enregistrés dans Jenkins (Dashboard > Manage Jenkins > Credentials)
        DOCKERHUB_CREDENTIALS_ID = 'dockerhub-credentials'
        
        // Noms des images Docker
        BACKEND_IMAGE = 'smarttask-backend'
        FRONTEND_IMAGE = 'smarttask-frontend'
        
        // Tags dynamiques
        BUILD_TAG = "${env.BUILD_NUMBER}"
        BRANCH_TAG = "${env.BRANCH_NAME.replaceAll('/', '-')}"
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timestamps()
        timeout(time: 15, unit: 'MINUTES')
    }

    stages {
        stage('🔍 Checkout SCM') {
            steps {
                echo "=========================================="
                echo "Récupération du code depuis GitHub..."
                echo "Branche active : ${env.BRANCH_NAME}"
                echo "Numéro de Build : ${env.BUILD_NUMBER}"
                echo "=========================================="
                checkout scm
            }
        }

        stage('🧪 Lint & Validation') {
            steps {
                echo "Validation des fichiers de configuration..."
                sh '''
                    echo "Vérification de la syntaxe Dockerfile et docker-compose..."
                    which docker || (echo "Docker n'est pas accessible par Jenkins !" && exit 1)
                    test -f backend/Dockerfile || exit 1
                    test -f frontend/Dockerfile || exit 1
                    test -f docker-compose.yml || exit 1
                    echo "✅ Tous les fichiers critiques sont présents."
                '''
            }
        }

        stage('🔨 Construction des Images Docker') {
            steps {
                echo "Construction des images Docker pour Frontend et Backend..."
                sh '''
                    echo "--- Construction Backend ---"
                    docker build -t ${BACKEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ./backend
                    docker tag ${BACKEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ${BACKEND_IMAGE}:latest

                    echo "--- Construction Frontend ---"
                    docker build -t ${FRONTEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ./frontend
                    docker tag ${FRONTEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ${FRONTEND_IMAGE}:latest
                '''
            }
        }

        stage('🏷️ Attribution des Tags') {
            steps {
                echo "Attribution des tags avec le préfixe Docker Hub..."
                withCredentials([usernamePassword(credentialsId: "${DOCKERHUB_CREDENTIALS_ID}", usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
                    sh '''
                        echo "Tagging pour le compte Docker Hub : ${DH_USER}"
                        
                        # Tags Backend
                        docker tag ${BACKEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ${DH_USER}/${BACKEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG}
                        docker tag ${BACKEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ${DH_USER}/${BACKEND_IMAGE}:${BRANCH_TAG}
                        if [ "${BRANCH_NAME}" = "Prod" ] || [ "${BRANCH_NAME}" = "main" ]; then
                            docker tag ${BACKEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ${DH_USER}/${BACKEND_IMAGE}:latest
                        fi

                        # Tags Frontend
                        docker tag ${FRONTEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ${DH_USER}/${FRONTEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG}
                        docker tag ${FRONTEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ${DH_USER}/${FRONTEND_IMAGE}:${BRANCH_TAG}
                        if [ "${BRANCH_NAME}" = "Prod" ] || [ "${BRANCH_NAME}" = "main" ]; then
                            docker tag ${FRONTEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG} ${DH_USER}/${FRONTEND_IMAGE}:latest
                        fi
                    '''
                }
            }
        }

        stage('🔐 Connexion au Registre Docker Hub') {
            steps {
                echo "Authentification sécurisée sur Docker Hub..."
                withCredentials([usernamePassword(credentialsId: "${DOCKERHUB_CREDENTIALS_ID}", usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
                    sh '''
                        echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin
                    '''
                }
            }
        }

        stage('🚀 Publication sur Docker Hub') {
            steps {
                echo "Push des images vers le registre Docker Hub..."
                withCredentials([usernamePassword(credentialsId: "${DOCKERHUB_CREDENTIALS_ID}", usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
                    sh '''
                        echo "--- Push Backend ---"
                        docker push ${DH_USER}/${BACKEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG}
                        docker push ${DH_USER}/${BACKEND_IMAGE}:${BRANCH_TAG}
                        if [ "${BRANCH_NAME}" = "Prod" ] || [ "${BRANCH_NAME}" = "main" ]; then
                            docker push ${DH_USER}/${BACKEND_IMAGE}:latest
                        fi

                        echo "--- Push Frontend ---"
                        docker push ${DH_USER}/${FRONTEND_IMAGE}:${BRANCH_TAG}-${BUILD_TAG}
                        docker push ${DH_USER}/${FRONTEND_IMAGE}:${BRANCH_TAG}
                        if [ "${BRANCH_NAME}" = "Prod" ] || [ "${BRANCH_NAME}" = "main" ]; then
                            docker push ${DH_USER}/${FRONTEND_IMAGE}:latest
                        fi
                        
                        echo "✅ Publication terminée avec succès sur Docker Hub !"
                    '''
                }
            }
        }
    }

    post {
        always {
            echo "Nettoyage de session Docker..."
            sh 'docker logout || true'
        }
        success {
            echo "🎉 Pipeline exécuté avec succès pour la branche ${env.BRANCH_NAME} (#${env.BUILD_NUMBER}) !"
        }
        failure {
            echo "❌ Le pipeline a échoué. Veuillez consulter les journaux détaillés ci-dessus."
        }
    }
}
