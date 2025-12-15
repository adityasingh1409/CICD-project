const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));

// Enable CORS
app.use(cors());

// Compression middleware
app.use(compression());

// Parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname)));

// API Routes
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development'
    });
});

app.get('/api/stats', (req, res) => {
    res.json({
        successfulBuilds: 247,
        failedBuilds: 13,
        avgBuildTime: '4.2m',
        activeDeployments: 8
    });
});

app.get('/api/deployments', (req, res) => {
    res.json([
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
        }
    ]);
});

app.get('/api/pipeline/status', (req, res) => {
    res.json({
        status: 'running',
        currentStage: 'containerize',
        stages: [
            { name: 'Source Code', status: 'completed', duration: '45s' },
            { name: 'Build & Test', status: 'completed', duration: '2m 15s' },
            { name: 'Containerize', status: 'running', duration: '1m 30s' },
            { name: 'Deploy', status: 'pending', duration: null }
        ]
    });
});

app.post('/api/pipeline/trigger', (req, res) => {
    const { repoUrl, branch, environment } = req.body;

    console.log('Pipeline triggered:', { repoUrl, branch, environment });

    res.json({
        success: true,
        message: 'Pipeline triggered successfully',
        pipelineId: `pipeline-${Date.now()}`,
        estimatedDuration: '5m'
    });
});

// Serve index.html for all other routes (SPA support)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
    ╔═══════════════════════════════════════════╗
    ║   🚀 CI/CD Dashboard Server Running      ║
    ╠═══════════════════════════════════════════╣
    ║   Port: ${PORT}                              ║
    ║   Environment: ${process.env.NODE_ENV || 'development'}              ║
    ║   URL: http://localhost:${PORT}              ║
    ╚═══════════════════════════════════════════╝
    `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
    });
});

module.exports = app;
