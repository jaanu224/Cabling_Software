const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../Cabling_design-main')));

// Import data
const materialConstants = require('./data/materialConstants.json');
const thermalConstants = require('./data/thermalConstants.json');
const defaultValues = require('./data/defaultValues.json');

// API Routes

// Get all material constants
app.get('/api/materials', (req, res) => {
    res.json({
        success: true,
        data: materialConstants
    });
});

// Get specific material constant
app.get('/api/materials/:type', (req, res) => {
    const { type } = req.params;
    const material = materialConstants[type];
    
    if (material) {
        res.json({
            success: true,
            data: material
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Material not found'
        });
    }
});

// Get all thermal constants
app.get('/api/thermal-constants', (req, res) => {
    res.json({
        success: true,
        data: thermalConstants
    });
});

// Get specific thermal constant
app.get('/api/thermal-constants/:type', (req, res) => {
    const { type } = req.params;
    const thermal = thermalConstants[type];
    
    if (thermal) {
        res.json({
            success: true,
            data: thermal
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Thermal constant not found'
        });
    }
});

// Get default values
app.get('/api/defaults', (req, res) => {
    res.json({
        success: true,
        data: defaultValues
    });
});

// Get conductor materials only
app.get('/api/materials/type/conductor', (req, res) => {
    const conductorMaterials = {
        aluminum: materialConstants.aluminum,
        copper: materialConstants.copper
    };
    res.json({
        success: true,
        data: conductorMaterials
    });
});

// Get sheath materials only
app.get('/api/materials/type/sheath', (req, res) => {
    const sheathMaterials = {
        sheathAluminum: materialConstants.sheathAluminum,
        sheathLead: materialConstants.sheathLead,
        sheathSteel: materialConstants.sheathSteel,
        sheathBronze: materialConstants.sheathBronze
    };
    res.json({
        success: true,
        data: sheathMaterials
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Heating Calculator API is running',
        version: '1.0.0'
    });
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../Cabling_design-main/index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Heating Calculator Backend running on port ${PORT}`);
    console.log(`📊 API available at http://localhost:${PORT}/api`);
    console.log(`🌐 Frontend available at http://localhost:${PORT}`);
});
