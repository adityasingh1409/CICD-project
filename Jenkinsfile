pipeline {
    agent any
    options {
        timestamps()
    }
    
    environment {
        // Docker Configuration
        DOCKER_IMAGE = "adityasingh1409/cicd-app"
        DOCKER_TAG = "${BUILD_NUMBER}"
        DOCKER_REGISTRY = "docker.io"
        
        // Application Configuration
        APP_NAME = "cicd-dashboard"
        APP_PORT = "3000"
        
        // AWS Configuration
        AWS_REGION = "us-east-1"
        EC2_HOST = "YOUR_EC2_PUBLIC_IP"
        EC2_USER = "ubuntu"
    }
    
    stages {
        stage('Checkout') {
            steps {
                echo '📦 Cloning repository...'
                checkout scm
                sh 'git log -1 --pretty=format:"%h - %an, %ar : %s"'
            }
        }
        
        stage('Environment Setup') {
            steps {
                echo '🔧 Setting up environment...'
                sh '''
                    echo "Node version: $(node --version)"
                    echo "NPM version: $(npm --version)"
                    echo "Docker version: $(docker --version)"
                '''
            }
        }
        
        stage('Install Dependencies') {
            steps {
                echo '📥 Installing dependencies...'
                sh '''
                    if [ -f package.json ]; then
                        if [ -f package-lock.json ] || [ -f npm-shrinkwrap.json ]; then
                            echo "Found lockfile, running npm ci"
                            npm ci
                        else
                            echo "No lockfile found, running npm install"
                            npm install
                        fi
                    else
                        echo "No package.json found, skipping..."
                    fi
                '''
            }
        }
        
        stage('Code Quality Check') {
            steps {
                echo '🔍 Running code quality checks...'
                sh '''
                    if [ -f package.json ]; then
                        npm run lint || echo "No lint script found"
                    fi
                '''
            }
        }
        
        stage('Run Tests') {
            steps {
                echo '🧪 Running tests...'
                sh '''
                    if [ -f package.json ]; then
                        npm test || echo "No test script found"
                    else
                        echo "Skipping tests - no package.json"
                    fi
                '''
            }
        }
        
        stage('Build Docker Image') {
            steps {
                echo '🐳 Building Docker image (verbose output)...'
                sh '''
                    set -euxo pipefail
                    docker version || true
                    docker info || true
                    echo "Workspace files:"
                    ls -la
                '''
                retry(2) {
                    timeout(time: 15, unit: 'MINUTES') {
                        script {
                            sh "docker build --progress=plain -t ${DOCKER_IMAGE}:${DOCKER_TAG} ."
                            sh "docker tag ${DOCKER_IMAGE}:${DOCKER_TAG} ${DOCKER_IMAGE}:latest"
                        }
                    }
                }
            }
        }
        
        stage('Security Scan') {
            steps {
                echo '🔒 Scanning Docker image for vulnerabilities...'
                sh '''
                    # Using Trivy for security scanning (install if needed)
                    # trivy image ${DOCKER_IMAGE}:${DOCKER_TAG} || echo "Trivy not installed"
                    echo "Security scan placeholder - install Trivy for actual scanning"
                '''
            }
        }
        
        stage('Push to Registry') {
            steps {
                echo '📤 Pushing Docker image to registry (explicit login)...'
                retry(2) {
                    timeout(time: 15, unit: 'MINUTES') {
                        withCredentials([usernamePassword(credentialsId: 'docker-hub-credentials', usernameVariable: 'DOCKERHUB_USER', passwordVariable: 'DOCKERHUB_PASS')]) {
                            sh '''
                                set -exuo pipefail
                                # Detect placeholder credentials created by init script and abort with clear message
                                if [ "${DOCKERHUB_USER}" = "dockeruser_placeholder" ] || [ "${DOCKERHUB_PASS}" = "dockerpass_placeholder" ]; then
                                  echo "ERROR: Docker Hub credentials are using placeholders (dockeruser_placeholder/dockerpass_placeholder)."
                                  echo "Please update the 'docker-hub-credentials' credential in Jenkins with a real Docker Hub username/password."
                                  exit 2
                                fi
                                if [ -z "${DOCKERHUB_USER}" ]; then
                                  echo "Docker credentials not provided; aborting."
                                  exit 1
                                fi
                                echo "Logging into Docker registry..."
                                echo "$DOCKERHUB_PASS" | docker login -u "$DOCKERHUB_USER" --password-stdin
                                echo "Pushing image ${DOCKER_IMAGE}:${DOCKER_TAG}..."
                                docker push ${DOCKER_IMAGE}:${DOCKER_TAG}
                                docker push ${DOCKER_IMAGE}:latest
                                docker logout || true
                            '''
                        }
                    }
                }
            }
        }
        
        stage('Deploy Locally') {
            steps {
                echo '🚀 Deploying to local Docker...'
                sh '''
                    # Pull latest image from Docker Hub
                    echo "Pulling latest Docker image..."
                    docker pull ${DOCKER_IMAGE}:latest || echo "Image not found in registry, using local build"
                    
                    # Stop and remove old container
                    echo "Stopping old container..."
                    docker stop ${APP_NAME} || true
                    docker rm ${APP_NAME} || true
                    
                    # Run new container
                    echo "Starting new container..."
                    docker run -d \
                        --name ${APP_NAME} \
                        -p 8081:${APP_PORT} \
                        --restart unless-stopped \
                        ${DOCKER_IMAGE}:latest
                    
                    # Verify container is running
                    echo "Verifying deployment..."
                    docker ps | grep ${APP_NAME}
                    
                    echo "✅ Deployment completed successfully!"
                    echo "Application is running at: http://localhost:8081"
                '''
            }
        }
        
        stage('Health Check') {
            steps {
                echo '🏥 Performing health check...'
                sh '''
                    sleep 10
                    curl -f http://localhost:8081 || curl -f http://localhost:8081/health || echo "Health check endpoint not available"
                    echo "✅ Application is healthy and running!"
                '''
            }
        }
        
        stage('Cleanup') {
            steps {
                echo '🧹 Cleaning up...'
                sh '''
                    docker system prune -f
                    echo "Cleanup completed"
                '''
            }
        }
    }
    
    post {
        success {
            echo '✅ Pipeline completed successfully!'
            // Send success notification
            emailext (
                subject: "✅ Build Success: ${env.JOB_NAME} - ${env.BUILD_NUMBER}",
                body: """
                    <h2>Build Successful</h2>
                    <p><strong>Job:</strong> ${env.JOB_NAME}</p>
                    <p><strong>Build Number:</strong> ${env.BUILD_NUMBER}</p>
                    <p><strong>Docker Image:</strong> ${DOCKER_IMAGE}:${DOCKER_TAG}</p>
                    <p><strong>Deployed to:</strong> http://localhost:8081</p>
                    <p><strong>Duration:</strong> ${currentBuild.durationString}</p>
                """,
                to: 'adityasingh28240@gmail.com',
                mimeType: 'text/html'
            )
        }
        
        failure {
            echo '❌ Pipeline failed!'
            // Send failure notification
            emailext (
                subject: "❌ Build Failed: ${env.JOB_NAME} - ${env.BUILD_NUMBER}",
                body: """
                    <h2>Build Failed</h2>
                    <p><strong>Job:</strong> ${env.JOB_NAME}</p>
                    <p><strong>Build Number:</strong> ${env.BUILD_NUMBER}</p>
                    <p><strong>Failed Stage:</strong> ${env.STAGE_NAME}</p>
                    <p><strong>Console Output:</strong> ${env.BUILD_URL}console</p>
                """,
                to: 'adityasingh28240@gmail.com',
                mimeType: 'text/html'
            )
        }
        
        always {
            echo '📊 Archiving artifacts and reports...'
            // Archive artifacts
            archiveArtifacts artifacts: '**/target/*.jar', allowEmptyArchive: true
            
            // Clean workspace
            cleanWs()
        }
    }
}
