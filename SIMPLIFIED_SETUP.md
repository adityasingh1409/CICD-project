# 🎯 Simplified Setup Guide (Without AWS EC2)

## ✅ Good News!

I've **modified your pipeline** to deploy **locally** instead of to AWS EC2. This means:

- ✅ **No AWS costs** - Everything runs on your computer
- ✅ **No EC2 SSH key needed** - Skip credential #3
- ✅ **Faster testing** - No network delays
- ✅ **Same learning experience** - Full CI/CD pipeline

---

## 📝 What Changed?

### Before (Required AWS):
```
GitHub → Jenkins → Docker Build → Docker Hub → AWS EC2 ❌ (Costs money)
```

### After (Local Deployment):
```
GitHub → Jenkins → Docker Build → Docker Hub → Local Docker ✅ (FREE!)
```

Your app will run at: **http://localhost:8081** instead of on AWS.

---

## 🚀 **What You Need to Do Now (Only 2 Credentials!)**

### **Step 1: Add Only 2 Credentials in Jenkins** ⏱️ 5 minutes

Open Jenkins: **http://localhost:8080**

Go to: **Manage Jenkins** → **Manage Credentials** → **System** → **Global credentials** → **Add Credentials**

---

#### **Credential #1: GitHub** ✅
```
Kind: Username with password
ID: github-credentials
Username: adityasingh1409
Password: <Your GitHub Personal Access Token>
Description: GitHub Access
```

**How to get GitHub token:**
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes: `repo`, `admin:repo_hook`, `workflow`
4. Copy the token immediately!

---

#### **Credential #2: Docker Hub** ✅
```
Kind: Username with password
ID: docker-hub-credentials
Username: <Your Docker Hub username>
Password: <Your Docker Hub password or token>
Description: Docker Hub Access
```

---

#### ~~**Credential #3: AWS EC2 SSH Key**~~ ❌ **SKIP THIS - NOT NEEDED!**

---

### **Step 2: Update Jenkinsfile Values** ⏱️ 2 minutes

Open `Jenkinsfile` and update line 9:

```groovy
// BEFORE (Wrong)
DOCKER_IMAGE = "your-dockerhub-username/cicd-app"

// AFTER (Replace with YOUR Docker Hub username)
DOCKER_IMAGE = "YOUR_DOCKERHUB_USERNAME/cicd-app"
```

**Example:** If your Docker Hub username is `johndoe`, use:
```groovy
DOCKER_IMAGE = "johndoe/cicd-app"
```

You can also remove or ignore these lines (not needed for local deployment):
```groovy
EC2_HOST = "your-ec2-public-ip"  // Not needed anymore
EC2_USER = "ubuntu"               // Not needed anymore
```

---

### **Step 3: Configure GitHub Webhook** ⏱️ 5 minutes

#### **Option A: Use ngrok (Recommended)**

Since Jenkins is on your local machine, you need to expose it to the internet:

```bash
# Download ngrok from: https://ngrok.com/download
# Then run:
ngrok http 8080
```

This gives you a URL like: `https://abc123.ngrok.io`

#### **Add Webhook in GitHub:**

1. Go to: **https://github.com/adityasingh1409/CICD-project/settings/hooks**
2. Click **"Add webhook"**
3. Fill in:
   - **Payload URL**: `https://abc123.ngrok.io/github-webhook/` (use your ngrok URL)
   - **Content type**: `application/json`
   - **Events**: Just the push event
   - **Active**: ✅ Check this
4. Click **"Add webhook"**
5. Verify green checkmark ✅

---

### **Step 4: Test the Pipeline** ⏱️ 5 minutes

#### **Test #1: Manual Build**
1. Go to Jenkins: http://localhost:8080
2. Click on **"cicd-pipeline"**
3. Click **"Build Now"**
4. Watch the console output
5. All stages should complete ✅

#### **Test #2: Automatic Trigger**
```bash
# Make a change
echo "# Testing local deployment" >> README.md

# Commit and push
git add README.md
git commit -m "Test local deployment"
git push origin main
```

**Watch Jenkins** - build should start automatically! 🎉

#### **Test #3: Access Your App**
After deployment completes, open your browser:

```
http://localhost:8081
```

You should see your CI/CD dashboard! 🎉

---

## 📊 **Complete Checklist**

### Prerequisites
- [x] Docker Desktop running
- [x] Jenkins container running
- [x] GitHub repository exists
- [x] Docker Hub account created
- [ ] ~~AWS EC2 instance~~ ❌ **NOT NEEDED!**

### Configuration
- [ ] Updated `DOCKER_IMAGE` in Jenkinsfile (line 9)
- [ ] Added `github-credentials` in Jenkins
- [ ] Added `docker-hub-credentials` in Jenkins
- [ ] ~~Added `aws-ec2-ssh-key`~~ ❌ **SKIP THIS!**
- [ ] Configured GitHub webhook (using ngrok)
- [ ] Verified webhook shows green checkmark

### Testing
- [ ] Manual build works
- [ ] Automatic trigger works (git push)
- [ ] All pipeline stages complete
- [ ] Docker image pushed to Docker Hub
- [ ] Application deployed locally
- [ ] Application accessible at http://localhost:8081

---

## 🎯 **Pipeline Stages (Updated)**

```
1. ✅ Checkout              → Clone from GitHub
2. ✅ Environment Setup     → Check tools
3. ✅ Install Dependencies  → npm install
4. ✅ Code Quality Check    → Linting
5. ✅ Run Tests            → npm test
6. ✅ Build Docker Image   → docker build
7. ✅ Security Scan        → Vulnerability check
8. ✅ Push to Registry     → docker push to Docker Hub
9. ✅ Deploy Locally       → Run container on localhost:8081 (NEW!)
10. ✅ Health Check        → Verify app is running
11. ✅ Cleanup             → Remove old images
```

---

## 🔍 **Verify Deployment**

After a successful build, check:

```powershell
# Check if container is running
docker ps | Select-String cicd-dashboard

# Check container logs
docker logs cicd-dashboard

# Access the application
start http://localhost:8081
```

---

## ❌ **Common Issues & Fixes**

### Issue: "Permission denied" (Docker)
```bash
docker exec -u root jenkins-lts usermod -aG docker jenkins
docker restart jenkins-lts
```

### Issue: Port 8081 already in use
```powershell
# Find what's using port 8081
netstat -ano | findstr :8081

# Stop the container
docker stop cicd-dashboard

# Or change the port in Jenkinsfile (line 166):
-p 8082:${APP_PORT}  # Use 8082 instead
```

### Issue: Webhook not triggering
- Make sure ngrok is running
- Update webhook URL with current ngrok URL (it changes each time)
- Check webhook delivery status in GitHub

---

## 🎉 **Success Indicators**

You'll know it's working when:

✅ GitHub webhook shows green checkmark  
✅ Pushing code triggers Jenkins build automatically  
✅ All pipeline stages show green checkmarks  
✅ Docker image appears in Docker Hub  
✅ Container is running: `docker ps | grep cicd-dashboard`  
✅ App is accessible at: http://localhost:8081  

---

## 💡 **Benefits of Local Deployment**

1. **FREE** - No AWS costs
2. **Fast** - No network latency
3. **Easy to debug** - Logs are local
4. **Same skills** - Learn full CI/CD process
5. **Can upgrade later** - Add AWS when you're ready

---

## 🚀 **Future: Add AWS Later (Optional)**

When you're ready to deploy to AWS (and have budget):

1. Launch AWS EC2 instance (Free Tier available)
2. Add `aws-ec2-ssh-key` credential
3. Change `Deploy Locally` stage back to `Deploy to AWS EC2`
4. Update `EC2_HOST` with your EC2 IP

But for now, **local deployment is perfect for learning!** 🎓

---

## 📞 **Need Help?**

If something doesn't work:

1. Check Jenkins console output
2. Check Docker logs: `docker logs cicd-dashboard`
3. Verify credentials are correct
4. Make sure ngrok is running
5. Check GitHub webhook delivery status

---

## ⏱️ **Time Estimate**

- Add 2 credentials: **5 minutes**
- Update Jenkinsfile: **2 minutes**
- Configure webhook: **5 minutes**
- Test pipeline: **5 minutes**

**Total: ~17 minutes** 🚀

---

## 🎯 **Quick Start Commands**

```powershell
# 1. Start ngrok (in a separate terminal)
ngrok http 8080

# 2. Update Jenkinsfile
# Edit line 9: DOCKER_IMAGE = "YOUR_USERNAME/cicd-app"

# 3. Add credentials in Jenkins
# http://localhost:8080/credentials/

# 4. Add webhook in GitHub
# Use ngrok URL: https://YOUR_NGROK_URL/github-webhook/

# 5. Test
git add .
git commit -m "Test local deployment"
git push origin main

# 6. Access app
start http://localhost:8081
```

---

**You're all set! No AWS needed! 🎉**

---

**Last Updated:** December 16, 2025  
**Version:** 2.0.0 (Local Deployment)  
**Maintained by:** Aditya
