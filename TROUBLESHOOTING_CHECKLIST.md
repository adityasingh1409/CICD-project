# 🔧 Pipeline Connection Troubleshooting Checklist

## Quick Diagnosis

Use this checklist to identify and fix pipeline connection issues.

---

## ✅ Phase 1: Prerequisites

### Docker
- [ ] Docker Desktop is installed
- [ ] Docker is running (`docker info` works)
- [ ] Docker has sufficient resources (4GB RAM minimum)
- [ ] You can run: `docker run hello-world`

### Jenkins
- [ ] Jenkins container is running: `docker ps | grep jenkins`
- [ ] Jenkins is accessible at: http://localhost:8080
- [ ] You can log into Jenkins web interface
- [ ] Jenkins has admin access

### GitHub
- [ ] Repository exists: https://github.com/adityasingh1409/CICD-project
- [ ] You have admin access to the repository
- [ ] Repository contains Jenkinsfile
- [ ] Repository is public OR you have credentials configured

### Docker Hub
- [ ] You have a Docker Hub account
- [ ] You know your Docker Hub username
- [ ] You have your Docker Hub password or access token

### AWS EC2
- [ ] EC2 instance is running
- [ ] You have the EC2 public IP address
- [ ] You have the .pem SSH key file
- [ ] Security group allows ports: 22, 80, 443
- [ ] Docker is installed on EC2

---

## ✅ Phase 2: Jenkins Configuration

### Required Plugins
Check: Manage Jenkins → Manage Plugins → Installed

- [ ] Git Plugin
- [ ] Pipeline Plugin
- [ ] Docker Pipeline Plugin
- [ ] SSH Agent Plugin
- [ ] Credentials Binding Plugin
- [ ] GitHub Plugin
- [ ] Email Extension Plugin (optional)
- [ ] Timestamper Plugin (optional)

### Credentials Setup
Check: Manage Jenkins → Manage Credentials → System → Global credentials

#### GitHub Credentials
- [ ] Credential exists with ID: `github-credentials`
- [ ] Type: Username with password
- [ ] Username: Your GitHub username
- [ ] Password: GitHub Personal Access Token
- [ ] Token has scopes: `repo`, `admin:repo_hook`, `workflow`

**How to create GitHub token:**
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token (classic)
3. Select scopes: `repo`, `admin:repo_hook`, `workflow`
4. Copy token immediately!

#### Docker Hub Credentials
- [ ] Credential exists with ID: `docker-hub-credentials`
- [ ] Type: Username with password
- [ ] Username: Your Docker Hub username
- [ ] Password: Docker Hub password or access token

**How to create Docker Hub token:**
1. Docker Hub → Account Settings → Security → New Access Token
2. Description: "Jenkins CI/CD"
3. Access permissions: Read, Write, Delete
4. Copy token immediately!

#### AWS EC2 SSH Key
- [ ] Credential exists with ID: `aws-ec2-ssh-key`
- [ ] Type: SSH Username with private key
- [ ] Username: `ubuntu`
- [ ] Private Key: Contents of your .pem file

**How to add .pem key:**
1. Open your .pem file in text editor
2. Copy entire contents (including BEGIN/END lines)
3. In Jenkins: Select "Enter directly"
4. Paste the key content

### Jenkins Job Configuration
- [ ] Job named `cicd-pipeline` exists
- [ ] Job type is "Pipeline"
- [ ] Pipeline definition is "Pipeline script from SCM"
- [ ] SCM is "Git"
- [ ] Repository URL: https://github.com/adityasingh1409/CICD-project.git
- [ ] Credentials: `github-credentials`
- [ ] Branch: `*/main`
- [ ] Script Path: `Jenkinsfile`
- [ ] Lightweight checkout is enabled

### Webhook Trigger
- [ ] "GitHub hook trigger for GITScm polling" is checked
- [ ] Job configuration saved

---

## ✅ Phase 3: GitHub Configuration

### Repository Settings
- [ ] Repository is accessible
- [ ] Jenkinsfile exists in repository root
- [ ] Dockerfile exists in repository root
- [ ] All required files are committed and pushed

### Webhook Configuration
Check: Repository → Settings → Webhooks

- [ ] Webhook exists
- [ ] Payload URL: `http://YOUR_JENKINS_URL:8080/github-webhook/`
- [ ] Content type: `application/json`
- [ ] SSL verification: Enabled (if using HTTPS)
- [ ] Events: "Just the push event" is selected
- [ ] Active: ✅ Checked
- [ ] Recent deliveries show green checkmarks ✅

**Common webhook issues:**

❌ **Red X on webhook**
- Jenkins is not accessible from internet
- URL is incorrect
- Firewall blocking requests

✅ **Solution:**
- If Jenkins is on localhost, use ngrok: `ngrok http 8080`
- Update webhook URL to ngrok URL
- Or deploy Jenkins to a public server

### Test Webhook
- [ ] Click on webhook → "Recent Deliveries"
- [ ] See successful delivery (200 response)
- [ ] If failed, check "Response" tab for error details

---

## ✅ Phase 4: Jenkinsfile Configuration

### Environment Variables
Check lines 7-21 in Jenkinsfile:

- [ ] `DOCKER_IMAGE` is NOT "your-dockerhub-username/cicd-app"
- [ ] `DOCKER_IMAGE` is: "YOUR_ACTUAL_USERNAME/cicd-app"
- [ ] `EC2_HOST` is NOT "your-ec2-public-ip"
- [ ] `EC2_HOST` is your actual EC2 public IP (e.g., "54.123.45.67")
- [ ] `EC2_USER` is "ubuntu" (or your EC2 username)

**Quick fix:**
```bash
# Edit Jenkinsfile and replace:
DOCKER_IMAGE = "your-dockerhub-username/cicd-app"
# With:
DOCKER_IMAGE = "YOUR_ACTUAL_USERNAME/cicd-app"

# Replace:
EC2_HOST = "your-ec2-public-ip"
# With:
EC2_HOST = "54.123.45.67"  # Your actual IP
```

### Credentials IDs
Check that Jenkinsfile references match Jenkins credentials:

- [ ] Line 123: `credentialsId: 'docker-hub-credentials'` exists in Jenkins
- [ ] Line 152: `sshagent(['aws-ec2-ssh-key'])` exists in Jenkins

---

## ✅ Phase 5: Docker Configuration

### Jenkins Docker Access
- [ ] Jenkins user has Docker permissions
- [ ] Test: `docker exec jenkins-lts docker ps` works

**If permission denied:**
```bash
# Add Jenkins to docker group
docker exec -u root jenkins-lts usermod -aG docker jenkins
docker restart jenkins-lts
```

### Docker Hub Access
- [ ] You can login: `docker login`
- [ ] Username and password are correct
- [ ] Token (if used) has write permissions

### Dockerfile
- [ ] Dockerfile exists in repository root
- [ ] Dockerfile syntax is valid
- [ ] Base image is accessible (node:16-alpine)

---

## ✅ Phase 6: AWS EC2 Configuration

### EC2 Instance
- [ ] Instance is running (not stopped)
- [ ] Public IP is assigned
- [ ] You can SSH: `ssh -i key.pem ubuntu@IP`

### Security Group
Required inbound rules:

| Type | Port | Source | Purpose |
|------|------|--------|---------|
| SSH | 22 | Your IP | SSH access |
| HTTP | 80 | 0.0.0.0/0 | Web traffic |
| HTTPS | 443 | 0.0.0.0/0 | Secure web |
| Custom | 3000 | 0.0.0.0/0 | App (optional) |

- [ ] All required ports are open
- [ ] Source is correct (0.0.0.0/0 for public access)

### Docker on EC2
SSH into EC2 and verify:

- [ ] Docker is installed: `docker --version`
- [ ] Docker is running: `docker ps`
- [ ] Ubuntu user can run docker: `docker run hello-world`
- [ ] No "permission denied" errors

**If permission denied:**
```bash
sudo usermod -aG docker ubuntu
exit
# Reconnect SSH
```

### SSH Key Permissions
- [ ] .pem file has correct permissions: `chmod 400 key.pem`
- [ ] Key is added to Jenkins credentials
- [ ] Can SSH without password prompt

---

## ✅ Phase 7: Testing

### Manual Build Test
1. [ ] Go to Jenkins → cicd-pipeline
2. [ ] Click "Build Now"
3. [ ] Build starts
4. [ ] All stages complete successfully

**If build fails, check:**
- Console output for error messages
- Which stage failed
- Error details

### Automatic Trigger Test
1. [ ] Make a small change to code
2. [ ] Commit and push to GitHub
3. [ ] Jenkins automatically starts a build
4. [ ] Build completes successfully

**Test commands:**
```bash
echo "# Test" >> README.md
git add README.md
git commit -m "Test webhook"
git push origin main
```

### End-to-End Test
- [ ] Code pushed to GitHub
- [ ] Jenkins build triggered automatically
- [ ] Docker image built
- [ ] Docker image pushed to Docker Hub
- [ ] Application deployed to EC2
- [ ] Application accessible at: http://EC2_IP

---

## 🔍 Diagnostic Commands

### Check Jenkins Status
```powershell
# Check if container is running
docker ps | Select-String jenkins

# Check Jenkins logs
docker logs jenkins-lts --tail 50

# Check Jenkins configuration
docker exec jenkins-lts cat /var/jenkins_home/jobs/cicd-pipeline/config.xml
```

### Check GitHub Connection
```powershell
# Test repository access
git ls-remote https://github.com/adityasingh1409/CICD-project.git

# Check webhook deliveries
# Go to: https://github.com/adityasingh1409/CICD-project/settings/hooks
```

### Check Docker
```powershell
# Check Docker is running
docker info

# Check Jenkins can access Docker
docker exec jenkins-lts docker ps

# Check Docker Hub login
docker login
```

### Check EC2
```powershell
# Test SSH connection
ssh -i your-key.pem ubuntu@YOUR_EC2_IP "echo 'Connection successful'"

# Check Docker on EC2
ssh -i your-key.pem ubuntu@YOUR_EC2_IP "docker --version"

# Check running containers on EC2
ssh -i your-key.pem ubuntu@YOUR_EC2_IP "docker ps"
```

---

## 🚨 Common Error Solutions

### Error: "Permission denied while trying to connect to Docker daemon"
**Cause:** Jenkins user doesn't have Docker permissions

**Solution:**
```bash
docker exec -u root jenkins-lts usermod -aG docker jenkins
docker restart jenkins-lts
```

### Error: "Host key verification failed"
**Cause:** SSH strict host checking

**Solution:** Already fixed in Jenkinsfile line 154:
```groovy
ssh -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST}
```

### Error: "Authentication failed" (Docker Hub)
**Cause:** Wrong credentials

**Solution:**
1. Verify Docker Hub username/password
2. Update Jenkins credentials
3. Or create new access token

### Error: "Could not resolve host: github.com"
**Cause:** Network/DNS issue

**Solution:**
1. Check internet connection
2. Check DNS settings
3. Try: `docker exec jenkins-lts ping github.com`

### Error: "Webhook delivery failed"
**Cause:** Jenkins not accessible from internet

**Solution:**
1. Use ngrok: `ngrok http 8080`
2. Update webhook URL to ngrok URL
3. Or deploy Jenkins to public server

### Error: "No such file or directory: Jenkinsfile"
**Cause:** Jenkinsfile not in repository

**Solution:**
1. Ensure Jenkinsfile is in repository root
2. Commit and push: `git add Jenkinsfile && git commit -m "Add Jenkinsfile" && git push`

---

## 📊 Success Indicators

You know everything is working when:

✅ Jenkins shows green checkmarks for all stages
✅ GitHub webhook shows green checkmark
✅ Docker image appears in Docker Hub
✅ Application is accessible at http://EC2_IP
✅ Pushing code automatically triggers builds
✅ No error messages in Jenkins console

---

## 🆘 Still Having Issues?

If you've checked everything and it's still not working:

1. **Collect Information:**
   - Jenkins console output (full log)
   - GitHub webhook delivery details
   - Specific error messages
   - Which stage is failing

2. **Check Logs:**
   ```bash
   # Jenkins logs
   docker logs jenkins-lts --tail 100
   
   # EC2 logs (if deployment fails)
   ssh -i key.pem ubuntu@EC2_IP "docker logs cicd-dashboard"
   ```

3. **Verify Each Connection:**
   - GitHub → Jenkins (webhook)
   - Jenkins → Docker (build)
   - Jenkins → Docker Hub (push)
   - Jenkins → EC2 (deploy)

---

**Last Updated:** December 2025
**Maintained by:** Aditya
