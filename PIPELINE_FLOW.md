# CI/CD Pipeline Connection Flow

## 🔄 Complete Pipeline Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CI/CD PIPELINE FLOW                              │
└─────────────────────────────────────────────────────────────────────────┘

1️⃣  DEVELOPER
    │
    │ git push
    ▼
2️⃣  GITHUB REPOSITORY
    │ https://github.com/adityasingh1409/CICD-project
    │
    │ Webhook Trigger
    │ POST http://jenkins:8080/github-webhook/
    ▼
3️⃣  JENKINS SERVER
    │ Receives webhook → Triggers build
    │
    ├─► Stage 1: Checkout
    │   └─ Clones repository from GitHub
    │      ✅ Requires: github-credentials
    │
    ├─► Stage 2: Environment Setup
    │   └─ Checks Node, NPM, Docker versions
    │
    ├─► Stage 3: Install Dependencies
    │   └─ Runs npm install
    │
    ├─► Stage 4: Code Quality Check
    │   └─ Runs linting (if configured)
    │
    ├─► Stage 5: Run Tests
    │   └─ Runs npm test (if configured)
    │
    ├─► Stage 6: Build Docker Image
    │   │ docker build -t username/cicd-app:BUILD_NUMBER .
    │   └─ Creates containerized application
    │      ✅ Requires: Docker running on Jenkins
    │
    ├─► Stage 7: Security Scan
    │   └─ Scans image for vulnerabilities (optional)
    │
    ├─► Stage 8: Push to Registry
    │   │ docker push username/cicd-app:BUILD_NUMBER
    │   └─ Uploads image to Docker Hub
    │      ✅ Requires: docker-hub-credentials
    │
    ├─► Stage 9: Deploy to AWS EC2
    │   │ SSH to EC2 → Pull image → Run container
    │   └─ Deploys application
    │      ✅ Requires: aws-ec2-ssh-key
    │
    ├─► Stage 10: Health Check
    │   └─ Verifies application is running
    │
    └─► Stage 11: Cleanup
        └─ Removes old images and containers
        
    ▼
4️⃣  DOCKER HUB
    │ Stores Docker images
    │ username/cicd-app:latest
    │
    ▼
5️⃣  AWS EC2 INSTANCE
    │ Pulls and runs Docker container
    │ Application accessible at http://EC2_IP
    │
    ▼
6️⃣  END USERS
    Access application via browser


┌─────────────────────────────────────────────────────────────────────────┐
│                    CONNECTION POINTS TO VERIFY                           │
└─────────────────────────────────────────────────────────────────────────┘

Connection 1: GitHub → Jenkins
├─ Component: GitHub Webhook
├─ URL: http://YOUR_JENKINS_URL:8080/github-webhook/
├─ Status: Check webhook deliveries in GitHub
├─ Common Issues:
│  ❌ Jenkins not accessible from internet
│  ❌ Wrong webhook URL
│  ❌ Firewall blocking requests
└─ Solution: Use ngrok or deploy Jenkins publicly

Connection 2: Jenkins → GitHub
├─ Component: Git SCM
├─ Credentials: github-credentials
├─ Repository: https://github.com/adityasingh1409/CICD-project.git
├─ Common Issues:
│  ❌ Missing credentials
│  ❌ Wrong GitHub token
│  ❌ Token lacks required scopes
└─ Solution: Add GitHub Personal Access Token with repo scope

Connection 3: Jenkins → Docker
├─ Component: Docker daemon
├─ Requirement: Jenkins user in docker group
├─ Test: docker exec jenkins-lts docker ps
├─ Common Issues:
│  ❌ Permission denied
│  ❌ Docker not running
│  ❌ Jenkins user not in docker group
└─ Solution: usermod -aG docker jenkins

Connection 4: Jenkins → Docker Hub
├─ Component: Docker Registry
├─ Credentials: docker-hub-credentials
├─ Action: docker push username/cicd-app
├─ Common Issues:
│  ❌ Wrong credentials
│  ❌ Repository doesn't exist
│  ❌ No write permissions
└─ Solution: Verify Docker Hub credentials and create repository

Connection 5: Jenkins → AWS EC2
├─ Component: SSH Agent
├─ Credentials: aws-ec2-ssh-key
├─ Connection: ssh ubuntu@EC2_IP
├─ Common Issues:
│  ❌ Wrong SSH key
│  ❌ Security group blocks port 22
│  ❌ Wrong EC2 IP address
│  ❌ Key permissions too open
└─ Solution: Verify SSH key and security group rules

Connection 6: EC2 → Docker Hub
├─ Component: Docker pull
├─ Action: docker pull username/cicd-app
├─ Common Issues:
│  ❌ Docker not installed on EC2
│  ❌ Image doesn't exist
│  ❌ Network connectivity issues
└─ Solution: Install Docker on EC2 and verify image exists


┌─────────────────────────────────────────────────────────────────────────┐
│                    REQUIRED CREDENTIALS SUMMARY                          │
└─────────────────────────────────────────────────────────────────────────┘

1. github-credentials
   ├─ Type: Username with password
   ├─ Username: Your GitHub username
   ├─ Password: GitHub Personal Access Token
   ├─ Scopes: repo, admin:repo_hook, workflow
   └─ Used in: Checkout stage

2. docker-hub-credentials
   ├─ Type: Username with password
   ├─ Username: Your Docker Hub username
   ├─ Password: Docker Hub password or access token
   └─ Used in: Push to Registry stage

3. aws-ec2-ssh-key
   ├─ Type: SSH Username with private key
   ├─ Username: ubuntu
   ├─ Private Key: Contents of .pem file
   └─ Used in: Deploy to AWS EC2 stage


┌─────────────────────────────────────────────────────────────────────────┐
│                    CONFIGURATION FILES CHECKLIST                         │
└─────────────────────────────────────────────────────────────────────────┘

✅ Jenkinsfile
   ├─ Location: Repository root
   ├─ DOCKER_IMAGE: Must be YOUR_USERNAME/cicd-app
   ├─ EC2_HOST: Must be your actual EC2 IP
   └─ Credentials IDs must match Jenkins

✅ cicd-config.xml
   ├─ Location: Jenkins job configuration
   ├─ Repository URL: https://github.com/adityasingh1409/CICD-project.git
   ├─ Credentials: github-credentials
   ├─ Branch: */main
   └─ Webhook trigger: Enabled

✅ Dockerfile
   ├─ Location: Repository root
   ├─ Base image: node:16-alpine
   ├─ Exposes: Port 3000
   └─ CMD: node server.js

✅ GitHub Webhook
   ├─ Location: Repository Settings → Webhooks
   ├─ Payload URL: http://YOUR_JENKINS_URL:8080/github-webhook/
   ├─ Content type: application/json
   ├─ Events: Just the push event
   └─ Active: ✅


┌─────────────────────────────────────────────────────────────────────────┐
│                    QUICK DIAGNOSTIC STEPS                                │
└─────────────────────────────────────────────────────────────────────────┘

Step 1: Verify Jenkins is running
   $ docker ps | grep jenkins
   ✅ Should show jenkins-lts container running

Step 2: Verify Jenkins can access Docker
   $ docker exec jenkins-lts docker ps
   ✅ Should list running containers

Step 3: Verify GitHub webhook
   → Go to GitHub → Settings → Webhooks
   ✅ Should show green checkmark

Step 4: Verify Jenkins credentials
   → Jenkins → Manage Credentials
   ✅ Should have all 3 credentials

Step 5: Verify Jenkinsfile values
   → Check DOCKER_IMAGE and EC2_HOST
   ✅ Should NOT have placeholder values

Step 6: Test manual build
   → Jenkins → cicd-pipeline → Build Now
   ✅ Should complete all stages successfully

Step 7: Test automatic trigger
   → Push code to GitHub
   ✅ Jenkins should automatically start build


┌─────────────────────────────────────────────────────────────────────────┐
│                    TROUBLESHOOTING DECISION TREE                         │
└─────────────────────────────────────────────────────────────────────────┘

Pipeline not starting automatically?
├─ Is webhook configured? → NO → Add webhook in GitHub
├─ Is webhook showing green? → NO → Check Jenkins accessibility
├─ Is Jenkins accessible from internet? → NO → Use ngrok or deploy publicly
└─ Are credentials correct? → NO → Update github-credentials

Build fails at Checkout stage?
├─ Are GitHub credentials added? → NO → Add github-credentials
├─ Is token valid? → NO → Generate new token
├─ Does token have repo scope? → NO → Update token scopes
└─ Is repository URL correct? → NO → Update cicd-config.xml

Build fails at Docker Build stage?
├─ Is Docker running? → NO → Start Docker
├─ Can Jenkins access Docker? → NO → Add jenkins to docker group
├─ Is Dockerfile valid? → NO → Fix Dockerfile syntax
└─ Is there enough disk space? → NO → Clean up Docker images

Build fails at Push to Registry stage?
├─ Are Docker Hub credentials added? → NO → Add docker-hub-credentials
├─ Is username correct? → NO → Update credentials
├─ Does repository exist in Docker Hub? → NO → Create repository
└─ Does token have write permission? → NO → Generate new token

Build fails at Deploy to AWS stage?
├─ Is EC2 SSH key added? → NO → Add aws-ec2-ssh-key
├─ Is EC2 IP correct in Jenkinsfile? → NO → Update EC2_HOST
├─ Is security group allowing SSH? → NO → Add port 22 to security group
├─ Is Docker installed on EC2? → NO → Install Docker on EC2
└─ Can you SSH manually? → NO → Check key permissions (chmod 400)


┌─────────────────────────────────────────────────────────────────────────┐
│                    SUCCESS INDICATORS                                    │
└─────────────────────────────────────────────────────────────────────────┘

✅ GitHub webhook shows green checkmark
✅ Jenkins build starts automatically on git push
✅ All pipeline stages show green checkmarks
✅ Docker image appears in Docker Hub
✅ Application is accessible at http://EC2_IP
✅ No error messages in Jenkins console
✅ Health check returns 200 OK
✅ Email notification received (if configured)


┌─────────────────────────────────────────────────────────────────────────┐
│                    NEXT STEPS                                            │
└─────────────────────────────────────────────────────────────────────────┘

1. Run setup script:
   PS> .\setup-pipeline.ps1

2. Add credentials in Jenkins:
   → http://localhost:8080/credentials/

3. Configure GitHub webhook:
   → https://github.com/adityasingh1409/CICD-project/settings/hooks

4. Test the pipeline:
   → Make a commit and push to GitHub

5. Monitor the build:
   → Watch Jenkins console output

6. Verify deployment:
   → Access http://EC2_IP in browser

For detailed instructions, see:
- PIPELINE_SETUP_GUIDE.md
- TROUBLESHOOTING_CHECKLIST.md
```
