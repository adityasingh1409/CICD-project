# 🔧 CI/CD Pipeline Connection Setup Guide

## Problem: Pipeline Connection Not Establishing

This guide will help you fix the pipeline connection issues between GitHub → Jenkins → Docker → AWS EC2.

---

## 📋 Prerequisites Checklist

Before proceeding, ensure you have:

- [ ] Jenkins running (accessible at http://localhost:8080 or your server IP)
- [ ] Docker installed and running
- [ ] GitHub repository created: https://github.com/adityasingh1409/CICD-project
- [ ] Docker Hub account
- [ ] AWS EC2 instance launched
- [ ] All required Jenkins plugins installed

---

## 🔴 Issue 1: Missing GitHub Webhook Configuration

### Problem
Your Jenkins job is not configured to receive GitHub webhook triggers.

### Solution

#### Step 1: Update Jenkins Job Configuration

Replace your `cicd-config.xml` with the corrected version:

```xml
<flow-definition plugin="workflow-job@2.40">
  <actions/>
  <description>CI/CD Pipeline for automated deployment</description>
  <keepDependencies>false</keepDependencies>
  <properties>
    <org.jenkinsci.plugins.workflow.job.properties.PipelineTriggersJobProperty>
      <triggers>
        <com.cloudbees.jenkins.GitHubPushTrigger plugin="github@1.34.1">
          <spec></spec>
        </com.cloudbees.jenkins.GitHubPushTrigger>
      </triggers>
    </org.jenkinsci.plugins.workflow.job.properties.PipelineTriggersJobProperty>
    <hudson.model.ParametersDefinitionProperty>
      <parameterDefinitions>
        <hudson.model.StringParameterDefinition>
          <name>BRANCH</name>
          <defaultValue>main</defaultValue>
          <description>Branch to build</description>
        </hudson.model.StringParameterDefinition>
      </parameterDefinitions>
    </hudson.model.ParametersDefinitionProperty>
  </properties>
  <definition class="org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition" plugin="workflow-cps@2.93">
    <scm class="hudson.plugins.git.GitSCM" plugin="git@4.10.0">
      <configVersion>2</configVersion>
      <userRemoteConfigs>
        <hudson.plugins.git.UserRemoteConfig>
          <url>https://github.com/adityasingh1409/CICD-project.git</url>
          <credentialsId>github-credentials</credentialsId>
        </hudson.plugins.git.UserRemoteConfig>
      </userRemoteConfigs>
      <branches>
        <hudson.plugins.git.BranchSpec>
          <name>*/main</name>
        </hudson.plugins.git.BranchSpec>
      </branches>
      <doGenerateSubmoduleConfigurations>false</doGenerateSubmoduleConfigurations>
      <submoduleCfg class="list"/>
      <extensions/>
    </scm>
    <scriptPath>Jenkinsfile</scriptPath>
    <lightweight>true</lightweight>
  </definition>
  <triggers/>
  <disabled>false</disabled>
</flow-definition>
```

#### Step 2: Apply Configuration (PowerShell)

```powershell
# Save the corrected XML
$xml = Get-Content .\cicd-config.xml -Raw

# Update Jenkins job
docker exec jenkins-lts rm -f /var/jenkins_home/jobs/cicd-pipeline/config.xml
docker cp .\cicd-config.xml jenkins-lts:/var/jenkins_home/jobs/cicd-pipeline/config.xml
docker exec jenkins-lts chown jenkins:jenkins /var/jenkins_home/jobs/cicd-pipeline/config.xml

# Reload Jenkins configuration
docker exec jenkins-lts curl -X POST http://localhost:8080/reload
```

---

## 🔴 Issue 2: Missing Jenkins Credentials

### Problem
Jenkins doesn't have credentials to access GitHub, Docker Hub, and AWS EC2.

### Solution

#### Add GitHub Credentials

1. Open Jenkins: `http://localhost:8080`
2. Navigate to: **Manage Jenkins** → **Manage Credentials** → **System** → **Global credentials**
3. Click **Add Credentials**

**For GitHub (Personal Access Token):**
- Kind: `Username with password`
- Username: `adityasingh1409`
- Password: `<your-github-personal-access-token>`
- ID: `github-credentials`
- Description: `GitHub Personal Access Token`

**How to create GitHub token:**
1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token with scopes: `repo`, `admin:repo_hook`, `workflow`
3. Copy the token immediately (you won't see it again!)

#### Add Docker Hub Credentials

**In Jenkins:**
- Kind: `Username with password`
- Username: `<your-dockerhub-username>`
- Password: `<your-dockerhub-password-or-token>`
- ID: `docker-hub-credentials`
- Description: `Docker Hub Credentials`

#### Add AWS EC2 SSH Key

**In Jenkins:**
- Kind: `SSH Username with private key`
- ID: `aws-ec2-ssh-key`
- Username: `ubuntu`
- Private Key: **Enter directly** → Paste your EC2 private key (.pem file contents)
- Description: `AWS EC2 SSH Key`

---

## 🔴 Issue 3: Jenkinsfile Has Placeholder Values

### Problem
Your Jenkinsfile contains placeholder values that need to be replaced with actual values.

### Solution

Update the environment variables in your Jenkinsfile (lines 7-21):

```groovy
environment {
    // Docker Configuration - REPLACE THESE
    DOCKER_IMAGE = "YOUR_DOCKERHUB_USERNAME/cicd-app"  // e.g., "johndoe/cicd-app"
    DOCKER_TAG = "${BUILD_NUMBER}"
    DOCKER_REGISTRY = "docker.io"
    
    // Application Configuration
    APP_NAME = "cicd-dashboard"
    APP_PORT = "3000"
    
    // AWS Configuration - REPLACE THESE
    AWS_REGION = "us-east-1"
    EC2_HOST = "YOUR_EC2_PUBLIC_IP"  // e.g., "54.123.45.67"
    EC2_USER = "ubuntu"
}
```

**Required Changes:**
1. Replace `YOUR_DOCKERHUB_USERNAME` with your actual Docker Hub username
2. Replace `YOUR_EC2_PUBLIC_IP` with your EC2 instance's public IP address

---

## 🔴 Issue 4: GitHub Webhook Not Configured

### Problem
GitHub doesn't know to notify Jenkins when code is pushed.

### Solution

#### Step 1: Make Jenkins Accessible

**If Jenkins is on localhost:**
You need to expose Jenkins to the internet. Options:
1. **ngrok** (recommended for testing):
   ```bash
   ngrok http 8080
   ```
   This gives you a public URL like: `https://abc123.ngrok.io`

2. **Deploy Jenkins to cloud** (recommended for production)

#### Step 2: Configure GitHub Webhook

1. Go to your GitHub repository: https://github.com/adityasingh1409/CICD-project
2. Navigate to: **Settings** → **Webhooks** → **Add webhook**
3. Configure:
   - **Payload URL**: `http://YOUR_JENKINS_URL:8080/github-webhook/`
     - If using ngrok: `https://abc123.ngrok.io/github-webhook/`
     - If Jenkins is public: `http://your-jenkins-ip:8080/github-webhook/`
   - **Content type**: `application/json`
   - **Secret**: Leave empty (or add one for security)
   - **Which events**: Select `Just the push event`
   - **Active**: ✅ Checked
4. Click **Add webhook**

#### Step 3: Verify Webhook

1. After adding, GitHub will send a test ping
2. Check the webhook page - you should see a green checkmark ✅
3. If red ❌, click on the webhook to see the error details

---

## 🔴 Issue 5: Docker Permission Issues

### Problem
Jenkins user may not have permission to run Docker commands.

### Solution

```bash
# Add Jenkins user to Docker group
sudo usermod -aG docker jenkins

# Restart Jenkins
sudo systemctl restart jenkins

# Or if using Docker container:
docker exec -u root jenkins-lts usermod -aG docker jenkins
docker restart jenkins-lts
```

---

## 🔴 Issue 6: AWS EC2 Not Configured

### Problem
EC2 instance needs Docker installed and security groups configured.

### Solution

#### Step 1: Configure EC2 Security Group

Ensure these ports are open:

| Type | Protocol | Port | Source | Description |
|------|----------|------|--------|-------------|
| SSH | TCP | 22 | Your IP | SSH access |
| HTTP | TCP | 80 | 0.0.0.0/0 | Web traffic |
| HTTPS | TCP | 443 | 0.0.0.0/0 | Secure web |
| Custom | TCP | 3000 | 0.0.0.0/0 | App (optional) |

#### Step 2: Install Docker on EC2

```bash
# SSH into EC2
ssh -i your-key.pem ubuntu@YOUR_EC2_IP

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add ubuntu user to docker group
sudo usermod -aG docker ubuntu

# Start Docker
sudo systemctl enable docker
sudo systemctl start docker

# Verify
docker --version
docker run hello-world

# Exit and reconnect for group changes to take effect
exit
ssh -i your-key.pem ubuntu@YOUR_EC2_IP
```

---

## 🧪 Testing the Pipeline

### Step 1: Manual Test

1. Go to Jenkins → Your pipeline job
2. Click **Build Now**
3. Watch the console output
4. Check each stage completes successfully

### Step 2: Automatic Test (Webhook)

1. Make a small change to your code:
   ```bash
   echo "# Test webhook" >> README.md
   git add README.md
   git commit -m "Test webhook trigger"
   git push origin main
   ```

2. Check Jenkins - a new build should start automatically
3. If it doesn't start, check:
   - Jenkins logs: `docker logs jenkins-lts`
   - GitHub webhook delivery status
   - Jenkins job configuration

---

## 🔍 Troubleshooting Commands

### Check Jenkins Logs
```bash
docker logs -f jenkins-lts
```

### Check Docker Daemon
```bash
docker info
docker ps
```

### Test GitHub Connection
```bash
git ls-remote https://github.com/adityasingh1409/CICD-project.git
```

### Test EC2 Connection
```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_IP "docker --version"
```

### Check Jenkins Job Configuration
```bash
docker exec jenkins-lts cat /var/jenkins_home/jobs/cicd-pipeline/config.xml
```

---

## 📊 Verification Checklist

After completing all steps, verify:

- [ ] Jenkins is accessible via browser
- [ ] All required plugins are installed
- [ ] All credentials are added to Jenkins
- [ ] GitHub webhook shows green checkmark
- [ ] Jenkinsfile has correct values (no placeholders)
- [ ] Docker is running on Jenkins server
- [ ] Docker is running on EC2
- [ ] EC2 security groups allow required ports
- [ ] Manual build works in Jenkins
- [ ] Automatic build triggers on git push
- [ ] Docker image builds successfully
- [ ] Docker image pushes to Docker Hub
- [ ] Application deploys to EC2
- [ ] Application is accessible via EC2 public IP

---

## 🆘 Common Error Messages

### "Permission denied while trying to connect to Docker daemon"
**Solution:** Add Jenkins user to docker group (see Issue 5)

### "Host key verification failed" (SSH to EC2)
**Solution:** Add to Jenkinsfile SSH commands: `-o StrictHostKeyChecking=no`

### "Authentication failed" (Docker Hub)
**Solution:** Verify Docker Hub credentials in Jenkins, ensure password/token is correct

### "Could not resolve host: github.com"
**Solution:** Check network connectivity, DNS settings

### "Webhook delivery failed"
**Solution:** Ensure Jenkins is accessible from internet, check firewall rules

---

## 📞 Need More Help?

If you're still experiencing issues, provide:
1. Jenkins console output (from a failed build)
2. GitHub webhook delivery details
3. Specific error messages
4. Which step is failing

---

**Last Updated:** December 2025
**Maintained by:** Aditya
