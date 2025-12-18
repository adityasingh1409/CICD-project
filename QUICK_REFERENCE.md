# 🚀 CI/CD Pipeline - Quick Reference Card

## 📌 Essential URLs

| Service | URL | Purpose |
|---------|-----|---------|
| **Jenkins** | http://localhost:8080 | CI/CD Server |
| **GitHub Repo** | https://github.com/adityasingh1409/CICD-project | Source Code |
| **Docker Hub** | https://hub.docker.com | Container Registry |
| **AWS EC2** | http://YOUR_EC2_IP | Deployed Application |

---

## 🔑 Required Credentials (Add in Jenkins)

### 1. GitHub Credentials
```
ID: github-credentials
Type: Username with password
Username: adityasingh1409
Password: <GitHub Personal Access Token>
Scopes: repo, admin:repo_hook, workflow
```

**Create token:** GitHub → Settings → Developer settings → Personal access tokens

### 2. Docker Hub Credentials
```
ID: docker-hub-credentials
Type: Username with password
Username: <Your Docker Hub username>
Password: <Docker Hub password or token>
```

**Create token:** Docker Hub → Account Settings → Security → New Access Token

### 3. AWS EC2 SSH Key
```
ID: aws-ec2-ssh-key
Type: SSH Username with private key
Username: ubuntu
Private Key: <Contents of your .pem file>
```

---

## ⚙️ Configuration Updates Needed

### Jenkinsfile (Lines 9 & 19)
```groovy
// BEFORE (Wrong - has placeholders)
DOCKER_IMAGE = "your-dockerhub-username/cicd-app"
EC2_HOST = "your-ec2-public-ip"

// AFTER (Correct - your actual values)
DOCKER_IMAGE = "YOUR_DOCKERHUB_USERNAME/cicd-app"
EC2_HOST = "54.123.45.67"  // Your actual EC2 IP
```

### GitHub Webhook
```
URL: http://YOUR_JENKINS_URL:8080/github-webhook/
Content type: application/json
Events: Just the push event
Active: ✅
```

**If Jenkins is on localhost:** Use ngrok to expose it
```bash
ngrok http 8080
# Use the ngrok URL in webhook
```

---

## 🔧 Quick Setup Commands

### 1. Run Setup Script (Automated)
```powershell
cd "C:\Users\Aditya\OneDrive\ドキュメント\cicd"
.\setup-pipeline.ps1
```

### 2. Manual Setup (If needed)

#### Update Jenkins Job Configuration
```powershell
docker exec jenkins-lts mkdir -p /var/jenkins_home/jobs/cicd-pipeline
docker cp .\cicd-config.xml jenkins-lts:/var/jenkins_home/jobs/cicd-pipeline/config.xml
docker exec jenkins-lts chown -R jenkins:jenkins /var/jenkins_home/jobs/cicd-pipeline
docker restart jenkins-lts
```

#### Fix Docker Permissions
```bash
docker exec -u root jenkins-lts usermod -aG docker jenkins
docker restart jenkins-lts
```

#### Setup EC2 (SSH into EC2 first)
```bash
# Install Docker on EC2
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# Verify
docker --version
```

---

## 🧪 Testing Commands

### Test 1: Manual Build
```
1. Open Jenkins: http://localhost:8080
2. Click on "cicd-pipeline" job
3. Click "Build Now"
4. Watch console output
```

### Test 2: Automatic Trigger
```bash
# Make a change
echo "# Test webhook" >> README.md

# Commit and push
git add README.md
git commit -m "Test webhook trigger"
git push origin main

# Check Jenkins - build should start automatically
```

### Test 3: Verify Deployment
```bash
# Check if application is accessible
curl http://YOUR_EC2_IP

# Or open in browser
start http://YOUR_EC2_IP
```

---

## 🔍 Diagnostic Commands

### Check Jenkins Status
```powershell
# Is Jenkins running?
docker ps | Select-String jenkins

# View Jenkins logs
docker logs jenkins-lts --tail 50

# Can Jenkins access Docker?
docker exec jenkins-lts docker ps
```

### Check GitHub Connection
```powershell
# Test repository access
git ls-remote https://github.com/adityasingh1409/CICD-project.git

# Check webhook status
# Go to: https://github.com/adityasingh1409/CICD-project/settings/hooks
```

### Check Docker
```powershell
# Docker running?
docker info

# List images
docker images

# Login to Docker Hub
docker login
```

### Check EC2
```powershell
# Test SSH connection
ssh -i your-key.pem ubuntu@YOUR_EC2_IP "echo 'Connected!'"

# Check Docker on EC2
ssh -i your-key.pem ubuntu@YOUR_EC2_IP "docker ps"

# Check application container
ssh -i your-key.pem ubuntu@YOUR_EC2_IP "docker logs cicd-dashboard"
```

---

## ❌ Common Errors & Quick Fixes

### Error: "Permission denied" (Docker)
```bash
docker exec -u root jenkins-lts usermod -aG docker jenkins
docker restart jenkins-lts
```

### Error: "Host key verification failed" (SSH)
Already fixed in Jenkinsfile:
```groovy
ssh -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST}
```

### Error: "Authentication failed" (Docker Hub)
1. Check Docker Hub credentials in Jenkins
2. Verify username and password
3. Or create new access token

### Error: Webhook not triggering
1. Check webhook URL is correct
2. Ensure Jenkins is accessible from internet
3. Use ngrok if Jenkins is on localhost:
   ```bash
   ngrok http 8080
   ```

### Error: "Could not resolve host: github.com"
1. Check internet connection
2. Test: `docker exec jenkins-lts ping github.com`

---

## ✅ Success Checklist

Before running pipeline, ensure:

- [ ] Jenkins is running and accessible
- [ ] All 3 credentials added in Jenkins
- [ ] Jenkinsfile has correct DOCKER_IMAGE and EC2_HOST
- [ ] GitHub webhook is configured and shows green ✅
- [ ] Docker is running on Jenkins server
- [ ] Docker is installed on EC2
- [ ] EC2 security group allows ports 22, 80, 443
- [ ] You can SSH to EC2 manually

---

## 📊 Pipeline Stages Overview

```
1. Checkout          → Clone from GitHub
2. Environment Setup → Check tools
3. Install Deps      → npm install
4. Code Quality      → Linting
5. Run Tests         → npm test
6. Build Image       → docker build
7. Security Scan     → Vulnerability check
8. Push to Registry  → docker push
9. Deploy to EC2     → SSH and deploy
10. Health Check     → Verify app
11. Cleanup          → Remove old images
```

---

## 🆘 Need Help?

### Documentation Files
- `PIPELINE_SETUP_GUIDE.md` - Detailed setup instructions
- `TROUBLESHOOTING_CHECKLIST.md` - Step-by-step troubleshooting
- `PIPELINE_FLOW.md` - Visual pipeline flow diagram
- `README.md` - Project overview

### Useful Links
- [Jenkins Documentation](https://www.jenkins.io/doc/)
- [Docker Documentation](https://docs.docker.com/)
- [GitHub Webhooks](https://docs.github.com/en/webhooks)
- [AWS EC2 Guide](https://docs.aws.amazon.com/ec2/)

---

## 🎯 Quick Start (3 Steps)

### Step 1: Run Setup Script
```powershell
.\setup-pipeline.ps1
```

### Step 2: Add Credentials in Jenkins
```
http://localhost:8080/credentials/
Add: github-credentials, docker-hub-credentials, aws-ec2-ssh-key
```

### Step 3: Configure GitHub Webhook
```
https://github.com/adityasingh1409/CICD-project/settings/hooks
Add webhook: http://YOUR_JENKINS_URL:8080/github-webhook/
```

**That's it! Push code to test.**

---

## 📞 Support

If you're stuck:
1. Check `TROUBLESHOOTING_CHECKLIST.md`
2. Review Jenkins console output
3. Check GitHub webhook delivery status
4. Verify all credentials are correct
5. Ensure no placeholder values remain

---

**Last Updated:** December 2025  
**Version:** 1.0.0  
**Maintained by:** Aditya
