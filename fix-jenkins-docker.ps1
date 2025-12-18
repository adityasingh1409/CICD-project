`# Fix Jenkins Docker Permission Issues
# This script recreates Jenkins container with proper Docker access

Write-Host "🔧 Fixing Jenkins Docker Permissions..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop current Jenkins
Write-Host "1️⃣ Stopping current Jenkins container..." -ForegroundColor Yellow
docker stop jenkins-lts 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Jenkins stopped" -ForegroundColor Green
}
else {
    Write-Host "   ⚠️ Jenkins was not running" -ForegroundColor Yellow
}

# Step 2: Remove old container (data is safe in volumes)
Write-Host ""
Write-Host "2️⃣ Removing old container..." -ForegroundColor Yellow
docker rm jenkins-lts 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Old container removed" -ForegroundColor Green
}
else {
    Write-Host "   ⚠️ No container to remove" -ForegroundColor Yellow
}

# Step 3: Start Jenkins with Docker socket access
Write-Host ""
Write-Host "3️⃣ Starting Jenkins with Docker access..." -ForegroundColor Yellow
docker run -d `
    --name jenkins-lts `
    --privileged `
    -u root `
    -p 8080:8080 `
    -p 50000:50000 `
    -v jenkins_home:/var/jenkins_home `
    -v /var/run/docker.sock:/var/run/docker.sock `
    -e DOCKER_HOST=unix:///var/run/docker.sock `
    --restart unless-stopped `
    jenkins/jenkins:lts

if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Jenkins container started" -ForegroundColor Green
}
else {
    Write-Host "   ❌ Failed to start Jenkins" -ForegroundColor Red
    exit 1
}

# Step 4: Wait for Jenkins to initialize
Write-Host ""
Write-Host "4️⃣ Waiting for Jenkins to initialize (30 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Step 5: Install Docker CLI inside Jenkins
Write-Host ""
Write-Host "5️⃣ Installing Docker CLI inside Jenkins container..." -ForegroundColor Yellow
docker exec -u root jenkins-lts bash -c "apt-get update -qq && apt-get install -y -qq docker.io" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Docker CLI installed" -ForegroundColor Green
}
else {
    Write-Host "   ⚠️ Docker CLI installation may have issues" -ForegroundColor Yellow
}

# Step 6: Fix socket permissions
Write-Host ""
Write-Host "6️⃣ Fixing Docker socket permissions..." -ForegroundColor Yellow
docker exec -u root jenkins-lts chmod 666 /var/run/docker.sock 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Permissions fixed" -ForegroundColor Green
}
else {
    Write-Host "   ⚠️ Permission fix may have issues" -ForegroundColor Yellow
}

# Step 7: Verify Docker access
Write-Host ""
Write-Host "7️⃣ Verifying Docker access from Jenkins..." -ForegroundColor Yellow
$dockerTest = docker exec jenkins-lts docker ps 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Docker access verified!" -ForegroundColor Green
}
else {
    Write-Host "   ❌ Docker access still has issues" -ForegroundColor Red
    Write-Host "   Try running: docker exec -u root jenkins-lts chmod 777 /var/run/docker.sock" -ForegroundColor Yellow
}

# Final status
Write-Host ""
Write-Host "╔═══════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   ✅ Jenkins Setup Complete!              ║" -ForegroundColor Cyan
Write-Host "╠═══════════════════════════════════════════╣" -ForegroundColor Cyan
Write-Host "║   URL: http://localhost:8080              ║" -ForegroundColor Cyan
Write-Host "║   Wait 1-2 minutes for full startup       ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Open http://localhost:8080" -ForegroundColor White
Write-Host "   2. Go to your pipeline: http://localhost:8080/job/cicd-pipeline/" -ForegroundColor White
Write-Host "   3. Click 'Build Now' to test" -ForegroundColor White
Write-Host ""
