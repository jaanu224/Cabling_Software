// API Service for Heating Calculator
// Handles all backend API calls

const API_BASE_URL = 'http://localhost:3000/api';

// Fallback to local constants if API fails
let USE_LOCAL_FALLBACK = false;

class APIService {
    /**
     * Fetch all material constants from backend
     */
    static async getMaterialConstants() {
        try {
            const response = await fetch(`${API_BASE_URL}/materials`);
            const data = await response.json();
            
            if (data.success) {
                console.log('✅ Material constants loaded from backend');
                return data.data;
            } else {
                throw new Error('Failed to load material constants');
            }
        } catch (error) {
            console.warn('⚠️ Backend unavailable, using local constants:', error.message);
            USE_LOCAL_FALLBACK = true;
            return MATERIAL_CONSTANTS; // Fallback to local constants.js
        }
    }

    /**
     * Fetch specific material constant
     */
    static async getMaterial(type) {
        try {
            const response = await fetch(`${API_BASE_URL}/materials/${type}`);
            const data = await response.json();
            
            if (data.success) {
                return data.data;
            } else {
                throw new Error(`Material ${type} not found`);
            }
        } catch (error) {
            console.warn(`⚠️ Using local constant for ${type}`);
            return MATERIAL_CONSTANTS[type];
        }
    }

    /**
     * Fetch all thermal constants
     */
    static async getThermalConstants() {
        try {
            const response = await fetch(`${API_BASE_URL}/thermal-constants`);
            const data = await response.json();
            
            if (data.success) {
                console.log('✅ Thermal constants loaded from backend');
                return data.data;
            } else {
                throw new Error('Failed to load thermal constants');
            }
        } catch (error) {
            console.warn('⚠️ Backend unavailable, using local thermal constants');
            return THERMAL_CONSTANTS;
        }
    }

    /**
     * Fetch specific thermal constant
     */
    static async getThermalConstant(type) {
        try {
            const response = await fetch(`${API_BASE_URL}/thermal-constants/${type}`);
            const data = await response.json();
            
            if (data.success) {
                return data.data;
            } else {
                throw new Error(`Thermal constant ${type} not found`);
            }
        } catch (error) {
            console.warn(`⚠️ Using local thermal constant for ${type}`);
            return THERMAL_CONSTANTS[type];
        }
    }

    /**
     * Fetch default values
     */
    static async getDefaultValues() {
        try {
            const response = await fetch(`${API_BASE_URL}/defaults`);
            const data = await response.json();
            
            if (data.success) {
                console.log('✅ Default values loaded from backend');
                return data.data;
            } else {
                throw new Error('Failed to load default values');
            }
        } catch (error) {
            console.warn('⚠️ Using local default values');
            return DEFAULT_VALUES;
        }
    }

    /**
     * Fetch conductor materials only
     */
    static async getConductorMaterials() {
        try {
            const response = await fetch(`${API_BASE_URL}/materials/type/conductor`);
            const data = await response.json();
            
            if (data.success) {
                return data.data;
            } else {
                throw new Error('Failed to load conductor materials');
            }
        } catch (error) {
            console.warn('⚠️ Using local conductor materials');
            return {
                aluminum: MATERIAL_CONSTANTS.aluminum,
                copper: MATERIAL_CONSTANTS.copper
            };
        }
    }

    /**
     * Fetch sheath materials only
     */
    static async getSheathMaterials() {
        try {
            const response = await fetch(`${API_BASE_URL}/materials/type/sheath`);
            const data = await response.json();
            
            if (data.success) {
                return data.data;
            } else {
                throw new Error('Failed to load sheath materials');
            }
        } catch (error) {
            console.warn('⚠️ Using local sheath materials');
            return {
                sheathAluminum: MATERIAL_CONSTANTS.sheathAluminum,
                sheathLead: MATERIAL_CONSTANTS.sheathLead,
                sheathSteel: MATERIAL_CONSTANTS.sheathSteel,
                sheathBronze: MATERIAL_CONSTANTS.sheathBronze
            };
        }
    }

    /**
     * Check backend health
     */
    static async checkHealth() {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            const data = await response.json();
            return data.success;
        } catch (error) {
            return false;
        }
    }
}

// Initialize API on page load
document.addEventListener('DOMContentLoaded', async function() {
    const isBackendAvailable = await APIService.checkHealth();
    
    if (isBackendAvailable) {
        console.log('🚀 Backend API connected successfully');
        
        // Load data from backend
        try {
            const materials = await APIService.getMaterialConstants();
            const thermals = await APIService.getThermalConstants();
            const defaults = await APIService.getDefaultValues();
            
            // Create or override global constants with backend data
            if (typeof MATERIAL_CONSTANTS === 'undefined') {
                window.MATERIAL_CONSTANTS = materials;
                console.log('✅ Material constants created from backend');
            } else {
                Object.assign(MATERIAL_CONSTANTS, materials);
                console.log('✅ Material constants loaded from backend');
            }
            
            if (typeof THERMAL_CONSTANTS === 'undefined') {
                window.THERMAL_CONSTANTS = thermals;
                console.log('✅ Thermal constants created from backend');
            } else {
                Object.assign(THERMAL_CONSTANTS, thermals);
                console.log('✅ Thermal constants loaded from backend');
            }
            
            if (typeof DEFAULT_VALUES === 'undefined') {
                window.DEFAULT_VALUES = defaults;
                console.log('✅ Default values created from backend');
            } else {
                Object.assign(DEFAULT_VALUES, defaults);
                console.log('✅ Default values loaded from backend');
            }
            
            showBackendStatus(true);
        } catch (error) {
            console.error('Error loading backend data:', error);
            showBackendStatus(false);
            
            // If backend fails and no local constants, show error
            if (typeof MATERIAL_CONSTANTS === 'undefined') {
                alert('ERROR: Backend unavailable and no local constants found. Please start the backend server or include constants.js file.');
            }
        }
    } else {
        console.warn('⚠️ Backend not available - using local data');
        
        // Check if local constants exist
        if (typeof MATERIAL_CONSTANTS === 'undefined') {
            alert('ERROR: Backend unavailable and no local constants found. Please start the backend server or include constants.js file.');
        }
        
        showBackendStatus(false);
    }
});

// Show backend connection status (only in console, not on page)
function showBackendStatus(isConnected) {
    // Just log to console, don't show UI indicator
    if (isConnected) {
        console.log('✅ Backend status: Connected');
    } else {
        console.log('⚠️ Backend status: Offline Mode');
    }
}
