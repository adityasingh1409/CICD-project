# CI/CD Pipeline Dashboard

A modern, interactive web-based dashboard for monitoring and managing CI/CD pipelines using Git, Jenkins, Docker, and AWS.

![Dashboard Preview](https://img.shields.io/badge/Status-Active-success)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## 🚀 Project Overview

This project demonstrates a complete **DevOps CI/CD pipeline dashboard** that provides real-time monitoring, visualization, and management of automated deployment processes. Built with vanilla HTML, CSS, and JavaScript, it showcases modern web development practices with stunning UI/UX design.

### Key Features

✅ **Real-time Pipeline Visualization** - Interactive pipeline stages with live status updates  
✅ **Deployment History** - Track all deployments with detailed metadata  
✅ **System Health Monitoring** - CPU, Memory, Disk, and Network metrics  
✅ **Build Analytics** - Visual charts showing build success/failure trends  
✅ **Responsive Design** - Works seamlessly on desktop, tablet, and mobile  
✅ **Dark Mode UI** - Modern glassmorphism design with smooth animations  
✅ **Interactive Notifications** - Real-time alerts and toast messages  
✅ **Modal Workflows** - Trigger new pipelines with custom configurations  

---

## 📋 System Requirements

### Software Requirements

| Component | Requirement | Purpose |
|-----------|-------------|---------|
| **Web Browser** | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ | Modern browser with ES6+ support |
| **Git** | Version 2.30+ | Source code management |
| **Node.js** | Version 14+ (optional) | For local development server |
| **Jenkins** | Version 2.300+ | CI/CD automation server |
| **Docker** | Version 20.10+ | Container platform |
| **AWS Account** | Active account | Cloud deployment (EC2) |

### Hardware Requirements

| Resource | Minimum | Recommended |
|----------|---------|-------------|
| **CPU** | 2 cores | 4+ cores |
| **RAM** | 4 GB | 8+ GB |
| **Storage** | 10 GB | 20+ GB SSD |
| **Network** | 10 Mbps | 50+ Mbps |

---

## 🛠️ Technology Stack

### Frontend
- **HTML5** - Semantic markup with SEO optimization
- **CSS3** - Modern styling with CSS Grid, Flexbox, animations
- **JavaScript (ES6+)** - Vanilla JS with modern features
- **Canvas API** - Custom chart rendering

### Backend/Infrastructure (for full implementation)
- **Git/GitHub** - Version control and source code repository
- **Jenkins** - Continuous Integration/Continuous Deployment
- **Docker** - Containerization platform
- **Docker Hub/AWS ECR** - Container registry
- **AWS EC2** - Cloud compute instances
- **Ubuntu 22.04** - Server operating system

### DevOps Tools
- **npm** - Package manager for Node.js applications
- **Maven** - Build automation for Java (alternative)
- **Webhook** - GitHub to Jenkins integration

---

## 📦 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/cicd-dashboard.git
cd cicd-dashboard
```

### 2. Local Development Setup

#### Option A: Using Python (Recommended)
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

#### Option B: Using Node.js
```bash
# Install http-server globally
npm install -g http-server

# Run server
http-server -p 8000
```

#### Option C: Using VS Code
1. Install "Live Server" extension
2. Right-click on `index.html`
3. Select "Open with Live Server"

### 3. Access the Dashboard

Open your browser and navigate to:
```
http://localhost:8000
```

---

## 🔧 Configuration

### Environment Variables (for production)

Create a `.env` file in the root directory:

```env
# Jenkins Configuration
JENKINS_URL=http://your-jenkins-server:8080
JENKINS_USER=admin
JENKINS_TOKEN=your-api-token

# GitHub Configuration
GITHUB_REPO=https://github.com/username/repo
GITHUB_TOKEN=your-github-token

# Docker Configuration
DOCKER_REGISTRY=docker.io
DOCKER_USERNAME=your-username
DOCKER_PASSWORD=your-password

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
EC2_INSTANCE_ID=i-1234567890abcdef0
```

### Jenkins Pipeline Configuration

Create a `Jenkinsfile` in your repository:

```groovy
pipeline {
    agent any
    
    environment {
        DOCKER_IMAGE = "your-username/app-name"
        DOCKER_TAG = "${BUILD_NUMBER}"
    }
    
    stages {
        stage('Clone Repository') {
            steps {
                git branch: 'main', url: 'https://github.com/username/repo.git'
            }
        }
        
        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }
        
        stage('Run Tests') {
            steps {
                sh 'npm test'
            }
        }
        
        stage('Build Docker Image') {
            steps {
                sh "docker build -t ${DOCKER_IMAGE}:${DOCKER_TAG} ."
                sh "docker tag ${DOCKER_IMAGE}:${DOCKER_TAG} ${DOCKER_IMAGE}:latest"
            }
        }
        
        stage('Push to Registry') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'docker-hub', usernameVariable: 'USER', passwordVariable: 'PASS')]) {
                    sh "echo $PASS | docker login -u $USER --password-stdin"
                    sh "docker push ${DOCKER_IMAGE}:${DOCKER_TAG}"
                    sh "docker push ${DOCKER_IMAGE}:latest"
                }
            }
        }
        
        stage('Deploy to AWS') {
            steps {
                sshagent(['aws-ec2-key']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no ubuntu@your-ec2-ip << EOF
                        docker pull ${DOCKER_IMAGE}:latest
                        docker stop app-container || true
                        docker rm app-container || true
                        docker run -d -p 80:3000 --name app-container ${DOCKER_IMAGE}:latest
                        EOF
                    '''
                }
            }
        }
    }
    
    post {
        success {
            echo 'Pipeline completed successfully!'
        }
        failure {
            echo 'Pipeline failed!'
        }
    }
}
```

### Docker Configuration

Create a `Dockerfile`:

```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

Create a `.dockerignore`:

```
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
.DS_Store
```

---

## 🚀 Full CI/CD Pipeline Setup

### Step 1: GitHub Setup

1. Create a new repository
2. Push your code:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/repo.git
git push -u origin main
```

3. Configure webhook:
   - Go to Settings → Webhooks → Add webhook
   - Payload URL: `http://your-jenkins-server:8080/github-webhook/`
   - Content type: `application/json`
   - Events: `Just the push event`

### Step 2: Jenkins Setup

1. **Install Jenkins**:
```bash
# Ubuntu/Debian
wget -q -O - https://pkg.jenkins.io/debian/jenkins.io.key | sudo apt-key add -
sudo sh -c 'echo deb http://pkg.jenkins.io/debian-stable binary/ > /etc/apt/sources.list.d/jenkins.list'
sudo apt update
sudo apt install jenkins
sudo systemctl start jenkins
```

2. **Install Required Plugins**:
   - Git Plugin
   - Pipeline Plugin
   - Docker Pipeline Plugin
   - SSH Agent Plugin
   - Credentials Binding Plugin

3. **Create Pipeline Job**:
   - New Item → Pipeline
   - Configure GitHub repository
   - Select "GitHub hook trigger for GITScm polling"
   - Pipeline script from SCM → Git

### Step 3: Docker Setup

1. **Install Docker**:
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
sudo usermod -aG docker jenkins
```

2. **Login to Docker Hub**:
```bash
docker login
```

### Step 4: AWS EC2 Setup

1. **Launch EC2 Instance**:
   - AMI: Ubuntu 22.04 LTS
   - Instance Type: t2.micro (or larger)
   - Security Group: Allow ports 22 (SSH), 80 (HTTP), 443 (HTTPS)

2. **Install Docker on EC2**:
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu
```

3. **Configure SSH Access from Jenkins**:
   - Add EC2 private key to Jenkins credentials
   - Test SSH connection

---

## 📊 Dashboard Features

### 1. Statistics Overview
- **Successful Builds**: Total count with trend percentage
- **Failed Builds**: Failure count with analysis
- **Average Build Time**: Performance metrics
- **Active Deployments**: Current running deployments

### 2. Pipeline Visualization
- **Stage 1**: Source Code (GitHub)
- **Stage 2**: Build & Test (Jenkins)
- **Stage 3**: Containerize (Docker)
- **Stage 4**: Deploy (AWS EC2)

Each stage shows:
- Current status (Completed/Running/Pending)
- Execution time
- Real-time progress

### 3. Deployment History
- Recent deployments list
- Status badges (Success/Failed/Running)
- Environment information
- Branch details
- Execution duration

### 4. System Health Monitoring
- CPU Usage with live updates
- Memory consumption
- Disk space utilization
- Network activity

### 5. Build History Chart
- 7-day build trend visualization
- Success vs Failed comparison
- Interactive canvas-based chart

---

## 🎨 Customization

### Changing Color Scheme

Edit `styles.css` variables:

```css
:root {
    --primary: #667eea;
    --success: #43e97b;
    --warning: #fee140;
    --danger: #f5576c;
    --info: #4facfe;
}
```

### Adding New Pipeline Stages

Edit `index.html` and add new stage:

```html
<div class="pipeline-stage pending" data-stage="5">
    <div class="stage-icon">
        <!-- Your SVG icon -->
    </div>
    <div class="stage-content">
        <h4>Your Stage Name</h4>
        <p>Description</p>
        <span class="stage-time">Pending</span>
    </div>
</div>
```

### Modifying Deployment Data

Edit `script.js`:

```javascript
const sampleDeployments = [
    {
        id: 1,
        name: 'Your Deployment',
        status: 'success',
        environment: 'Production',
        branch: 'main',
        time: '1h ago',
        duration: '3m 20s'
    }
];
```

---

## 🔐 Security Best Practices

1. **Never commit sensitive data** (API keys, passwords) to Git
2. **Use environment variables** for configuration
3. **Enable HTTPS** for production deployments
4. **Implement authentication** for dashboard access
5. **Use SSH keys** instead of passwords
6. **Regularly update dependencies** and security patches
7. **Enable AWS security groups** with minimal required ports
8. **Use IAM roles** instead of access keys when possible

---

## 📱 Responsive Design

The dashboard is fully responsive and works on:

- **Desktop**: 1920px and above
- **Laptop**: 1024px - 1919px
- **Tablet**: 768px - 1023px
- **Mobile**: 320px - 767px

---

## 🐛 Troubleshooting

### Issue: Dashboard not loading
**Solution**: Check browser console for errors, ensure all files are in correct directory

### Issue: Charts not rendering
**Solution**: Verify Canvas API support, check JavaScript console

### Issue: Jenkins webhook not triggering
**Solution**: Check Jenkins URL accessibility, verify webhook configuration

### Issue: Docker build failing
**Solution**: Check Dockerfile syntax, verify base image availability

### Issue: AWS deployment failing
**Solution**: Verify SSH credentials, check EC2 security groups, ensure Docker is installed

---

## 📈 Performance Optimization

1. **Minify CSS/JS** for production
2. **Enable gzip compression** on server
3. **Use CDN** for static assets
4. **Implement caching** strategies
5. **Lazy load** images and components
6. **Optimize Docker images** (multi-stage builds)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Aditya**  
DevOps Engineer

---

## 🙏 Acknowledgments

- Jenkins Community
- Docker Documentation
- AWS Documentation
- GitHub Actions Team
- DevOps Community

---

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Email: your-email@example.com
- Documentation: [Wiki](https://github.com/username/repo/wiki)

---

## 🗺️ Roadmap

- [ ] Add user authentication
- [ ] Integrate with real Jenkins API
- [ ] Add more chart types
- [ ] Implement WebSocket for real-time updates
- [ ] Add email notifications
- [ ] Support for multiple environments
- [ ] Kubernetes deployment support
- [ ] Advanced analytics dashboard

---

**Made with ❤️ for DevOps Engineers**
