// ===== GLOBAL VARIABLES =====
let currentFile = null;
let analysisHistory = [];
const API_BASE_URL = 'http://localhost:5000';
let apiConnected = false;

// ===== MAKE ALL FUNCTIONS GLOBAL =====
// This ensures all functions are accessible from anywhere
window.currentFile = currentFile;
window.analysisHistory = analysisHistory;
window.API_BASE_URL = API_BASE_URL;
window.apiConnected = apiConnected;

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 PDF Malware Detector Initializing...');
    
    // Test API connection
    testAPI();
    
    // Setup drag and drop
    setupDragAndDrop();
    
    // Load history from localStorage
    loadHistory();
    
    // Setup file input listener
    document.getElementById('fileInput').addEventListener('change', handleFileSelect);
    
    // Show connection status
    document.getElementById('connectionStatus').style.display = 'block';
    
    console.log('✅ Initialization complete');
});

// ===== API CONNECTION FUNCTIONS =====
window.testAPI = async function() {
    console.log('🔌 Testing API connection to:', API_BASE_URL);
    
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        
        if (response.ok) {
            const data = await response.json();
            updateConnectionStatus(true, 'Connected to backend API');
            apiConnected = true;
            console.log('✅ API Connected:', data);
            return true;
        } else {
            throw new Error(`HTTP ${response.status}`);
        }
    } catch (error) {
        console.error('❌ API Connection failed:', error.message);
        updateConnectionStatus(false, 'Cannot connect to backend');
        apiConnected = false;
        return false;
    }
};

function updateConnectionStatus(connected, message) {
    // Update header status
    const statusIndicator = document.getElementById('apiStatus');
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('apiStatusText');
    
    if (connected) {
        statusIndicator.className = 'status-indicator connected';
        statusIndicator.innerHTML = '<i class="fas fa-circle"></i> API Connected';
        statusDot.className = 'status-dot connected';
        statusText.textContent = 'Connected';
    } else {
        statusIndicator.className = 'status-indicator';
        statusIndicator.innerHTML = '<i class="fas fa-circle"></i> API Disconnected';
        statusDot.className = 'status-dot';
        statusText.textContent = 'Disconnected';
    }
    
    // Update connection status in upload section
    const backendStatusDot = document.getElementById('backendStatusDot');
    const backendStatusText = document.getElementById('backendStatusText');
    
    if (backendStatusDot && backendStatusText) {
        if (connected) {
            backendStatusDot.className = 'status-dot connected';
            backendStatusText.textContent = message || 'Connected to backend';
        } else {
            backendStatusDot.className = 'status-dot';
            backendStatusText.textContent = message || 'Disconnected from backend';
        }
    }
}

// ===== FILE HANDLING FUNCTIONS =====
window.setupDragAndDrop = function() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    
    if (!uploadArea || !fileInput) return;
    
    // Click to browse
    uploadArea.addEventListener('click', () => fileInput.click());
    
    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, function(e) {
            e.preventDefault();
            e.stopPropagation();
        }, false);
    });
    
    // Highlight drop area
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.add('dragover');
        }, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.remove('dragover');
        }, false);
    });
    
    // Handle dropped file
    uploadArea.addEventListener('drop', function(e) {
        const dt = e.dataTransfer;
        const file = dt.files[0];
        handleFile(file);
    }, false);
    
    console.log('✅ Drag and drop initialized');
};

window.handleFileSelect = function(e) {
    const file = e.target.files[0];
    handleFile(file);
};

window.handleFile = function(file) {
    if (!file) return;
    
    // Validate file type
    if (!file.name.toLowerCase().endsWith('.pdf')) {
        showError('Please select a PDF file only.');
        document.getElementById('fileInput').value = '';
        return;
    }
    
    // Validate file size (50MB limit)
    const maxSize = 50 * 1024 * 1024; // 50MB in bytes
    if (file.size > maxSize) {
        showError('File too large. Maximum size is 50MB.');
        document.getElementById('fileInput').value = '';
        return;
    }
    
    currentFile = file;
    window.currentFile = file; // Make it globally accessible
    
    // Update UI
    document.getElementById('fileName').textContent = file.name;
    document.getElementById('fileSize').textContent = formatFileSize(file.size);
    document.getElementById('analyzeBtn').disabled = false;
    document.getElementById('selectedFile').style.display = 'flex';
    
    console.log('📄 File selected:', file.name, formatFileSize(file.size));
};

// ===== MAIN ANALYSIS FUNCTION =====
window.analyzePDF = async function() {
    console.log('🔍 Starting analysis...');
    
    if (!currentFile) {
        showError('Please select a PDF file first.');
        return;
    }
    
    // Check API connection first
    if (!apiConnected) {
        const connected = await testAPI();
        if (!connected) {
            showError('Cannot connect to analysis server. Please check your connection.');
            return;
        }
    }
    
    // Show loading overlay
    showLoading(true);
    
    // Create FormData for file upload
    const formData = new FormData();
    formData.append('file', currentFile);
    
    try {
        console.log('📤 Uploading file to backend...');
        
        // Send file to backend API
        const response = await fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            body: formData
        });
        
        console.log('📥 Response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`Server returned error: ${response.status} ${response.statusText}`);
        }
        
        const result = await response.json();
        console.log('📊 Analysis result received:', result);
        
        if (result.error) {
            throw new Error(result.message || 'Analysis failed');
        }
        
        // Hide loading overlay
        showLoading(false);
        
        // Display the results
        displayResults(result);
        
        // Save to history
        saveToHistory(result);
        
        console.log('✅ Analysis complete');
        
    } catch (error) {
        showLoading(false);
        console.error('❌ Analysis error:', error);
        showError(`Analysis failed: ${error.message}`);
    }
};

// ===== DISPLAY RESULTS FUNCTION =====
window.displayResults = function(result) {
    console.log('🖥️ Displaying results...');
    
    // Show results and history sections
    document.getElementById('resultsSection').style.display = 'block';
    document.getElementById('historySection').style.display = 'block';
    
    // Update analysis metadata
    document.getElementById('analysisId').textContent = result.analysis_id || 'N/A';
    document.getElementById('analysisTime').textContent = result.timestamp || 'N/A';
    
    // Update detection result
    const isMalicious = result.prediction === 'MALICIOUS';
    document.getElementById('resultTitle').textContent = isMalicious ? 'MALICIOUS DETECTED' : 'SAFE FILE';
    document.getElementById('resultSubtitle').textContent = isMalicious ? 
        'Security threat identified in PDF file' : 
        'No malicious content detected';
    
    // Update status icon
    const statusIcon = document.querySelector('.status-icon i');
    if (statusIcon) {
        statusIcon.className = isMalicious ? 'fas fa-skull-crossbones' : 'fas fa-shield-check';
    }
    
    // Update detection result styling
    const detectionResult = document.getElementById('detectionResult');
    if (detectionResult) {
        detectionResult.className = 'detection-result ' + 
            (isMalicious ? 'malicious-bg malicious-border' : 'safe-bg safe-border');
    }
    
    // Update confidence meter
    const confidencePercent = Math.round((result.confidence || 0) * 100);
    document.getElementById('confidenceValue').textContent = `${confidencePercent}%`;
    document.getElementById('confidenceFill').style.width = `${confidencePercent}%`;
    
    // Update risk level
    const riskLevel = document.getElementById('riskLevel');
    riskLevel.textContent = result.risk_level || 'UNKNOWN';
    riskLevel.className = 'risk-level ' + (isMalicious ? 'malicious-bg' : 'safe-bg');
    
    // Update risk factors
    const riskList = document.getElementById('riskList');
    riskList.innerHTML = '';
    
    if (result.risk_factors && result.risk_factors.length > 0) {
        result.risk_factors.forEach(factor => {
            const riskItem = document.createElement('div');
            riskItem.className = 'risk-item';
            riskItem.innerHTML = `
                <i class="fas fa-exclamation-circle"></i>
                <span>${factor}</span>
            `;
            riskList.appendChild(riskItem);
        });
    } else {
        riskList.innerHTML = `
            <div class="risk-item">
                <i class="fas fa-info-circle"></i>
                <span>No significant risk factors detected</span>
            </div>
        `;
    }
    
    // Update technical details
    const indicators = result.key_indicators || {};
    document.getElementById('jsStatus').textContent = indicators.javascript_present ? 'Present' : 'Absent';
    document.getElementById('entropyScore').textContent = indicators.entropy_score || '0.00';
    document.getElementById('objectCount').textContent = indicators.object_count || '0';
    document.getElementById('fileComplexity').textContent = indicators.file_complexity || 'Normal';
    
    // Update recommendation
    document.getElementById('recommendationText').textContent = result.recommendation || 'No recommendation available.';
    
    // Update feature analysis
    if (result.top_features && result.top_features.length > 0) {
        const featureList = document.getElementById('featureList');
        featureList.innerHTML = '';
        
        result.top_features.forEach(feature => {
            const featureItem = document.createElement('div');
            featureItem.className = 'feature-item';
            featureItem.innerHTML = `
                <span>${feature.name}</span>
                <span>
                    <strong>${(feature.importance * 100).toFixed(1)}%</strong>
                    <small> (value: ${feature.value.toFixed(2)})</small>
                </span>
            `;
            featureList.appendChild(featureItem);
        });
    }
    
    // Scroll to results
    setTimeout(() => {
        document.getElementById('resultsSection').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }, 300);
    
    console.log('✅ Results displayed');
};

// ===== HISTORY FUNCTIONS =====
window.saveToHistory = function(result) {
    const historyItem = {
        id: result.analysis_id,
        filename: result.filename,
        timestamp: result.timestamp,
        prediction: result.prediction,
        confidence: result.confidence,
        risk_score: result.risk_score
    };
    
    // Add to beginning of history
    analysisHistory.unshift(historyItem);
    window.analysisHistory = analysisHistory;
    
    // Keep only last 30 items
    if (analysisHistory.length > 30) {
        analysisHistory = analysisHistory.slice(0, 30);
    }
    
    // Save to localStorage
    localStorage.setItem('pdfAnalysisHistory', JSON.stringify(analysisHistory));
    
    // Update UI
    updateHistoryDisplay();
};

window.loadHistory = function() {
    try {
        const savedHistory = localStorage.getItem('pdfAnalysisHistory');
        if (savedHistory) {
            analysisHistory = JSON.parse(savedHistory);
            window.analysisHistory = analysisHistory;
            updateHistoryDisplay();
        }
    } catch (error) {
        console.error('Error loading history:', error);
    }
};

window.updateHistoryDisplay = function() {
    const historyList = document.getElementById('historyList');
    if (!historyList) return;
    
    historyList.innerHTML = '';
    
    if (analysisHistory.length === 0) {
        historyList.innerHTML = '<p class="text-muted">No analysis history yet.</p>';
        return;
    }
    
    analysisHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div>
                <strong>${item.filename}</strong>
                <div class="text-small">${item.timestamp}</div>
            </div>
            <div>
                <span class="history-status ${item.prediction === 'SAFE' ? 'safe' : 'malicious'}">
                    ${item.prediction}
                </span>
                <div class="text-small">${(item.confidence * 100).toFixed(0)}% confidence</div>
            </div>
        `;
        
        historyItem.addEventListener('click', () => {
            alert(`Analysis ID: ${item.id}\nFile: ${item.filename}\nResult: ${item.prediction}\nConfidence: ${(item.confidence * 100).toFixed(1)}%`);
        });
        
        historyList.appendChild(historyItem);
    });
};

// ===== UTILITY FUNCTIONS =====
window.showLoading = function(show) {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
};

window.showError = function(message) {
    // Create or show error notification
    let errorDiv = document.getElementById('errorNotification');
    
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.id = 'errorNotification';
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #f8d7da;
            color: #721c24;
            padding: 15px 20px;
            border-radius: 8px;
            border-left: 4px solid #dc3545;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            max-width: 400px;
            display: flex;
            align-items: center;
            gap: 10px;
        `;
        document.body.appendChild(errorDiv);
    }
    
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <div>
            <strong>Error:</strong> ${message}
        </div>
        <button onclick="this.parentElement.remove()" style="background:none; border:none; cursor:pointer; margin-left:10px;">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    errorDiv.style.display = 'flex';
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (errorDiv && errorDiv.parentElement) {
            errorDiv.style.display = 'none';
        }
    }, 5000);
};

window.formatFileSize = function(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

window.resetAnalysis = function() {
    // Reset file selection
    currentFile = null;
    window.currentFile = null;
    document.getElementById('fileInput').value = '';
    document.getElementById('fileName').textContent = 'No file selected';
    document.getElementById('fileSize').textContent = '-';
    document.getElementById('analyzeBtn').disabled = true;
    document.getElementById('selectedFile').style.display = 'none';
    
    console.log('🔄 Analysis reset');
};

window.downloadReport = function() {
    try {
        const resultTitle = document.getElementById('resultTitle').textContent;
        const analysisId = document.getElementById('analysisId').textContent;
        const filename = document.getElementById('fileName').textContent;
        const confidence = document.getElementById('confidenceValue').textContent;
        const riskLevel = document.getElementById('riskLevel').textContent;
        const recommendation = document.getElementById('recommendationText').textContent;
        
        // Get risk factors
        const riskFactors = Array.from(document.querySelectorAll('.risk-item span'))
            .map(el => `- ${el.textContent}`)
            .join('\n');
        
        // Create report content
        const report = `
PDF MALWARE DETECTION REPORT
============================
Analysis ID: ${analysisId}
Filename: ${filename}
Analysis Time: ${new Date().toLocaleString()}
Result: ${resultTitle}
Confidence: ${confidence}
Risk Level: ${riskLevel}

RISK FACTORS:
${riskFactors || 'No risk factors detected'}

TECHNICAL INDICATORS:
- JavaScript: ${document.getElementById('jsStatus').textContent}
- Entropy Score: ${document.getElementById('entropyScore').textContent}
- Object Count: ${document.getElementById('objectCount').textContent}
- File Complexity: ${document.getElementById('fileComplexity').textContent}

RECOMMENDATION:
${recommendation}

---
Generated by PDF Malware Detector
Information Security Final Project
Model: CIC PDF-Malware 2022 Dataset
        `;
        
        // Create and download file
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `malware-analysis-${analysisId}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log('📥 Report downloaded');
        
    } catch (error) {
        console.error('Error downloading report:', error);
        showError('Failed to download report');
    }
};

window.switchTab = function(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}Tab`).classList.add('active');
};

window.showModelInfo = function() {
    document.getElementById('modelModal').style.display = 'flex';
};

window.closeModal = function() {
    document.getElementById('modelModal').style.display = 'none';
};

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('modelModal');
    if (event.target === modal) {
        closeModal();
    }
});

// ===== DEBUG FUNCTIONS =====
window.debugSystem = async function() {
    console.clear();
    console.log('=== SYSTEM DEBUG ===');
    
    // Test backend connection
    console.log('\n1. Testing backend connection...');
    const ports = [5000, 5001];
    
    for (const port of ports) {
        try {
            const response = await fetch(`http://localhost:${port}/health`, {
                signal: AbortSignal.timeout(2000)
            });
            if (response.ok) {
                const data = await response.json();
                console.log(`✅ Backend found on port ${port}:`, data);
                alert(`✅ Backend is running on port ${port}!\n\nModel: ${data.model_type}\nFeatures: ${data.features_count}\nStatus: ${data.status}`);
                return;
            }
        } catch (error) {
            console.log(`Port ${port}: ❌ ${error.message}`);
        }
    }
    
    // Show instructions
    const instructions = `
❌ BACKEND NOT FOUND

To fix this:

STEP 1: Open Command Prompt
STEP 2: Run these commands:
--------------------------------
cd "Desktop\\Malicious PDF Detector\\Backend"
python app.py
--------------------------------

STEP 3: Keep that window open!
STEP 4: Refresh this page

Check if Flask is running on port 5000 or 5001.
    `;
    
    alert(instructions);
    console.error('No backend found on any port');
};

// ===== ADDITIONAL GLOBAL EXPORTS =====
// Export all remaining functions to window object
window.testConnection = testAPI; // Alias for testAPI
window.handleDrop = function(e) {
    const dt = e.dataTransfer;
    const file = dt.files[0];
    handleFile(file);
};

// ===== INITIAL CONNECTION TEST =====
// Test connection after page loads
setTimeout(() => {
    testAPI();
}, 1000);

console.log('✅ script.js loaded successfully');