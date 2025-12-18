# create local config file
$xml = @'
<flow-definition plugin="workflow-job@2.40">
  <actions/>
  <description>CI pipeline</description>
  <keepDependencies>false</keepDependencies>
  <properties/>
  <definition class="org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition" plugin="workflow-cps@2.93">
    <scm class="hudson.plugins.git.GitSCM" plugin="git@4.10.0">
      <configVersion>2</configVersion>
      <userRemoteConfigs>
        <hudson.plugins.git.UserRemoteConfig>
          <url>https://github.com/adityasingh1409/CICD-project.git</url>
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
'@
Set-Content -Path .\cicd-config.xml -Value $xml -Encoding UTF8

# create job dir in container, copy file, set ownership, restart Jenkins, list jobs
docker exec jenkins-lts mkdir -p /var/jenkins_home/jobs/cicd-pipeline
docker cp .\cicd-config.xml jenkins-lts:/var/jenkins_home/jobs/cicd-pipeline/config.xml
docker exec jenkins-lts chown -R jenkins:jenkins /var/jenkins_home/jobs/cicd-pipeline
docker restart jenkins-lts
docker exec jenkins-lts ls -la /var/jenkins_home/jobs# CI/CD Pipeline Project - Complete Requirements Document

## 📋 Table of Contents
1. [System Requirements](#system-requirements)
2. [Software Dependencies](#software-dependencies)
3. [Infrastructure Requirements](#infrastructure-requirements)
4. [Network Requirements](#network-requirements)
5. [Security Requirements](#security-requirements)
6. [Installation Steps](#installation-steps)

---

## 1. System Requirements

### 1.1 Development Machine

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| **Operating System** | Windows 10, macOS 10.15, Ubuntu 18.04 | Windows 11, macOS 12+, Ubuntu 22.04 |
| **Processor** | Intel i3 / AMD Ryzen 3 | Intel i5 / AMD Ryzen 5 or better |
| **RAM** | 4 GB | 8 GB or more |
| **Storage** | 20 GB free space | 50 GB SSD |
| **Internet** | 10 Mbps | 50 Mbps or faster |

### 1.2 Jenkins Server

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| **Operating System** | Ubuntu 20.04 LTS | Ubuntu 22.04 LTS |
| **Processor** | 2 cores | 4 cores |
| **RAM** | 2 GB | 4 GB or more |
| **Storage** | 10 GB | 50 GB SSD |

### 1.3 AWS EC2 Instance

| Component | Specification |
|-----------|---------------|
| **Instance Type** | t2.micro (free tier) or t2.small |
| **AMI** | Ubuntu Server 22.04 LTS |
| **Storage** | 8 GB (minimum) - 20 GB (recommended) |
| **vCPUs** | 1-2 |
| **Memory** | 1-2 GB |

---

## 2. Software Dependencies

### 2.1 Required Software

#### Git (Version Control)
- **Version**: 2.30 or higher
- **Purpose**: Source code management
- **Installation**:
  ```bash
  # Ubuntu/Debian
  sudo apt update
  sudo apt install git
  
  # macOS
  brew install git
  
  # Windows
  # Download from https://git-scm.com/download/win
  ```

#### Node.js & npm
- **Version**: Node.js 14.x or higher, npm 6.x or higher
- **Purpose**: JavaScript runtime and package manager
- **Installation**:
  ```bash
  # Ubuntu/Debian
  curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
  sudo apt install -y nodejs
  
  # macOS
  brew install node
  
  # Windows
  # Download from https://nodejs.org/
  ```

#### Jenkins
- **Version**: 2.300 or higher
- **Purpose**: CI/CD automation server
- **Installation**:
  ```bash
  # Ubuntu/Debian
  wget -q -O - https://pkg.jenkins.io/debian/jenkins.io.key | sudo apt-key add -
  sudo sh -c 'echo deb http://pkg.jenkins.io/debian-stable binary/ > /etc/apt/sources.list.d/jenkins.list'
  sudo apt update
  sudo apt install jenkins
  sudo systemctl start jenkins
  sudo systemctl enable jenkins
  ```

#### Docker
- **Version**: 20.10 or higher
- **Purpose**: Container platform
- **Installation**:
  ```bash
  # Ubuntu/Debian
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  sudo usermod -aG docker $USER
  sudo usermod -aG docker jenkins
  
  # macOS
  # Download Docker Desktop from https://www.docker.com/products/docker-desktop
  
  # Windows
  # Download Docker Desktop from https://www.docker.com/products/docker-desktop
  ```

#### Docker Compose (Optional)
- **Version**: 1.29 or higher
- **Purpose**: Multi-container orchestration
- **Installation**:
  ```bash
  sudo curl -L "https://github.com/docker/compose/releases/download/1.29.2/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  sudo chmod +x /usr/local/bin/docker-compose
  ```

### 2.2 Jenkins Plugins Required

Install these plugins from Jenkins Dashboard → Manage Jenkins → Manage Plugins:

1. **Git Plugin** - Git integration
2. **Pipeline Plugin** - Pipeline support
3. **Docker Pipeline Plugin** - Docker integration
4. **SSH Agent Plugin** - SSH key management
5. **Credentials Binding Plugin** - Secure credential handling
6. **GitHub Plugin** - GitHub integration
7. **Email Extension Plugin** - Email notifications
8. **Blue Ocean** (Optional) - Modern UI for pipelines
9. **Workspace Cleanup Plugin** - Clean workspace after builds
10. **Timestamper Plugin** - Add timestamps to console output

### 2.3 Browser Requirements

| Browser | Minimum Version |
|---------|----------------|
| Google Chrome | 90+ |
| Mozilla Firefox | 88+ |
| Safari | 14+ |
| Microsoft Edge | 90+ |

---

## 3. Infrastructure Requirements

### 3.1 GitHub Account
- **Required**: Yes
- **Purpose**: Source code repository
- **Setup**:
  1. Create account at https://github.com
  2. Create new repository
  3. Generate Personal Access Token (Settings → Developer settings → Personal access tokens)
  4. Configure SSH keys (optional but recommended)

### 3.2 Docker Hub Account
- **Required**: Yes (or AWS ECR)
- **Purpose**: Container registry
- **Setup**:
  1. Create account at https://hub.docker.com
  2. Create repository
  3. Generate access token

### 3.3 AWS Account
- **Required**: Yes
- **Purpose**: Cloud deployment
- **Services Needed**:
  - EC2 (Elastic Compute Cloud)
  - ECR (Elastic Container Registry) - Optional
  - IAM (Identity and Access Management)
  - VPC (Virtual Private Cloud)
  - Security Groups
  
- **Setup**:
  1. Create AWS account
  2. Set up IAM user with appropriate permissions
  3. Generate access keys
  4. Launch EC2 instance
  5. Configure security groups

### 3.4 EC2 Instance Setup

**Security Group Configuration**:
| Type | Protocol | Port Range | Source | Description |
|------|----------|------------|--------|-------------|
| SSH | TCP | 22 | Your IP | SSH access |
| HTTP | TCP | 80 | 0.0.0.0/0 | Web traffic |
| HTTPS | TCP | 443 | 0.0.0.0/0 | Secure web traffic |
| Custom TCP | TCP | 3000 | 0.0.0.0/0 | Application port (optional) |

**EC2 Instance Configuration**:
```bash
# Connect to EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# Verify installation
docker --version
docker run hello-world
```

---

## 4. Network Requirements

### 4.1 Firewall Rules

**Jenkins Server**:
- Port 8080: Jenkins web interface
- Port 50000: Jenkins agent communication
- Outbound: GitHub (443), Docker Hub (443), AWS (443)

**EC2 Instance**:
- Port 22: SSH
- Port 80: HTTP
- Port 443: HTTPS
- Port 3000: Application (if not using port 80)

### 4.2 DNS Configuration (Optional)
- Domain name for production deployment
- SSL certificate for HTTPS

---

## 5. Security Requirements

### 5.1 SSH Keys
- Generate SSH key pair for EC2 access
- Add public key to GitHub (for repository access)
- Store private key securely in Jenkins credentials

```bash
# Generate SSH key
ssh-keygen -t rsa -b 4096 -C "your-email@example.com"

# Add to ssh-agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_rsa
```

### 5.2 Credentials Management

**Jenkins Credentials Required**:
1. **GitHub Credentials**
   - Type: Username with password or SSH key
   - ID: `github-credentials`

2. **Docker Hub Credentials**
   - Type: Username with password
   - ID: `docker-hub-credentials`

3. **AWS EC2 SSH Key**
   - Type: SSH Username with private key
   - ID: `aws-ec2-ssh-key`

4. **AWS Credentials** (if using AWS services)
   - Type: AWS Credentials
   - ID: `aws-credentials`

### 5.3 Environment Variables

Create `.env` file (never commit to Git):
```bash
cp .env.example .env
# Edit .env with your actual values
```

---

## 6. Installation Steps

### 6.1 Local Development Setup

```bash
# 1. Clone repository
git clone https://github.com/your-username/cicd-dashboard.git
cd cicd-dashboard

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env
# Edit .env with your configuration

# 4. Start development server
npm run dev

# 5. Open browser
# Navigate to http://localhost:3000
```

### 6.2 Jenkins Setup

```bash
# 1. Access Jenkins
# Navigate to http://your-jenkins-server:8080

# 2. Get initial admin password
sudo cat /var/lib/jenkins/secrets/initialAdminPassword

# 3. Install suggested plugins

# 4. Create admin user

# 5. Configure Jenkins
# - Install required plugins
# - Add credentials
# - Configure GitHub webhook

# 6. Create new Pipeline job
# - New Item → Pipeline
# - Configure GitHub repository
# - Set pipeline script from SCM
# - Enable GitHub hook trigger
```

### 6.3 GitHub Webhook Configuration

```bash
# 1. Go to GitHub repository settings
# 2. Navigate to Webhooks → Add webhook
# 3. Configure:
#    - Payload URL: http://your-jenkins-server:8080/github-webhook/
#    - Content type: application/json
#    - Events: Just the push event
#    - Active: ✓
```

### 6.4 Docker Setup

```bash
# 1. Build Docker image
docker build -t cicd-dashboard .

# 2. Test locally
docker run -p 3000:3000 cicd-dashboard

# 3. Push to Docker Hub
docker login
docker tag cicd-dashboard your-username/cicd-dashboard:latest
docker push your-username/cicd-dashboard:latest
```

### 6.5 AWS EC2 Deployment

```bash
# 1. Connect to EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# 2. Pull Docker image
docker pull your-username/cicd-dashboard:latest

# 3. Run container
docker run -d \
  --name cicd-dashboard \
  -p 80:3000 \
  --restart unless-stopped \
  your-username/cicd-dashboard:latest

# 4. Verify deployment
curl http://your-ec2-ip
```

---

## 7. Verification Checklist

### Pre-deployment Checklist
- [ ] Git installed and configured
- [ ] Node.js and npm installed
- [ ] Jenkins installed and running
- [ ] Docker installed and running
- [ ] GitHub repository created
- [ ] Docker Hub account created
- [ ] AWS account created
- [ ] EC2 instance launched
- [ ] Security groups configured
- [ ] SSH keys generated
- [ ] All credentials added to Jenkins
- [ ] Webhook configured

### Post-deployment Checklist
- [ ] Application accessible via browser
- [ ] Jenkins pipeline running successfully
- [ ] Docker image pushed to registry
- [ ] Application deployed to EC2
- [ ] Health check endpoint responding
- [ ] Logs available and readable
- [ ] Monitoring configured
- [ ] Notifications working

---

## 8. Troubleshooting

### Common Issues

**Issue**: Jenkins cannot connect to GitHub
- **Solution**: Check GitHub credentials, verify webhook URL, ensure Jenkins is accessible from internet

**Issue**: Docker build fails
- **Solution**: Check Dockerfile syntax, verify base image availability, check disk space

**Issue**: Cannot SSH to EC2
- **Solution**: Verify security group rules, check SSH key permissions (chmod 400), ensure correct IP address

**Issue**: Application not accessible
- **Solution**: Check security group port 80/443, verify container is running, check application logs

---

## 9. Cost Estimation

### AWS Free Tier (First 12 months)
- EC2 t2.micro: 750 hours/month (FREE)
- Data transfer: 15 GB/month (FREE)

### Paid Services
- EC2 t2.small: ~$17/month
- Elastic IP: $3.60/month (if not attached to running instance)
- Data transfer: $0.09/GB (after free tier)

### Third-party Services
- GitHub: Free for public repositories
- Docker Hub: Free for public images
- Jenkins: Free (self-hosted)

---

## 10. Support Resources

- **Jenkins Documentation**: https://www.jenkins.io/doc/
- **Docker Documentation**: https://docs.docker.com/
- **AWS Documentation**: https://docs.aws.amazon.com/
- **GitHub Documentation**: https://docs.github.com/
- **Node.js Documentation**: https://nodejs.org/docs/

---

**Document Version**: 1.0.0  
**Last Updated**: 2024  
**Maintained by**: Aditya
