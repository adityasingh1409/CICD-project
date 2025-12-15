// ===================================
// Global State Management
// ===================================
const state = {
    currentPage: 'dashboard',
    pipelineRunning: false,
    deployments: [],
    buildHistory: [],
    notifications: []
};

// ===================================
// DOM Elements
// ===================================
const elements = {
    sidebar: document.getElementById('sidebar'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    navItems: document.querySelectorAll('.nav-item'),
    pageTitle: document.getElementById('pageTitle'),
    mainContent: document.getElementById('mainContent'),
    triggerPipelineBtn: document.getElementById('triggerPipelineBtn'),
    triggerModal: document.getElementById('triggerModal'),
    closeModal: document.getElementById('closeModal'),
    cancelBtn: document.getElementById('cancelBtn'),
    pipelineForm: document.getElementById('pipelineForm'),
    deploymentsList: document.getElementById('deploymentsList'),
    notificationBtn: document.getElementById('notificationBtn')
};

// ===================================
// Sample Data
// ===================================
const sampleDeployments = [
    {
        id: 1,
        name: 'Production Deploy #247',
        status: 'success',
        environment: 'Production',
        branch: 'main',
        time: '2 hours ago',
        duration: '4m 23s'
    },
    {
        id: 2,
        name: 'Staging Deploy #246',
        status: 'success',
        environment: 'Staging',
        branch: 'develop',
        time: '5 hours ago',
        duration: '3m 45s'
    },
    {
        id: 3,
        name: 'Production Deploy #245',
        status: 'failed',
        environment: 'Production',
        branch: 'main',
        time: '1 day ago',
        duration: '2m 10s'
    },
    {
        id: 4,
        name: 'Development Deploy #244',
        status: 'success',
        environment: 'Development',
        branch: 'feature/new-ui',
        time: '1 day ago',
        duration: '5m 12s'
    },
    {
        id: 5,
        name: 'Production Deploy #243',
        status: 'success',
        environment: 'Production',
        branch: 'main',
        time: '2 days ago',
        duration: '4m 05s'
    }
];

const buildHistoryData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    success: [32, 28, 35, 30, 38, 25, 42],
    failed: [3, 5, 2, 4, 3, 6, 2]
};

// ===================================
// Initialization
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    animateStatCards();
    renderDeployments();
    renderBuildChart();
    simulatePipelineProgress();
});

function initializeApp() {
    console.log('🚀 CI/CD Dashboard Initialized');
    state.deployments = sampleDeployments;
    state.buildHistory = buildHistoryData;
}

// ===================================
// Event Listeners
// ===================================
function setupEventListeners() {
    // Sidebar toggle for mobile
    elements.sidebarToggle?.addEventListener('click', toggleSidebar);
    
    // Navigation
    elements.navItems.forEach(item => {
        item.addEventListener('click', handleNavigation);
    });
    
    // Modal controls
    elements.triggerPipelineBtn?.addEventListener('click', openModal);
    elements.closeModal?.addEventListener('click', closeModal);
    elements.cancelBtn?.addEventListener('click', closeModal);
    
    // Click outside modal to close
    elements.triggerModal?.addEventListener('click', (e) => {
        if (e.target === elements.triggerModal) {
            closeModal();
        }
    });
    
    // Form submission
    elements.pipelineForm?.addEventListener('submit', handlePipelineSubmit);
    
    // Notification button
    elements.notificationBtn?.addEventListener('click', showNotifications);
    
    // Pipeline stage interactions
    document.querySelectorAll('.pipeline-stage').forEach(stage => {
        stage.addEventListener('click', () => {
            showStageDetails(stage.dataset.stage);
        });
    });
}

// ===================================
// Navigation Functions
// ===================================
function toggleSidebar() {
    elements.sidebar.classList.toggle('active');
}

function handleNavigation(e) {
    e.preventDefault();
    const page = e.currentTarget.dataset.page;
    
    // Update active state
    elements.navItems.forEach(item => item.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    // Update page title
    const titles = {
        dashboard: 'CI/CD Pipeline Dashboard',
        pipelines: 'Pipeline Management',
        deployments: 'Deployment History',
        monitoring: 'System Monitoring',
        settings: 'Settings & Configuration'
    };
    
    elements.pageTitle.textContent = titles[page] || 'Dashboard';
    
    // Update state
    state.currentPage = page;
    
    // Show notification
    showToast(`Navigated to ${titles[page]}`, 'info');
}

// ===================================
// Modal Functions
// ===================================
function openModal() {
    elements.triggerModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    elements.triggerModal.classList.remove('active');
    document.body.style.overflow = '';
    elements.pipelineForm.reset();
}

function handlePipelineSubmit(e) {
    e.preventDefault();
    
    const formData = {
        repoUrl: document.getElementById('repoUrl').value,
        branch: document.getElementById('branch').value,
        environment: document.getElementById('environment').value
    };
    
    console.log('🚀 Triggering pipeline:', formData);
    
    // Close modal
    closeModal();
    
    // Show success notification
    showToast('Pipeline triggered successfully!', 'success');
    
    // Simulate pipeline start
    startPipelineSimulation();
}

// ===================================
// Animation Functions
// ===================================
function animateStatCards() {
    const statValues = document.querySelectorAll('.stat-value[data-target]');
    
    statValues.forEach(stat => {
        const target = parseInt(stat.dataset.target);
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                stat.textContent = target;
                clearInterval(timer);
            } else {
                stat.textContent = Math.floor(current);
            }
        }, 16);
    });
}

// ===================================
// Deployment Functions
// ===================================
function renderDeployments() {
    if (!elements.deploymentsList) return;
    
    elements.deploymentsList.innerHTML = state.deployments.map(deployment => `
        <div class="deployment-item" data-id="${deployment.id}">
            <div class="deployment-header">
                <span class="deployment-name">${deployment.name}</span>
                <span class="deployment-badge ${deployment.status}">${deployment.status}</span>
            </div>
            <div class="deployment-meta">
                <span>📦 ${deployment.environment}</span>
                <span>🌿 ${deployment.branch}</span>
                <span>⏱️ ${deployment.duration}</span>
                <span>🕐 ${deployment.time}</span>
            </div>
        </div>
    `).join('');
    
    // Add click handlers
    document.querySelectorAll('.deployment-item').forEach(item => {
        item.addEventListener('click', () => {
            const id = item.dataset.id;
            showDeploymentDetails(id);
        });
    });
}

function showDeploymentDetails(id) {
    const deployment = state.deployments.find(d => d.id === parseInt(id));
    if (deployment) {
        showToast(`Viewing details for ${deployment.name}`, 'info');
        console.log('Deployment details:', deployment);
    }
}

// ===================================
// Chart Rendering
// ===================================
function renderBuildChart() {
    const canvas = document.getElementById('buildChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const data = state.buildHistory;
    
    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;
    
    const padding = 40;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;
    const barWidth = chartWidth / (data.labels.length * 2);
    const maxValue = Math.max(...data.success, ...data.failed) * 1.2;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
        ctx.stroke();
    }
    
    // Draw bars
    data.labels.forEach((label, index) => {
        const x = padding + (index * 2 * barWidth) + barWidth / 2;
        
        // Success bar
        const successHeight = (data.success[index] / maxValue) * chartHeight;
        const successGradient = ctx.createLinearGradient(0, canvas.height - padding - successHeight, 0, canvas.height - padding);
        successGradient.addColorStop(0, '#43e97b');
        successGradient.addColorStop(1, '#38f9d7');
        
        ctx.fillStyle = successGradient;
        ctx.fillRect(x, canvas.height - padding - successHeight, barWidth * 0.8, successHeight);
        
        // Failed bar
        const failedHeight = (data.failed[index] / maxValue) * chartHeight;
        const failedGradient = ctx.createLinearGradient(0, canvas.height - padding - failedHeight, 0, canvas.height - padding);
        failedGradient.addColorStop(0, '#f5576c');
        failedGradient.addColorStop(1, '#f093fb');
        
        ctx.fillStyle = failedGradient;
        ctx.fillRect(x + barWidth * 0.8 + 4, canvas.height - padding - failedHeight, barWidth * 0.8, failedHeight);
        
        // Draw labels
        ctx.fillStyle = '#a0a0b8';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + barWidth, canvas.height - padding + 20);
    });
    
    // Draw values on Y-axis
    ctx.fillStyle = '#a0a0b8';
    ctx.font = '12px Inter';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const value = Math.round((maxValue / 5) * (5 - i));
        const y = padding + (chartHeight / 5) * i;
        ctx.fillText(value, padding - 10, y + 4);
    }
}

// ===================================
// Pipeline Simulation
// ===================================
function simulatePipelineProgress() {
    const stages = document.querySelectorAll('.pipeline-stage');
    let currentStage = 0;
    
    setInterval(() => {
        if (state.pipelineRunning && currentStage < stages.length) {
            // Complete current stage
            if (currentStage > 0) {
                stages[currentStage - 1].classList.remove('running');
                stages[currentStage - 1].classList.add('completed');
            }
            
            // Start next stage
            stages[currentStage].classList.remove('pending');
            stages[currentStage].classList.add('running');
            
            currentStage++;
            
            if (currentStage >= stages.length) {
                state.pipelineRunning = false;
                showToast('Pipeline completed successfully!', 'success');
            }
        }
    }, 5000);
}

function startPipelineSimulation() {
    state.pipelineRunning = true;
    
    // Reset all stages
    const stages = document.querySelectorAll('.pipeline-stage');
    stages.forEach((stage, index) => {
        stage.classList.remove('completed', 'running', 'pending');
        if (index === 0) {
            stage.classList.add('running');
        } else {
            stage.classList.add('pending');
        }
    });
}

// ===================================
// Notification Functions
// ===================================
function showNotifications() {
    const notifications = [
        { type: 'success', message: 'Production deployment completed', time: '2m ago' },
        { type: 'warning', message: 'High CPU usage detected on EC2', time: '15m ago' },
        { type: 'info', message: 'New commit pushed to main branch', time: '1h ago' }
    ];
    
    let notificationHTML = '<div style="position: fixed; top: 100px; right: 20px; z-index: 1001; max-width: 400px;">';
    
    notifications.forEach(notif => {
        notificationHTML += `
            <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); 
                        border-radius: var(--radius-md); padding: 1rem; margin-bottom: 0.5rem;
                        box-shadow: var(--shadow-lg); animation: slideInRight 0.3s ease;">
                <div style="display: flex; gap: 0.75rem; align-items: start;">
                    <div style="width: 8px; height: 8px; border-radius: 50%; background: var(--${notif.type === 'success' ? 'success' : notif.type === 'warning' ? 'warning' : 'info'}); margin-top: 0.5rem;"></div>
                    <div style="flex: 1;">
                        <p style="font-weight: 600; margin-bottom: 0.25rem;">${notif.message}</p>
                        <p style="font-size: 0.75rem; color: var(--text-secondary);">${notif.time}</p>
                    </div>
                </div>
            </div>
        `;
    });
    
    notificationHTML += '</div>';
    
    const existingNotifications = document.querySelector('[style*="position: fixed"]');
    if (existingNotifications) {
        existingNotifications.remove();
    } else {
        document.body.insertAdjacentHTML('beforeend', notificationHTML);
        
        setTimeout(() => {
            const notifContainer = document.querySelector('[style*="position: fixed"]');
            if (notifContainer) notifContainer.remove();
        }, 5000);
    }
}

function showToast(message, type = 'info') {
    const colors = {
        success: '#43e97b',
        error: '#f5576c',
        warning: '#fee140',
        info: '#4facfe'
    };
    
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: var(--bg-secondary);
        border: 1px solid var(--border-color);
        border-left: 4px solid ${colors[type]};
        border-radius: var(--radius-md);
        padding: 1rem 1.5rem;
        box-shadow: var(--shadow-lg);
        z-index: 1001;
        animation: slideInUp 0.3s ease;
        max-width: 400px;
    `;
    
    toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div style="width: 8px; height: 8px; border-radius: 50%; background: ${colors[type]};"></div>
            <p style="font-weight: 600; color: var(--text-primary);">${message}</p>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutDown 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function showStageDetails(stageNumber) {
    const stages = {
        '1': { name: 'Source Code', details: 'Fetching latest code from GitHub repository' },
        '2': { name: 'Build & Test', details: 'Running npm install and executing test suite' },
        '3': { name: 'Containerize', details: 'Building Docker image with latest changes' },
        '4': { name: 'Deploy', details: 'Deploying container to AWS EC2 instance' }
    };
    
    const stage = stages[stageNumber];
    if (stage) {
        showToast(`${stage.name}: ${stage.details}`, 'info');
    }
}

// ===================================
// Utility Functions
// ===================================
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
}

function getStatusColor(status) {
    const colors = {
        success: '#43e97b',
        failed: '#f5576c',
        running: '#4facfe',
        pending: '#a0a0b8'
    };
    return colors[status] || colors.pending;
}

// ===================================
// Real-time Updates Simulation
// ===================================
setInterval(() => {
    // Update system metrics randomly
    const metrics = document.querySelectorAll('.progress-fill');
    metrics.forEach(metric => {
        const currentWidth = parseInt(metric.style.width);
        const change = Math.random() * 10 - 5; // Random change between -5 and +5
        const newWidth = Math.max(10, Math.min(90, currentWidth + change));
        metric.style.width = `${newWidth}%`;
        
        // Update the value text
        const valueSpan = metric.closest('.metric-item').querySelector('.metric-value');
        if (valueSpan) {
            valueSpan.textContent = `${Math.round(newWidth)}%`;
        }
    });
}, 3000);

// ===================================
// Keyboard Shortcuts
// ===================================
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to trigger pipeline
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        openModal();
    }
    
    // Escape to close modal
    if (e.key === 'Escape') {
        closeModal();
    }
});

// ===================================
// Window Resize Handler
// ===================================
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        renderBuildChart();
    }, 250);
});

// ===================================
// CSS Animations (injected dynamically)
// ===================================
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes slideOutDown {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(20px);
        }
    }
`;
document.head.appendChild(style);

console.log('✅ All systems operational');
