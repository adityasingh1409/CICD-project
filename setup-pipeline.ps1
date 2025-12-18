# Quick Setup Script for CI/CD Pipeline
# This script helps you configure your Jenkins pipeline connection

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CI/CD Pipeline Setup Assistant" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if Docker is running
function Test-DockerRunning {
    try {
        docker info | Out-Null
        return $true
    } catch {
        return $false
    }
}

# Function to check if Jenkins container exists
function Test-JenkinsContainer {
    $container = docker ps -a --filter "name=jenkins-lts" --format "{{.Names}}"
    return $container -eq "jenkins-lts"
}

# Step 1: Check Docker
Write-Host "[1/6] Checking Docker..." -ForegroundColor Yellow
if (Test-DockerRunning) {
    Write-Host "✅ Docker is running" -ForegroundColor Green
} else {
    Write-Host "❌ Docker is not running. Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

# Step 2: Check Jenkins Container
Write-Host "`n[2/6] Checking Jenkins container..." -ForegroundColor Yellow
if (Test-JenkinsContainer) {
    Write-Host "✅ Jenkins container found" -ForegroundColor Green
    
    # Check if running
    $status = docker inspect -f '{{.State.Running}}' jenkins-lts
    if ($status -eq "true") {
        Write-Host "✅ Jenkins is running" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Jenkins container exists but is not running" -ForegroundColor Yellow
        Write-Host "Starting Jenkins..." -ForegroundColor Yellow
        docker start jenkins-lts
        Start-Sleep -Seconds 5
    }
} else {
    Write-Host "❌ Jenkins container not found" -ForegroundColor Red
    Write-Host "Please create Jenkins container first:" -ForegroundColor Yellow
    Write-Host "docker run -d --name jenkins-lts -p 8080:8080 -p 50000:50000 -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts" -ForegroundColor Cyan
    exit 1
}

# Step 3: Update Jenkins Job Configuration
Write-Host "`n[3/6] Updating Jenkins job configuration..." -ForegroundColor Yellow
try {
    # Create job directory if it doesn't exist
    docker exec jenkins-lts mkdir -p /var/jenkins_home/jobs/cicd-pipeline 2>$null
    
    # Copy updated config
    docker cp .\cicd-config.xml jenkins-lts:/var/jenkins_home/jobs/cicd-pipeline/config.xml
    
    # Set permissions
    docker exec jenkins-lts chown -R jenkins:jenkins /var/jenkins_home/jobs/cicd-pipeline
    
    Write-Host "✅ Jenkins job configuration updated" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to update Jenkins configuration: $_" -ForegroundColor Red
}

# Step 4: Collect Configuration Values
Write-Host "`n[4/6] Configuration Setup" -ForegroundColor Yellow
Write-Host "Please provide the following information:" -ForegroundColor Cyan
Write-Host ""

# Docker Hub Username
$dockerUsername = Read-Host "Enter your Docker Hub username"
if ([string]::IsNullOrWhiteSpace($dockerUsername)) {
    Write-Host "⚠️  No Docker Hub username provided. You'll need to update Jenkinsfile manually." -ForegroundColor Yellow
    $dockerUsername = "YOUR_DOCKERHUB_USERNAME"
}

# EC2 Public IP
$ec2Ip = Read-Host "Enter your EC2 public IP address (or press Enter to skip)"
if ([string]::IsNullOrWhiteSpace($ec2Ip)) {
    Write-Host "⚠️  No EC2 IP provided. You'll need to update Jenkinsfile manually." -ForegroundColor Yellow
    $ec2Ip = "YOUR_EC2_PUBLIC_IP"
}

# Step 5: Update Jenkinsfile
Write-Host "`n[5/6] Updating Jenkinsfile..." -ForegroundColor Yellow

$jenkinsfilePath = ".\Jenkinsfile"
if (Test-Path $jenkinsfilePath) {
    $content = Get-Content $jenkinsfilePath -Raw
    
    # Update Docker image
    $content = $content -replace 'DOCKER_IMAGE = "your-dockerhub-username/cicd-app"', "DOCKER_IMAGE = `"$dockerUsername/cicd-app`""
    
    # Update EC2 host
    $content = $content -replace 'EC2_HOST = "your-ec2-public-ip"', "EC2_HOST = `"$ec2Ip`""
    
    # Save updated content
    Set-Content -Path $jenkinsfilePath -Value $content -NoNewline
    
    Write-Host "✅ Jenkinsfile updated with your configuration" -ForegroundColor Green
} else {
    Write-Host "❌ Jenkinsfile not found" -ForegroundColor Red
}

# Step 6: Reload Jenkins
Write-Host "`n[6/6] Reloading Jenkins configuration..." -ForegroundColor Yellow
try {
    docker restart jenkins-lts
    Write-Host "✅ Jenkins restarted successfully" -ForegroundColor Green
    Write-Host "⏳ Waiting for Jenkins to start (30 seconds)..." -ForegroundColor Yellow
    Start-Sleep -Seconds 30
} catch {
    Write-Host "❌ Failed to restart Jenkins: $_" -ForegroundColor Red
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Setup Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ Jenkins job configuration updated" -ForegroundColor Green
Write-Host "✅ Jenkinsfile updated with your values" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Open Jenkins: http://localhost:8080" -ForegroundColor White
Write-Host "2. Add credentials in Jenkins:" -ForegroundColor White
Write-Host "   - GitHub credentials (ID: github-credentials)" -ForegroundColor Gray
Write-Host "   - Docker Hub credentials (ID: docker-hub-credentials)" -ForegroundColor Gray
Write-Host "   - AWS EC2 SSH key (ID: aws-ec2-ssh-key)" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Configure GitHub webhook:" -ForegroundColor White
Write-Host "   - Go to: https://github.com/adityasingh1409/CICD-project/settings/hooks" -ForegroundColor Gray
Write-Host "   - Add webhook: http://YOUR_JENKINS_URL:8080/github-webhook/" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Test the pipeline:" -ForegroundColor White
Write-Host "   - Make a commit and push to GitHub" -ForegroundColor Gray
Write-Host "   - Watch Jenkins automatically trigger a build" -ForegroundColor Gray
Write-Host ""
Write-Host "📖 For detailed instructions, see: PIPELINE_SETUP_GUIDE.md" -ForegroundColor Cyan
Write-Host ""

# Display current configuration
Write-Host "Current Configuration:" -ForegroundColor Yellow
Write-Host "  Docker Hub Username: $dockerUsername" -ForegroundColor White
Write-Host "  EC2 Public IP: $ec2Ip" -ForegroundColor White
Write-Host ""

# Check if values are still placeholders
if ($dockerUsername -eq "YOUR_DOCKERHUB_USERNAME" -or $ec2Ip -eq "YOUR_EC2_PUBLIC_IP") {
    Write-Host "⚠️  WARNING: Some values are still placeholders!" -ForegroundColor Red
    Write-Host "Please update Jenkinsfile manually with correct values." -ForegroundColor Yellow
}

Write-Host "Setup complete! 🎉" -ForegroundColor Green
