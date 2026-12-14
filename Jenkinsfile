
pipeline {
    agent any

    environment {
        IMAGE_NAME = 'gakuru1010/bmi-calculator'
        K8S_NAMESPACE = 'gakuru-2026'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'Source code checked out successfully.'
            }
        }

        stage('Run Tests') {
            steps {
                sh '''
                    docker run --rm \
                      -v "$WORKSPACE:/app" \
                      -w /app \
                      node:22-alpine npm test
                '''
            }
        }

         stage('Security Audit') {
            steps {
                sh '''
                    docker run --rm \
                      -v "$WORKSPACE:/app" \
                      -w /app \
                      node:22-alpine \
                      npm audit --omit=dev --audit-level=high \
                      --registry=https://registry.npmjs.org/
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                    docker build -t $IMAGE_NAME:$BUILD_NUMBER .
                '''
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login \
                          -u "$DOCKER_USER" --password-stdin

                        docker push $IMAGE_NAME:$BUILD_NUMBER

                        docker tag $IMAGE_NAME:$BUILD_NUMBER $IMAGE_NAME:latest
                        docker push $IMAGE_NAME:latest

                        docker logout
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                sh '''
                    kubectl apply --validate=false -f k8s/

                    kubectl set image deployment/bmi-calculator \
                      bmi-calculator=$IMAGE_NAME:$BUILD_NUMBER \
                      -n $K8S_NAMESPACE

                    kubectl rollout status deployment/bmi-calculator \
                      -n $K8S_NAMESPACE --timeout=180s
                '''
            }
        }

        stage('Verify Deployment') {
            steps {
                sh '''
                    kubectl get pods -n $K8S_NAMESPACE
                    kubectl get services -n $K8S_NAMESPACE
                '''
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Tests passed, image pushed, and Kubernetes deployment completed.'
        }
        failure {
            echo 'FAILED: Check the Jenkins Console Output for the error.'
        }
    }
}
