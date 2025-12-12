// Main application logic

// Global variable to store calculation results for export
let currentCalculationData = null;
// Global variable to store conductor results for use in sheath calculations
let conductorCalculationData = null;

// Standard conductor areas (mm²) for suggestion lookup
const STANDARD_CONDUCTOR_AREAS = [
    50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630,
    800, 1000, 1200, 1500, 1800, 2000, 2500, 3000
];

// Toast notification function with duplicate prevention
let lastToastMessage = '';
let lastToastTime = 0;

function showToast(message, type = 'warning') {
    // Prevent duplicate toasts within 1 second
    const now = Date.now();
    if (message === lastToastMessage && (now - lastToastTime) < 1000) {
        return; // Skip duplicate toast
    }
    
    lastToastMessage = message;
    lastToastTime = now;
    
    // Create toast container if it doesn't exist
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-exclamation-triangle';
    
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span class="toast-message">${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Remove toast after animation
    setTimeout(() => {
        toast.remove();
        // Remove container if empty
        if (container.children.length === 0) {
            container.remove();
        }
    }, 3000);
}

// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    // Navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    // Page navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetPage = this.getAttribute('data-page');
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Show target page
            pages.forEach(page => page.classList.remove('active'));
            document.getElementById(targetPage).classList.add('active');
            updatePageTheme(targetPage);
            
            // Close mobile menu
            navMenu.classList.remove('active');
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    // Hamburger menu toggle
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }

    // Update page theme function
    function updatePageTheme(targetPage) {
        // Remove all page-specific classes
        document.body.classList.remove('page-home', 'page-contact', 'page-references');
        
        // Add the appropriate page class
        if (targetPage) {
            document.body.classList.add('page-' + targetPage);
        }
        
        // Remove calculator-active class when navigating away from home
        if (targetPage !== 'home') {
            document.body.classList.remove('calculator-active');
            const homePage = document.getElementById('home');
            if (homePage) {
                homePage.classList.remove('calculator-active');
            }
        }
    }

    // Add real-time validation for input limits
    const voltageInput = document.getElementById('voltage');
    const timeInput = document.getElementById('time');
    const currentInput = document.getElementById('current');
    const areaInput = document.getElementById('crossSection');
    
    // Voltage validation (max 400 kV, no negatives)
    if (voltageInput) {
        let lastVoltageWarning = 0;
        voltageInput.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const now = Date.now();
            if (this.value && value > 400) {
                this.value = 400;
                if (now - lastVoltageWarning > 3000) {
                    showToast('Voltage limited to 400 kV', 'warning');
                    lastVoltageWarning = now;
                }
            }
            if (this.value && value < 0) {
                this.value = 0;
                if (now - lastVoltageWarning > 3000) {
                    showToast('Voltage cannot be negative', 'warning');
                    lastVoltageWarning = now;
                }
            }
        });
    }
    
    // Time validation (max 10 seconds, no negatives)
    if (timeInput) {
        let lastTimeWarning = 0;
        timeInput.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const now = Date.now();
            if (this.value && value > 10) {
                this.value = 10;
                if (now - lastTimeWarning > 3000) {
                    showToast('Time limited to 10 seconds', 'warning');
                    lastTimeWarning = now;
                }
            }
            if (this.value && value < 0) {
                this.value = 0;
                if (now - lastTimeWarning > 3000) {
                    showToast('Time cannot be negative', 'warning');
                    lastTimeWarning = now;
                }
            }
        });
    }
    
    // Current validation (no negatives, max 63 kA)
    if (currentInput) {
        let lastCurrentWarning = 0;
        currentInput.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const now = Date.now();
            if (this.value && value > 63) {
                this.value = 63;
                if (now - lastCurrentWarning > 3000) {
                    showToast('Current limited to 63 kA', 'warning');
                    lastCurrentWarning = now;
                }
            }
            if (this.value && value < 0) {
                this.value = 0;
                if (now - lastCurrentWarning > 3000) {
                    showToast('Current cannot be negative', 'warning');
                    lastCurrentWarning = now;
                }
            }
        });
    }
    
    // Area validation (no negatives)
    if (areaInput) {
            let lastAreaWarning = 0;
        areaInput.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const now = Date.now();
            if (this.value && value < 0) {
                this.value = 0;
                if (now - lastAreaWarning > 3000) {
                    showToast('Cable area cannot be negative', 'warning');
                    lastAreaWarning = now;
                }
            }
        });
    }

    // Initial temperature validation (no negatives, max 3 digits)
    const initialTempInput = document.getElementById('initialTemp');
    if (initialTempInput) {
        let lastInitialTempWarning = 0;
        initialTempInput.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const now = Date.now();
            if (this.value && value < 0) {
                this.value = 0;
                if (now - lastInitialTempWarning > 3000) {
                    showToast('Initial temperature cannot be negative', 'warning');
                    lastInitialTempWarning = now;
                }
            }
            // Restrict to 3 digits (no decimal places)
            if (this.value && this.value.length > 3) {
                this.value = this.value.slice(0, 3);
            }
            // Remove decimal point if entered
            if (this.value && this.value.includes('.')) {
                this.value = Math.floor(parseFloat(this.value)).toString();
            }
        });
    }

    // Thickness mode handler
    const thicknessModeSelect = document.getElementById('thicknessMode');
    const thicknessInputGroup = document.getElementById('thicknessInputGroup');
    const diametersInputGroup = document.getElementById('diametersInputGroup');
    const deltaInput = document.getElementById('delta');
    const innerDiameterInput = document.getElementById('innerDiameter');
    const outerDiameterInput = document.getElementById('outerDiameter');
    
    if (thicknessModeSelect) {
        thicknessModeSelect.addEventListener('change', function() {
            if (this.value === 'thickness') {
                if (thicknessInputGroup) thicknessInputGroup.style.display = 'flex';
                if (diametersInputGroup) diametersInputGroup.style.display = 'none';
                if (deltaInput) deltaInput.required = true;
                if (innerDiameterInput) {
                    innerDiameterInput.required = false;
                    innerDiameterInput.value = '';
                }
                if (outerDiameterInput) {
                    outerDiameterInput.required = false;
                    outerDiameterInput.value = '';
                }
            } else if (this.value === 'diameters') {
                if (thicknessInputGroup) thicknessInputGroup.style.display = 'none';
                if (diametersInputGroup) diametersInputGroup.style.display = 'flex';
                if (deltaInput) {
                    deltaInput.required = false;
                    deltaInput.value = '';
                }
                if (innerDiameterInput) innerDiameterInput.required = true;
                if (outerDiameterInput) outerDiameterInput.required = true;
            } else {
                if (thicknessInputGroup) thicknessInputGroup.style.display = 'none';
                if (diametersInputGroup) diametersInputGroup.style.display = 'none';
                if (deltaInput) {
                    deltaInput.required = false;
                    deltaInput.value = '';
                }
                if (innerDiameterInput) {
                    innerDiameterInput.required = false;
                    innerDiameterInput.value = '';
                }
                if (outerDiameterInput) {
                    outerDiameterInput.required = false;
                    outerDiameterInput.value = '';
                }
            }
        });
    }

    // Delta (thickness) validation - no negatives, max 2 decimal places
    if (deltaInput) {
        let lastDeltaWarning = 0;
        deltaInput.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const now = Date.now();
            if (this.value && value < 0) {
                this.value = 0;
                if (now - lastDeltaWarning > 3000) {
                    showToast('Thickness cannot be negative', 'warning');
                    lastDeltaWarning = now;
                }
            }
            // Restrict to 2 decimal places
            if (this.value && this.value.includes('.')) {
                const parts = this.value.split('.');
                if (parts[1] && parts[1].length > 2) {
                    this.value = parseFloat(this.value).toFixed(2);
                }
            }
        });
    }

    // Function to calculate thickness and cross-sectional area from diameters (for sheath calculation)
    // Formula: thickness = (outer diameter - inner diameter) / 2
    // Formula: A_sheath = π/4 * (Do² - Di²)
    function calculateThicknessFromDiameters() {
        const calculatedThicknessInput = document.getElementById('calculatedThickness');
        const crossSectionSheathInput = document.getElementById('crossSectionSheath');
        const materialTypeSelect = document.getElementById('materialType');
        
        if (innerDiameterInput && outerDiameterInput && calculatedThicknessInput) {
            const inner = parseFloat(innerDiameterInput.value);
            const outer = parseFloat(outerDiameterInput.value);
            
            // Check if inner >= outer
            if (!isNaN(inner) && !isNaN(outer) && inner >= outer) {
                // Add red border
                innerDiameterInput.style.borderColor = '#ef4444';
                outerDiameterInput.style.borderColor = '#ef4444';
                calculatedThicknessInput.style.borderColor = '#ef4444';
                
                // Clear the calculated values
                calculatedThicknessInput.value = '';
                if (deltaInput) deltaInput.value = '';
                if (crossSectionSheathInput) crossSectionSheathInput.value = '';
                
                // Hide the thickness and cross-sectional area fields (entire containers)
                const thicknessContainer = calculatedThicknessInput.closest('.form-group');
                if (thicknessContainer) thicknessContainer.style.display = 'none';
                const areaGroupSheath = document.getElementById('areaGroupSheath');
                if (areaGroupSheath) areaGroupSheath.style.display = 'none';
                
                // Show popup message
                showToast('Outer diameter must be greater than inner diameter', 'error');
                
                return; // Stop calculation
            } else {
                // Remove red border if valid
                innerDiameterInput.style.borderColor = '';
                outerDiameterInput.style.borderColor = '';
                calculatedThicknessInput.style.borderColor = '';
                
                // Show the thickness and cross-sectional area fields (entire containers)
                const thicknessContainer = calculatedThicknessInput.closest('.form-group');
                if (thicknessContainer) thicknessContainer.style.display = 'flex';
                
                const areaGroupSheath = document.getElementById('areaGroupSheath');
                if (areaGroupSheath && materialTypeSelect && materialTypeSelect.value === 'sheath') {
                    areaGroupSheath.style.display = 'flex';
                }
            }
            
            if (!isNaN(inner) && !isNaN(outer) && outer > inner) {
                const thickness = (outer - inner) / 2;
                calculatedThicknessInput.value = thickness.toFixed(3);
                // Also update the delta input for calculations
                if (deltaInput) {
                    deltaInput.value = thickness.toFixed(3);
                }
                
                // Calculate cross-sectional area for sheath: A = π/4 * (Do² - Di²)
                if (crossSectionSheathInput && materialTypeSelect && materialTypeSelect.value === 'sheath') {
                    const area = (Math.PI / 4) * (Math.pow(outer, 2) - Math.pow(inner, 2));
                    crossSectionSheathInput.value = area.toFixed(3);
                }
            } else {
                calculatedThicknessInput.value = '';
                if (deltaInput) {
                    deltaInput.value = '';
                }
                if (crossSectionSheathInput && materialTypeSelect && materialTypeSelect.value === 'sheath') {
                    crossSectionSheathInput.value = '';
                }
            }
        }
    }

    // Inner diameter validation - no negatives, max 3 decimal places
    if (innerDiameterInput) {
        let lastInnerDiameterWarning = 0;
        innerDiameterInput.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const now = Date.now();
            if (this.value && value < 0) {
                this.value = 0;
                if (now - lastInnerDiameterWarning > 3000) {
                    showToast('Inner diameter cannot be negative', 'warning');
                    lastInnerDiameterWarning = now;
                }
            }
            // Restrict to 3 decimal places
            if (this.value && this.value.includes('.')) {
                const parts = this.value.split('.');
                if (parts[1] && parts[1].length > 3) {
                    this.value = parseFloat(this.value).toFixed(3);
                }
            }
            // Calculate thickness
            calculateThicknessFromDiameters();
        });
    }

    // Outer diameter validation - no negatives, max 3 decimal places, must be greater than inner
    if (outerDiameterInput) {
        let lastOuterDiameterWarning = 0;
        outerDiameterInput.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const innerValue = innerDiameterInput ? parseFloat(innerDiameterInput.value) : 0;
            const now = Date.now();
            if (this.value && value < 0) {
                this.value = 0;
                if (now - lastOuterDiameterWarning > 3000) {
                    showToast('Outer diameter cannot be negative', 'warning');
                    lastOuterDiameterWarning = now;
                }
            }
            // Diameter validation is handled by calculateThicknessFromDiameters function
            // Restrict to 3 decimal places
            if (this.value && this.value.includes('.')) {
                const parts = this.value.split('.');
                if (parts[1] && parts[1].length > 3) {
                    this.value = parseFloat(this.value).toFixed(3);
                }
            }
            // Calculate thickness
            calculateThicknessFromDiameters();
        });
    }

    // Auto-fill σ₂ and ρ₂ from reference table for Non-Adiabatic
    const mediaSide2Select = document.getElementById('mediaSide2');
    if (mediaSide2Select) {
        mediaSide2Select.addEventListener('change', function() {
            const key = this.value;
            const ref = THERMAL_CONSTANTS && THERMAL_CONSTANTS[key];
            const sigma2Input = document.getElementById('sigma2');
            const rho2Input = document.getElementById('rho2');
            if (ref) {
                if (sigma2Input && typeof ref.sigma === 'number') {
                    sigma2Input.value = ref.sigma;
                }
                if (rho2Input && typeof ref.rho === 'number') {
                    rho2Input.value = ref.rho;
                }
            }
        });
    }

    const sigma1MaterialSelect = document.getElementById('sigma1Material');
    if (sigma1MaterialSelect) {
        sigma1MaterialSelect.addEventListener('change', function() {
            const key = this.value;
            const mat = MATERIAL_CONSTANTS && MATERIAL_CONSTANTS[key];
            const sigma1Input = document.getElementById('sigma1');
            if (mat && sigma1Input && typeof mat.sigma1 === 'number') {
                sigma1Input.value = mat.sigma1;
            }
        });
    }

    const sigma2InfoBtn = document.getElementById('sigma2Info');
    if (sigma2InfoBtn) {
        sigma2InfoBtn.addEventListener('click', function() {
            const hint = document.getElementById('sigma2Hint');
            if (hint) {
                hint.style.display = hint.style.display === 'none' ? 'block' : 'none';
            }
        });
    }

    const rho3InfoBtn = document.getElementById('rho3Info');
    if (rho3InfoBtn) {
        rho3InfoBtn.addEventListener('click', function() {
            const hint = document.getElementById('rho3Hint');
            if (hint) {
                hint.style.display = hint.style.display === 'none' ? 'block' : 'none';
            }
        });
    }

    const mediaSide2InfoBtn = document.getElementById('mediaSide2Info');
    if (mediaSide2InfoBtn) {
        mediaSide2InfoBtn.addEventListener('click', function() {
            const hint = document.getElementById('mediaSide2Hint');
            if (hint) {
                hint.style.display = hint.style.display === 'none' ? 'block' : 'none';
            }
        });
    }

    const mediaSide3Select = document.getElementById('mediaSide3');
    if (mediaSide3Select) {
        mediaSide3Select.addEventListener('change', function() {
            const key = this.value;
            const ref = THERMAL_CONSTANTS && THERMAL_CONSTANTS[key];
            const rho3Input = document.getElementById('rho3');
            const sigma3Input = document.getElementById('sigma3');
            if (ref) {
                if (rho3Input && typeof ref.rho === 'number') {
                    rho3Input.value = ref.rho;
                }
                if (sigma3Input && typeof ref.sigma === 'number') {
                    sigma3Input.value = ref.sigma;
                }
            }
        });
    }

    // Contact form handler
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('contactName').value;
            const email = document.getElementById('contactEmail').value;
            const subject = document.getElementById('contactSubject').value;
            const message = document.getElementById('contactMessage').value;
            
            // Show success message
            alert(`Thank you, ${name}! Your message has been sent. We'll get back to you at ${email} soon.`);
            contactForm.reset();
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // Set initial theme
    updatePageTheme('home');
    
    // Global validation: Prevent negative values in ALL number inputs with specific messages
    const fieldNames = {
        'current': 'Current',
        'crossSection': 'Cable area',
        'voltage': 'Voltage',
        'time': 'Time',
        'initialTemp': 'Initial temperature',
        'finalTemp': 'Final temperature',
        'delta': 'Thickness',
        'innerDiameter': 'Inner diameter',
        'outerDiameter': 'Outer diameter',
        'calculatedThickness': 'Calculated thickness',
        'targetEpsilon': 'Target epsilon',
        'nonAdiabaticIAD': 'Adiabatic current',
        'sigma1': 'Sigma 1',
        'sigma2': 'Sigma 2',
        'sigma3': 'Sigma 3',
        'rho2': 'Rho 2',
        'rho3': 'Rho 3'
    };
    
    // Store last warning time for each field
    const lastWarningTimes = {};
    
    document.querySelectorAll('input[type="number"]').forEach(input => {
        const fieldName = fieldNames[input.id] || 'This field';
        const fieldId = input.id || input.name || 'unknown';
        
        // Initialize warning time for this field
        if (!lastWarningTimes[fieldId]) {
            lastWarningTimes[fieldId] = 0;
        }
        
        // Prevent negative values on input
        input.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const now = Date.now();
            if (this.value && value < 0) {
                this.value = 0;
                if (now - lastWarningTimes[fieldId] > 3000) {
                    showToast(`${fieldName} cannot be negative`, 'warning');
                    lastWarningTimes[fieldId] = now;
                }
            }
        });
        
        // Prevent typing minus sign
        input.addEventListener('keydown', function(e) {
            if (e.key === '-' || e.key === 'Subtract') {
                e.preventDefault();
                const now = Date.now();
                if (now - lastWarningTimes[fieldId] > 3000) {
                    showToast(`${fieldName} cannot be negative`, 'warning');
                    lastWarningTimes[fieldId] = now;
                }
            }
        });
    });
    
    // Initialize form handlers
    initializeFormHandlers();
});

function updatePageTheme(page) {
    const themeClasses = ['page-home', 'page-contact', 'page-insights'];
    document.body.classList.remove(...themeClasses);
    const themeClass = page === 'home'
        ? 'page-home'
        : page === 'contact'
            ? 'page-contact'
            : 'page-insights';
    document.body.classList.add(themeClass);
}

function initializeFormHandlers() {
    // Base element references
    const materialTypeSelect = document.getElementById('materialType');
            const conductorTypeGroup = document.getElementById('conductorTypeGroup');
            const conductorType = document.getElementById('conductorType');
            const sheathTypeGroup = document.getElementById('sheathTypeGroup');
            const sheathType = document.getElementById('sheathType');
    const insulationTypeGroup = document.getElementById('insulationTypeGroup');
    const insulationType = document.getElementById('insulationType');
    const outerSheathTypeGroup = document.getElementById('outerSheathTypeGroup');
    const outerSheathType = document.getElementById('outerSheathType');
    const calculatorSection = document.getElementById('calculatorSection');
    const materialTypeGroup = document.getElementById('materialTypeGroup');
    const openConductorBtn = document.getElementById('openConductor');
    const openSheathBtn = document.getElementById('openSheath');
    const initialTempInput = document.getElementById('initialTemp');
    
    // Get references to shared fields (current, voltage, time, conductorType)
    const currentInput = document.getElementById('current');
    const voltageInput = document.getElementById('voltage');
    const timeInput = document.getElementById('time');
    
    // Store shared values
    let sharedValues = {
        current: '',
        voltage: '',
        time: '',
        conductorType: ''
    };
    
    // Function to save shared values
    function saveSharedValues() {
        if (currentInput) sharedValues.current = currentInput.value;
        if (voltageInput) sharedValues.voltage = voltageInput.value;
        if (timeInput) sharedValues.time = timeInput.value;
        if (conductorType) sharedValues.conductorType = conductorType.value;
    }
    
    // Function to restore shared values
    function restoreSharedValues() {
        if (currentInput && sharedValues.current) currentInput.value = sharedValues.current;
        if (voltageInput && sharedValues.voltage) voltageInput.value = sharedValues.voltage;
        if (timeInput && sharedValues.time) timeInput.value = sharedValues.time;
        if (conductorType && sharedValues.conductorType) conductorType.value = sharedValues.conductorType;
    }
    
    if (openConductorBtn) {
        console.log('Conductor button found, attaching click handler');
        openConductorBtn.addEventListener('click', function() {
            console.log('Conductor button clicked!');
            // Save current values before switching
            saveSharedValues();
            
            // Hide previous results
            const resultsCard = document.getElementById('results');
            if (resultsCard) resultsCard.style.display = 'none';
            
            // Show calculator section immediately
            if (calculatorSection) calculatorSection.style.display = 'block';
            
            // Add calculator-active class to enable scrolling
            document.body.classList.add('calculator-active');
            document.getElementById('home').classList.add('calculator-active');
            
            // Use requestAnimationFrame to defer heavy operations
            requestAnimationFrame(() => {
                if (materialTypeSelect) {
                    console.log('Setting materialType to conductor');
                    materialTypeSelect.value = 'conductor';
                    materialTypeSelect.dispatchEvent(new Event('change'));
                    console.log('materialType value after setting:', materialTypeSelect.value);
                } else {
                    console.error('materialTypeSelect not found!');
                }
                if (materialTypeGroup) materialTypeGroup.style.display = 'none';
                if (materialTypeSelect) materialTypeSelect.required = false;
                
                // Enable conductor type selection for conductor calculations
                if (conductorType) {
                    conductorType.disabled = false;
                    conductorType.style.backgroundColor = '';
                    conductorType.style.cursor = '';
                    conductorType.required = true;
                }
                
                // Set conductor initial temperature to 90°C (readonly)
                if (initialTempInput) {
                    initialTempInput.value = '90';
                    initialTempInput.readOnly = true;
                    initialTempInput.disabled = true;
                    initialTempInput.style.backgroundColor = '#f3f4f6';
                    initialTempInput.style.cursor = 'not-allowed';
                }
                
                // Remove required attribute from diameter fields (they're only for sheath)
                const innerDiameterInput = document.getElementById('innerDiameter');
                const outerDiameterInput = document.getElementById('outerDiameter');
                if (innerDiameterInput) {
                    innerDiameterInput.required = false;
                    innerDiameterInput.value = '';
                }
                if (outerDiameterInput) {
                    outerDiameterInput.required = false;
                    outerDiameterInput.value = '';
                }
                
                // Restore shared values
                restoreSharedValues();
                
                // Scroll after DOM updates
                requestAnimationFrame(() => {
                    calculatorSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });
        });
    }
    if (openSheathBtn) {
        openSheathBtn.addEventListener('click', function() {
            // Save current values before switching
            saveSharedValues();
            
            // Hide previous results
            const resultsCard = document.getElementById('results');
            if (resultsCard) resultsCard.style.display = 'none';
            
            // Show calculator section immediately
            if (calculatorSection) calculatorSection.style.display = 'block';
            
            // Add calculator-active class to enable scrolling
            document.body.classList.add('calculator-active');
            document.getElementById('home').classList.add('calculator-active');
            
            // Use requestAnimationFrame to defer heavy operations
            requestAnimationFrame(() => {
                if (materialTypeSelect) {
                    materialTypeSelect.value = 'sheath';
                    materialTypeSelect.dispatchEvent(new Event('change'));
                }
                if (materialTypeGroup) materialTypeGroup.style.display = 'none';
                if (materialTypeSelect) materialTypeSelect.required = false;
                
                // Set sheath initial temperature to 80°C (editable)
                if (initialTempInput) {
                    initialTempInput.value = '80';
                    initialTempInput.readOnly = false;
                    initialTempInput.disabled = false;
                    initialTempInput.style.backgroundColor = '';
                    initialTempInput.style.cursor = '';
                }
                
                // Restore shared values
                restoreSharedValues();
                
                // Scroll after DOM updates
                requestAnimationFrame(() => {
                    calculatorSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });
        });
    }
    const finalTempInput = document.getElementById('finalTemp');
    const initialTempGroup = document.getElementById('initialTempGroup');
    const finalTempGroup = document.getElementById('finalTempGroup');
    const calculationModeGroup = document.getElementById('calculationModeGroup');
    const calculationModeSelectEl = document.getElementById('calculationMode');
    const currentGroup = document.getElementById('currentGroup');
    const areaGroup = document.getElementById('areaGroup');
    const voltageGroup = document.getElementById('voltageGroup');
    const voltageHintElDefault = document.getElementById('voltageHint');
    if (voltageHintElDefault) voltageHintElDefault.style.display = 'block';
    
    // Initialize: hide area fields until a material type is selected
    if (areaGroup) areaGroup.style.display = 'none';
    const areaGroupSheath = document.getElementById('areaGroupSheath');
    if (areaGroupSheath) areaGroupSheath.style.display = 'none';
    
    // Show/hide conductor type dropdown based on material type selection
    if (materialTypeSelect) {
        materialTypeSelect.addEventListener('change', function() {
            // Hide results when switching between conductor and sheath
            const resultsCard = document.getElementById('results');
            if (resultsCard) {
                resultsCard.style.display = 'none';
            }
            
            // Clear all form input values when switching
            const formInputs = document.querySelectorAll('#heatingForm input[type="number"]');
            formInputs.forEach(input => {
                if (!input.disabled && !input.readOnly) {
                    input.value = '';
                }
            });
            
            // Clear all select dropdowns except materialType
            const formSelects = document.querySelectorAll('#heatingForm select');
            formSelects.forEach(select => {
                if (select.id !== 'materialType') {
                    select.value = '';
                }
            });
            
            const nonAdiabaticCheckbox = document.getElementById('calculateNonAdiabatic');
            const nonAdiabaticParams = document.getElementById('nonAdiabaticParams');
            const nonAdiabaticIADRow = document.getElementById('nonAdiabaticIADRow');
            const nonAdiabaticIADInput = document.getElementById('nonAdiabaticIAD');
            const initialTempGroup = document.getElementById('initialTempGroup');
            const finalTempGroup = document.getElementById('finalTempGroup');
            const voltageGroup = document.getElementById('voltageGroup');
            const sheathHint = document.getElementById('sheathNonAdiabaticHint');
            const insulationTypeGroup = document.getElementById('insulationTypeGroup');
            const insulationType = document.getElementById('insulationType');
            const outerSheathTypeGroup = document.getElementById('outerSheathTypeGroup');
            const outerSheathType = document.getElementById('outerSheathType');
            
                if (this.value === 'conductor') {
                if (conductorTypeGroup) conductorTypeGroup.style.display = 'block';
                if (sheathTypeGroup) sheathTypeGroup.style.display = 'none';
                if (conductorType) {
                    conductorType.required = true;
                }
                if (sheathType) {
                    sheathType.required = false;
                    sheathType.value = '';
                }
                if (initialTempInput) {
                    initialTempInput.value = 90;
                    initialTempInput.disabled = true;
                }
                if (finalTempInput) {
                    finalTempInput.value = 250;
                    finalTempInput.disabled = true;
                }
                // Hide non-adiabatic option for conductors
                if (nonAdiabaticCheckbox) {
                    nonAdiabaticCheckbox.checked = false;
                    nonAdiabaticCheckbox.disabled = true;
                    nonAdiabaticCheckbox.dispatchEvent(new Event('change'));
                }
                if (nonAdiabaticParams) {
                    nonAdiabaticParams.style.display = 'none';
                }
                if (sheathHint) sheathHint.style.display = 'none';
                if (nonAdiabaticIADRow) {
                    nonAdiabaticIADRow.style.display = 'none';
                }
                if (nonAdiabaticIADInput) {
                    nonAdiabaticIADInput.value = '';
                    nonAdiabaticIADInput.required = false;
                }
                if (initialTempGroup) initialTempGroup.style.display = 'block';
                if (finalTempGroup) finalTempGroup.style.display = 'block';
                if (calculationModeGroup) calculationModeGroup.style.display = 'none'; // Hide for conductors
                if (currentGroup) currentGroup.style.display = 'block';
                if (areaGroup) {
                    areaGroup.style.display = 'block';
                    console.log('Conductor: areaGroup shown');
                }
                const areaGroupSheath = document.getElementById('areaGroupSheath');
                if (areaGroupSheath) areaGroupSheath.style.display = 'none';
                if (voltageGroup) voltageGroup.style.display = 'block';
                // Make both current and area required for conductors
                const currentInput = document.getElementById('current');
                const areaInput = document.getElementById('crossSection');
                if (currentInput) currentInput.required = true;
                if (areaInput) {
                    areaInput.required = true;
                    areaInput.readOnly = false;
                    areaInput.style.backgroundColor = '';
                    areaInput.style.cursor = '';
                    areaInput.placeholder = 'Enter cable area in mm²';
                    console.log('Conductor: crossSection field configured', areaInput);
                }
                const voltageHintEl = document.getElementById('voltageHint');
                if (voltageHintEl) voltageHintEl.style.display = 'none';
                if (calculationModeSelectEl) {
                    calculationModeSelectEl.disabled = true; // Disable for conductors
                    calculationModeSelectEl.value = ''; // Clear value
                }
                if (insulationTypeGroup) insulationTypeGroup.style.display = 'none';
                if (outerSheathTypeGroup) outerSheathTypeGroup.style.display = 'none';
                if (insulationType) insulationType.value = '';
                if (outerSheathType) outerSheathType.value = '';
                
                // Make thermal property fields not required for conductor calculations
                const mediaSide2El = document.getElementById('mediaSide2');
                const sigma2El = document.getElementById('sigma2');
                const rho2El = document.getElementById('rho2');
                const mediaSide3El = document.getElementById('mediaSide3');
                const sigma3El = document.getElementById('sigma3');
                const rho3El = document.getElementById('rho3');
                
                if (mediaSide2El) mediaSide2El.required = false;
                if (sigma2El) sigma2El.required = false;
                if (rho2El) rho2El.required = false;
                if (mediaSide3El) mediaSide3El.required = false;
                if (sigma3El) sigma3El.required = false;
                if (rho3El) rho3El.required = false;
            } else if (this.value === 'sheath') {
                if (conductorTypeGroup) conductorTypeGroup.style.display = 'none';
                if (sheathTypeGroup) sheathTypeGroup.style.display = 'block';
                
                // Hide the regular area group and show the sheath area group
                if (areaGroup) areaGroup.style.display = 'none';
                const areaGroupSheath = document.getElementById('areaGroupSheath');
                if (areaGroupSheath) areaGroupSheath.style.display = 'flex';
                
                if (conductorType) {
                    conductorType.required = false;
                }
                if (sheathType) sheathType.required = true;
                // Make area not required and read-only for sheath calculations (auto-calculated from diameters)
                const currentInput = document.getElementById('current');
                const areaInput = document.getElementById('crossSection');
                if (areaInput) {
                    areaInput.required = false;
                    areaInput.readOnly = true;
                    areaInput.style.backgroundColor = '#f3f4f6';
                    areaInput.style.cursor = 'not-allowed';
                    areaInput.placeholder = 'Auto-calculated from diameters';
                }
                if (initialTempInput) {
                    initialTempInput.value = '';
                    initialTempInput.disabled = false;
                    initialTempInput.readOnly = false;
                    initialTempInput.style.backgroundColor = '';
                    initialTempInput.style.cursor = 'auto';
                }
                const initialTempHintEl = document.getElementById('initialTempHint');
                if (initialTempHintEl) initialTempHintEl.textContent = '';
                if (finalTempInput) {
                    const st = sheathType && sheathType.value ? MATERIAL_CONSTANTS[sheathType.value] : null;
                    finalTempInput.value = (st && typeof st.finalTemp === 'number') ? st.finalTemp : 250;
                    finalTempInput.disabled = true;
                }
                if (nonAdiabaticCheckbox) {
                    nonAdiabaticCheckbox.checked = false;
                    nonAdiabaticCheckbox.disabled = false;
                    nonAdiabaticCheckbox.dispatchEvent(new Event('change'));
                }
                if (nonAdiabaticParams) {
                    nonAdiabaticParams.style.display = 'block';
                }
                const nonAdiabaticIADRow = document.getElementById('nonAdiabaticIADRow');
                if (nonAdiabaticIADRow) nonAdiabaticIADRow.style.display = 'none';
                if (sheathHint) sheathHint.style.display = 'none';
                if (initialTempGroup) initialTempGroup.style.display = 'block';
                if (finalTempGroup) finalTempGroup.style.display = 'block';
                if (calculationModeGroup) calculationModeGroup.style.display = 'block';
                if (calculationModeSelectEl) {
                    calculationModeSelectEl.disabled = false;
                    if (!calculationModeSelectEl.value) {
                        calculationModeSelectEl.value = 'current';
                        calculationModeSelectEl.dispatchEvent(new Event('change'));
                    }
                }
                if (currentGroup) currentGroup.style.display = 'block';
                // Don't show areaGroup for sheath - it's in the diameters section
                if (areaGroup) areaGroup.style.display = 'none';
                if (voltageGroup) voltageGroup.style.display = 'block';
                const voltageHintEl2 = document.getElementById('voltageHint');
                if (voltageHintEl2) voltageHintEl2.style.display = 'block';
                // Hide insulation and outer sheath fields - use auto-filled values from sheath material
                if (insulationTypeGroup) insulationTypeGroup.style.display = 'none';
                if (outerSheathTypeGroup) outerSheathTypeGroup.style.display = 'none';
                if (insulationType) insulationType.required = false;
                if (outerSheathType) outerSheathType.required = false;
                
                // Make thermal property fields required for sheath calculations
                const mediaSide2El = document.getElementById('mediaSide2');
                const sigma2El = document.getElementById('sigma2');
                const rho2El = document.getElementById('rho2');
                const mediaSide3El = document.getElementById('mediaSide3');
                const sigma3El = document.getElementById('sigma3');
                const rho3El = document.getElementById('rho3');
                
                if (mediaSide2El) mediaSide2El.required = true;
                if (sigma2El) sigma2El.required = true;
                if (rho2El) rho2El.required = true;
                if (mediaSide3El) mediaSide3El.required = true;
                if (sigma3El) sigma3El.required = true;
                if (rho3El) rho3El.required = true;
            } else {
                if (conductorTypeGroup) conductorTypeGroup.style.display = 'none';
                if (sheathTypeGroup) sheathTypeGroup.style.display = 'none';
                if (conductorType) {
                    conductorType.required = false;
                    conductorType.value = '';
                }
                if (sheathType) {
                    sheathType.required = false;
                    sheathType.value = '';
                }
                // Enable temperature inputs for non-conductors
                if (initialTempInput) {
                    initialTempInput.disabled = false;
                }
                if (finalTempInput) {
                    finalTempInput.disabled = false;
                }
                // Enable non-adiabatic option
                if (nonAdiabaticCheckbox) {
                    nonAdiabaticCheckbox.disabled = false;
                    nonAdiabaticCheckbox.checked = false;
                    nonAdiabaticCheckbox.dispatchEvent(new Event('change'));
                }
                if (sheathHint) sheathHint.style.display = 'none';
                if (nonAdiabaticIADRow) {
                    nonAdiabaticIADRow.style.display = 'none';
                }
                if (nonAdiabaticIADInput) {
                    nonAdiabaticIADInput.value = '';
                    nonAdiabaticIADInput.required = false;
                }
                if (initialTempGroup) initialTempGroup.style.display = 'block';
                if (finalTempGroup) finalTempGroup.style.display = 'block';
                if (calculationModeGroup) calculationModeGroup.style.display = 'block';
                if (currentGroup) currentGroup.style.display = 'block';
                if (areaGroup) areaGroup.style.display = 'block';
                if (voltageGroup) voltageGroup.style.display = 'block';
                if (calculationModeSelectEl) {
                    calculationModeSelectEl.disabled = false;
                    calculationModeSelectEl.value = '';
                }
                if (insulationTypeGroup) insulationTypeGroup.style.display = 'none';
                if (outerSheathTypeGroup) outerSheathTypeGroup.style.display = 'none';
                if (insulationType) insulationType.value = '';
                if (outerSheathType) outerSheathType.value = '';
                const areaLabelEl = document.querySelector('label[for="crossSection"]');
                if (areaLabelEl) {
                    areaLabelEl.innerHTML = `
                                <i class="fas fa-square"></i> Cross-Sectional Area (mm²):
                                <button type="button" id="areaInfo" class="info-btn" aria-label="Info" title="Required when calculating current">
                                    <i class="fas fa-info-circle"></i>
                                </button>`;
                }
            }
        });
    }

    const sheathTypeEl = document.getElementById('sheathType');
    if (sheathTypeEl) {
        sheathTypeEl.addEventListener('change', function() {
            const mat = MATERIAL_CONSTANTS && MATERIAL_CONSTANTS[this.value];
            if (finalTempInput && mat && typeof mat.finalTemp === 'number') {
                finalTempInput.value = mat.finalTemp;
            }
            // Auto-fill sigma1 from sheath material
            const sigma1Input = document.getElementById('sigma1');
            if (sigma1Input && mat && typeof mat.sigma1 === 'number') {
                sigma1Input.value = mat.sigma1;
            }
        });
    }
    
    // Default: hide conductor-specific inputs until 'Conductor' is selected
    if (conductorTypeGroup) {
        conductorTypeGroup.style.display = 'none';
    }
    if (conductorType) {
        conductorType.required = false;
    }
    if (sheathTypeGroup) {
        sheathTypeGroup.style.display = 'none';
    }
    if (sheathType) {
        sheathType.required = false;
    }
    if (insulationTypeGroup) insulationTypeGroup.style.display = 'none';
    if (outerSheathTypeGroup) outerSheathTypeGroup.style.display = 'none';
    if (insulationType) insulationType.value = '';
    if (outerSheathType) outerSheathType.value = '';

    // Show/hide inputs based on calculation mode (for sheaths only)
    const calculationModeSelect = document.getElementById('calculationMode');
    if (calculationModeSelect) {
        calculationModeSelect.addEventListener('change', function() {
            const materialTypeSelectValue = document.getElementById('materialType')?.value;
            // Skip for conductors since they don't have calculation mode
            if (materialTypeSelectValue === 'conductor') return;
            const currentGroup = document.getElementById('currentGroup');
            const areaGroup = document.getElementById('areaGroup');
            const currentInput = document.getElementById('current');
            const areaInput = document.getElementById('crossSection');
            const nonAdiabaticCheckbox = document.getElementById('calculateNonAdiabatic');
            const nonAdiabaticParams = document.getElementById('nonAdiabaticParams');
            const initialTempGroup = document.getElementById('initialTempGroup');
            const finalTempGroup = document.getElementById('finalTempGroup');
            const voltageGroup = document.getElementById('voltageGroup');
            const nonAdiabaticIADRow = document.getElementById('nonAdiabaticIADRow');
            const nonAdiabaticIADInput = document.getElementById('nonAdiabaticIAD');
            const enforceSheathNonAd = () => {
                if (!nonAdiabaticCheckbox) return;
                if (materialTypeSelectValue === 'conductor') {
                    nonAdiabaticCheckbox.checked = false;
                    nonAdiabaticCheckbox.disabled = true;
                    if (nonAdiabaticParams) nonAdiabaticParams.style.display = 'none';
                } else {
                    nonAdiabaticCheckbox.disabled = false;
                }
            };
            
            if (this.value === 'current') {
                // Calculate current - need area
                areaGroup.style.display = 'block';
                currentGroup.style.display = 'block';
                areaInput.required = true;
                currentInput.required = false;
                if (nonAdiabaticCheckbox && materialTypeSelectValue !== 'conductor') {
                    nonAdiabaticCheckbox.disabled = false;
                }
                if (nonAdiabaticIADRow) {
                    nonAdiabaticIADRow.style.display = 'none';
                }
                if (nonAdiabaticIADInput) {
                    nonAdiabaticIADInput.required = false;
                    nonAdiabaticIADInput.value = '';
                }
                enforceSheathNonAd();
            } else if (this.value === 'area') {
                // Calculate area - need current
                currentGroup.style.display = 'block';
                areaGroup.style.display = 'block';
                currentInput.required = true;
                areaInput.required = false;
                if (nonAdiabaticCheckbox && materialTypeSelectValue !== 'conductor') {
                    nonAdiabaticCheckbox.disabled = false;
                }
                if (nonAdiabaticIADRow) {
                    nonAdiabaticIADRow.style.display = 'none';
                }
                if (nonAdiabaticIADInput) {
                    nonAdiabaticIADInput.required = false;
                    nonAdiabaticIADInput.value = '';
                }
                enforceSheathNonAd();
            } else if (this.value === 'nonAdiabatic') {
                currentGroup.style.display = 'none';
                areaGroup.style.display = 'none';
                currentInput.required = false;
                areaInput.required = false;
                currentInput.value = '';
                areaInput.value = '';
                if (nonAdiabaticCheckbox) {
                    nonAdiabaticCheckbox.checked = true;
                    nonAdiabaticCheckbox.disabled = true;
                    nonAdiabaticCheckbox.dispatchEvent(new Event('change'));
                }
                if (nonAdiabaticParams) {
                    nonAdiabaticParams.style.display = 'block';
                }
                if (initialTempGroup) initialTempGroup.style.display = 'none';
                if (finalTempGroup) finalTempGroup.style.display = 'none';
                if (voltageGroup) voltageGroup.style.display = 'none';
                if (nonAdiabaticIADRow) {
                    nonAdiabaticIADRow.style.display = 'flex';
                }
                if (nonAdiabaticIADInput) {
                    nonAdiabaticIADInput.required = true;
                }
            } else {
                currentGroup.style.display = 'block';
                areaGroup.style.display = 'block';
                currentInput.required = false;
                areaInput.required = false;
                if (nonAdiabaticCheckbox && materialTypeSelectValue !== 'conductor') {
                    nonAdiabaticCheckbox.disabled = false;
                }
                if (nonAdiabaticIADRow) {
                    nonAdiabaticIADRow.style.display = 'none';
                }
                if (nonAdiabaticIADInput) {
                    nonAdiabaticIADInput.required = false;
                    nonAdiabaticIADInput.value = '';
                }
                enforceSheathNonAd();
            }
        });
        if (!calculationModeSelect.value) {
            calculationModeSelect.value = 'current';
            calculationModeSelect.dispatchEvent(new Event('change'));
        }
    }

    // Show/hide non-adiabatic parameters
    const nonAdiabaticCheckbox = document.getElementById('calculateNonAdiabatic');
    if (nonAdiabaticCheckbox) {
        nonAdiabaticCheckbox.addEventListener('change', function() {
            const nonAdiabaticParams = document.getElementById('nonAdiabaticParams');
            const initialTempGroup = document.getElementById('initialTempGroup');
            const finalTempGroup = document.getElementById('finalTempGroup');
            const voltageGroup = document.getElementById('voltageGroup');
            const areaGroup = document.getElementById('areaGroup');
            const areaInput = document.getElementById('crossSection');
            const currentGroup = document.getElementById('currentGroup');
            const currentInput = document.getElementById('current');
            const initialTempInput = document.getElementById('initialTemp');
            const finalTempInput = document.getElementById('finalTemp');
            const voltageInput = document.getElementById('voltage');
            const calculationModeValue = document.getElementById('calculationMode')?.value;
            const nonAdiabaticIADRow = document.getElementById('nonAdiabaticIADRow');
            const nonAdiabaticIADInput = document.getElementById('nonAdiabaticIAD');
            
            if (calculationModeValue === 'nonAdiabatic' && !this.checked) {
                this.checked = true;
                return;
            }
            
            if (this.checked) {
                if (nonAdiabaticParams) nonAdiabaticParams.style.display = 'block';
                if (initialTempGroup) initialTempGroup.style.display = 'block';
                if (finalTempGroup) finalTempGroup.style.display = 'block';
                if (voltageGroup) voltageGroup.style.display = 'block';
                if (areaGroup) areaGroup.style.display = calculationModeValue === 'current' ? 'block' : 'none';
                if (currentGroup) currentGroup.style.display = calculationModeValue === 'area' ? 'block' : 'none';
                if (initialTempInput) initialTempInput.required = true;
                if (finalTempInput) finalTempInput.required = true;
                if (voltageInput) voltageInput.required = false;
                if (areaInput) areaInput.required = calculationModeValue === 'current';
                if (currentInput) currentInput.required = calculationModeValue === 'area';
                if (nonAdiabaticIADRow) {
                    nonAdiabaticIADRow.style.display = 'flex';
                }
                if (nonAdiabaticIADInput) {
                    nonAdiabaticIADInput.required = true;
                }
            } else {
                if (nonAdiabaticParams) nonAdiabaticParams.style.display = 'none';
                if (initialTempGroup) initialTempGroup.style.display = 'block';
                if (finalTempGroup) finalTempGroup.style.display = 'block';
                if (voltageGroup) voltageGroup.style.display = 'block';
                if (areaGroup) areaGroup.style.display = calculationModeValue === 'current' ? 'block' : 'none';
                if (currentGroup) currentGroup.style.display = calculationModeValue === 'area' ? 'block' : 'none';
                if (initialTempInput) initialTempInput.required = true;
                if (finalTempInput) finalTempInput.required = true;
                if (voltageInput) voltageInput.required = false;
                if (areaInput) areaInput.required = calculationModeValue === 'current';
                if (currentInput) currentInput.required = calculationModeValue === 'area';
                if (nonAdiabaticIADRow) nonAdiabaticIADRow.style.display = 'none';
                if (nonAdiabaticIADInput) {
                    nonAdiabaticIADInput.required = false;
                    nonAdiabaticIADInput.value = '';
                }
            }
        });
    }

    // Form submission handler
    const heatingForm = document.getElementById('heatingForm');
    console.log('Attaching form handler to:', heatingForm);
    if (heatingForm) {
        console.log('Form element found, attaching submit listener...');
        heatingForm.addEventListener('submit', function(e) {
            console.log('Form submit event triggered!');
            console.log('Event object:', e);
            e.preventDefault();
            
            // Check HTML5 form validity first
            if (!heatingForm.checkValidity()) {
                heatingForm.reportValidity();
                return;
            }
            
            // Add loading state with smooth animation
            const calculateBtn = document.querySelector('.calculate-btn');
            let originalBtnText = '';
            if (calculateBtn) {
                originalBtnText = calculateBtn.innerHTML;
                calculateBtn.classList.add('calculating');
                calculateBtn.disabled = true;
                calculateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Calculating...';
                
                // Reset button after calculation
                setTimeout(() => {
                    calculateBtn.classList.remove('calculating');
                    calculateBtn.disabled = false;
                    calculateBtn.innerHTML = originalBtnText;
                }, 1000);
            }
            
            // Get form values
            const materialTypeEl = document.getElementById('materialType');
            const materialType = materialTypeEl ? materialTypeEl.value : '';
            console.log('Material Type Element:', materialTypeEl, 'Value:', materialType);
            const conductorType = document.getElementById('conductorType').value;
            const sheathType = document.getElementById('sheathType').value;
            let calculationMode = document.getElementById('calculationMode')?.value || '';
            // Convert kA to A for calculations
            const currentInKA = parseFloat(document.getElementById('current').value);
            const current = !isNaN(currentInKA) ? currentInKA * 1000 : null;
            console.log('Form values:', { materialType, conductorType, current, currentInKA });
            
            // Check if materialType is empty
            if (!materialType) {
                console.error('Material type is empty!');
                alert('Please select a material type. Click "Conductor" or "Sheath / Screen" button first.');
                return;
            }
            
            // Additional validation for thickness mode with diameters
            const thicknessModeValue = document.getElementById('thicknessMode')?.value;
            if (thicknessModeValue === 'diameters') {
                const innerDiameterEl = document.getElementById('innerDiameter');
                const outerDiameterEl = document.getElementById('outerDiameter');
                
                if (!innerDiameterEl.value || innerDiameterEl.value.trim() === '') {
                    alert('Please enter inner diameter value.');
                    innerDiameterEl.focus();
                    return;
                }
                
                if (!outerDiameterEl.value || outerDiameterEl.value.trim() === '') {
                    alert('Please enter outer diameter value.');
                    outerDiameterEl.focus();
                    return;
                }
                
                const innerValue = parseFloat(innerDiameterEl.value);
                const outerValue = parseFloat(outerDiameterEl.value);
                
                if (isNaN(innerValue) || innerValue <= 0) {
                    alert('Please enter a valid inner diameter value greater than 0.');
                    innerDiameterEl.focus();
                    return;
                }
                
                if (isNaN(outerValue) || outerValue <= 0) {
                    alert('Please enter a valid outer diameter value greater than 0.');
                    outerDiameterEl.focus();
                    return;
                }
                
                if (outerValue <= innerValue) {
                    alert('Outer diameter must be greater than inner diameter.');
                    outerDiameterEl.focus();
                    return;
                }
            }
            
            // Validate thermal property fields for sheath calculations
            if (materialType === 'sheath') {
                const mediaSide2El = document.getElementById('mediaSide2');
                const sigma2El = document.getElementById('sigma2');
                const rho2El = document.getElementById('rho2');
                const mediaSide3El = document.getElementById('mediaSide3');
                const sigma3El = document.getElementById('sigma3');
                const rho3El = document.getElementById('rho3');
                
                // Validate Material Before Sheath or Screen
                if (!mediaSide2El.value || mediaSide2El.value.trim() === '') {
                    alert('Please select Material Before Sheath or Screen.');
                    mediaSide2El.focus();
                    return;
                }
                
                // Validate Volumetric Specific Heat of Media Before Screen or Sheath
                if (!sigma2El.value || sigma2El.value.trim() === '') {
                    alert('Please enter Volumetric Specific Heat of Media Before Screen or Sheath.');
                    sigma2El.focus();
                    return;
                }
                
                const sigma2Value = parseFloat(sigma2El.value);
                if (isNaN(sigma2Value) || sigma2Value <= 0) {
                    alert('Please enter a valid Volumetric Specific Heat value greater than 0.');
                    sigma2El.focus();
                    return;
                }
                
                // Validate Thermal Resistivity of Media Before Screen or Sheath
                if (!rho2El.value || rho2El.value.trim() === '') {
                    alert('Please enter Thermal Resistivity of Media Before Screen or Sheath.');
                    rho2El.focus();
                    return;
                }
                
                const rho2Value = parseFloat(rho2El.value);
                if (isNaN(rho2Value) || rho2Value <= 0) {
                    alert('Please enter a valid Thermal Resistivity value greater than 0.');
                    rho2El.focus();
                    return;
                }
                
                // Validate Material After Sheath or Screen
                if (!mediaSide3El.value || mediaSide3El.value.trim() === '') {
                    alert('Please select Material After Sheath or Screen.');
                    mediaSide3El.focus();
                    return;
                }
                
                // Validate Volumetric Specific Heat of Media After Screen or Sheath
                if (!sigma3El.value || sigma3El.value.trim() === '') {
                    alert('Please enter Volumetric Specific Heat of Media After Screen or Sheath.');
                    sigma3El.focus();
                    return;
                }
                
                const sigma3Value = parseFloat(sigma3El.value);
                if (isNaN(sigma3Value) || sigma3Value <= 0) {
                    alert('Please enter a valid Volumetric Specific Heat value greater than 0.');
                    sigma3El.focus();
                    return;
                }
                
                // Validate Thermal Resistivity of Media After Screen or Sheath
                if (!rho3El.value || rho3El.value.trim() === '') {
                    alert('Please enter Thermal Resistivity of Media After Screen or Sheath.');
                    rho3El.focus();
                    return;
                }
                
                const rho3Value = parseFloat(rho3El.value);
                if (isNaN(rho3Value) || rho3Value <= 0) {
                    alert('Please enter a valid Thermal Resistivity value greater than 0.');
                    rho3El.focus();
                    return;
                }
            }
            
            // Get area from the correct field based on material type
            const crossSectionField = materialType === 'sheath' 
                ? document.getElementById('crossSectionSheath')
                : document.getElementById('crossSection');
            console.log('Cross section field:', crossSectionField, 'value:', crossSectionField?.value);
            const areaRaw = crossSectionField ? parseFloat(crossSectionField.value) : NaN;
            const time = parseFloat(document.getElementById('time').value);
            const voltage = parseFloat(document.getElementById('voltage').value);
            
            console.log('Form submitted:', { materialType, conductorType, current, areaRaw, time, calculationMode });
            
            // Validate input ranges
            if (voltage && voltage > 400) {
                alert('Voltage cannot exceed 400 kV.');
                return;
            }
            if (voltage && voltage < 0) {
                alert('Voltage cannot be negative.');
                return;
            }
            if (time && time > 10) {
                alert('Time cannot exceed 10 seconds.');
                return;
            }
            if (time && time < 0) {
                alert('Time cannot be negative.');
                return;
            }
            if (current && current < 0) {
                alert('Current cannot be negative.');
                return;
            }
            if (current && current > 63000) {
                alert('Current cannot exceed 63 kA.');
                return;
            }
            if (areaRaw && areaRaw < 0) {
                alert('Cable area cannot be negative.');
                return;
            }
            
            const rho2Input = parseFloat(document.getElementById('rho2').value);
            const rho3InputEl = document.getElementById('rho3');
            const rho3Input = rho3InputEl ? parseFloat(rho3InputEl.value) : NaN;
            const innerDiameterInput = parseFloat(document.getElementById('innerDiameter')?.value);
            const outerDiameterInput = parseFloat(document.getElementById('outerDiameter')?.value);
            // nonAdiabaticIAD field has been removed - no longer needed
            const nonAdiabaticOnlyCurrent = null;
            
            // Temperatures from inputs (sheath is manual entry)
            const initialTemp = parseFloat(document.getElementById('initialTemp').value);
            const finalTemp = parseFloat(document.getElementById('finalTemp').value);
            
            const nonAdiabaticCheckboxEl = document.getElementById('calculateNonAdiabatic');
            const nonAdiabaticRequested = !!nonAdiabaticCheckboxEl && !!nonAdiabaticCheckboxEl.checked;

            // In sheath, calculation mode is selected by user
            const isNonAdiabaticOnlyMode = calculationMode === 'nonAdiabatic' || (!calculationMode && nonAdiabaticRequested);
            
            // Get non-adiabatic parameters (use material defaults if not provided)
            const F = parseFloat(document.getElementById('F').value);
            const delta = parseFloat(document.getElementById('delta').value);
            const sigma1 = parseFloat(document.getElementById('sigma1').value);
            const sigma2 = parseFloat(document.getElementById('sigma2').value);
            const sigma3El = document.getElementById('sigma3');
            const sigma3 = sigma3El ? parseFloat(sigma3El.value) : NaN;
            
            // Validate inputs based on material type
            // For conductors: both current and area are required
            // For sheaths: depends on calculation mode
            
            if (materialType === 'conductor') {
                console.log('Conductor validation - current:', current, 'areaRaw:', areaRaw);
                if (!current || isNaN(current)) {
                    alert('Please enter current value.');
                    return;
                }
                if (!areaRaw || isNaN(areaRaw)) {
                    alert('Please enter cable cross-sectional area.');
                    console.error('Area validation failed - areaRaw:', areaRaw);
                    return;
                }
                // For conductors, always calculate area and compare with given area
                calculationMode = 'area';
                console.log('Conductor validation passed, calculationMode set to:', calculationMode);
            } else {
                // For sheaths, validate calculation mode (but allow if thickness mode is selected)
                const thicknessModeValue = document.getElementById('thicknessMode')?.value;
                const hasThicknessMode = thicknessModeValue && (thicknessModeValue === 'thickness' || thicknessModeValue === 'diameters');
                
                // Validate diameter fields when thickness mode is set to "diameters"
                if (thicknessModeValue === 'diameters') {
                    if (isNaN(innerDiameterInput) || !innerDiameterInput) {
                        alert('Please enter inner diameter value.');
                        return;
                    }
                    if (isNaN(outerDiameterInput) || !outerDiameterInput) {
                        alert('Please enter outer diameter value.');
                        return;
                    }
                    if (outerDiameterInput <= innerDiameterInput) {
                        alert('Outer diameter must be greater than inner diameter.');
                        return;
                    }
                }
                
                if (!calculationMode && !isNonAdiabaticOnlyMode && !hasThicknessMode) {
                    alert('Please select a calculation mode or thickness calculation mode.');
                    return;
                }
                
                // If no calculation mode but has thickness mode, default to 'current' for processing
                if (!calculationMode && hasThicknessMode) {
                    calculationMode = 'current';
                }
                if (calculationMode === 'area' && (!current || isNaN(current))) {
                    alert('Please enter current for area calculation.');
                    return;
                }
            }
            
            if (isNonAdiabaticOnlyMode) {
                if (materialType !== 'sheath') {
                    alert('Non-adiabatic mode is only available for sheath materials.');
                    return;
                }
                if (!nonAdiabaticOnlyCurrent || isNaN(nonAdiabaticOnlyCurrent)) {
                    alert('Please provide the adiabatic short-circuit current (I_AD) for non-adiabatic calculations.');
                    return;
                }
            }
            
            // Determine material constants
            let materialConstants;
            let materialName;
            
            if (materialType === 'conductor') {
                // Auto-select default conductor if not chosen
                if (!conductorType) {
                    const ctSel = document.getElementById('conductorType');
                    if (ctSel) {
                        ctSel.value = 'copper';
                        ctSel.dispatchEvent(new Event('change'));
                    }
                }
                const finalConductorType = document.getElementById('conductorType').value;
                if (finalConductorType === 'aluminum') {
                    materialConstants = MATERIAL_CONSTANTS.aluminum;
                    materialName = 'Aluminum Conductor';
                } else if (finalConductorType === 'copper') {
                    materialConstants = MATERIAL_CONSTANTS.copper;
                    materialName = 'Copper Conductor';
                } else {
                    alert('Please select a conductor material type.');
                    return;
                }
                console.log('Material constants set:', { materialName, materialConstants });
            } else if (materialType === 'sheath') {
                if (!sheathType) {
                    alert('Please select a sheath or armour material.');
                    return;
                }
                materialConstants = MATERIAL_CONSTANTS[sheathType];
                if (!materialConstants) {
                    alert('Selected sheath material is not configured.');
                    return;
                }
                materialName = materialConstants.name || 'Sheath';
            } else {
                alert('Please select a material type.');
                return;
            }
            
            // Use material defaults for non-adiabatic parameters if not provided
            const finalF = isNaN(F) ? materialConstants.F : F;
            let finalDelta = isNaN(delta) ? materialConstants.delta : delta;
            if (materialType === 'sheath' && !isNaN(innerDiameterInput) && !isNaN(outerDiameterInput)) {
                const deltaFromDiameters = (outerDiameterInput - innerDiameterInput) / 2;
                if (deltaFromDiameters > 0 && isFinite(deltaFromDiameters)) {
                    finalDelta = deltaFromDiameters;
                }
            }
            const finalSigma1 = isNaN(sigma1) ? materialConstants.sigma1 : sigma1;
            const finalSigma2 = isNaN(sigma2) ? materialConstants.sigma2 : sigma2;
            const finalSigma3 = isNaN(sigma3) ? finalSigma2 : sigma3;
            const finalRho2 = isNaN(rho2Input) ? materialConstants.rho2 : rho2Input;
            const finalRho3 = isNaN(rho3Input) ? (isNaN(rho2Input) ? materialConstants.rho3 : rho2Input) : rho3Input;
            
            if (isNonAdiabaticOnlyMode && isNaN(finalRho2)) {
                alert('Thermal resistivity value (ρ₂) is required for non-adiabatic-only mode.');
                return; // In non-adiabatic-only mode we cannot proceed without ρ₂
            }
            
            // Prepare calculation parameters
            // Area is always in mm² for all calculations
            const effectiveArea = areaRaw;

            const params = {
                calculationMode,
                current: (calculationMode === 'area' || materialType === 'sheath') ? current : null,
                area: calculationMode === 'current' ? effectiveArea : null,
                givenArea: effectiveArea, // Store given area for comparison (from diameters for sheath, manual input for conductor)
                time,
                initialTemp,
                finalTemp,
                voltage: voltage || null,
                materialType,
                materialName,
                materialConstants,
                F: finalF,
                delta: finalDelta,
                sigma1: finalSigma1,
                sigma2: finalSigma2,
                sigma3: finalSigma3,
                rho2: finalRho2,
                rho3: finalRho3,
                innerDiameter: innerDiameterInput,
                outerDiameter: outerDiameterInput
            };
            
            console.log('Params before calculation:', params);
            
            let adiabaticResults;
            let nonAdiabaticResults = null;
            
            // CONDUCTOR CALCULATION - Adiabatic only
            if (materialType === 'conductor') {
                console.log('Calling calculateAdiabatic for conductor...');
                try {
                    adiabaticResults = calculateAdiabatic(params);
                    console.log('Adiabatic results for conductor:', adiabaticResults);
                } catch (error) {
                    console.error('Error in calculateAdiabatic:', error);
                    alert('Calculation error: ' + error.message);
                    return;
                }
                // Conductors do NOT calculate non-adiabatic results
            }
            // SHEATH CALCULATION - Adiabatic + Non-adiabatic
            else if (materialType === 'sheath') {
                // For sheath, we calculate area from current, so force calculationMode to 'area'
                const sheathParams = { ...params, calculationMode: 'area', current: current };
                console.log('Calling calculateAdiabatic for sheath with params:', sheathParams);
                adiabaticResults = calculateAdiabatic(sheathParams);
                console.log('Adiabatic results for sheath:', adiabaticResults);
                
                // For sheath, always calculate non-adiabatic results
                const nonAdiabaticParams = { ...sheathParams };
                nonAdiabaticParams.adiabaticResultsOverride = adiabaticResults;
                nonAdiabaticParams.calculationMode = 'nonAdiabatic';
                
                try {
                    nonAdiabaticResults = calculateNonAdiabatic(nonAdiabaticParams);
                    console.log('Non-adiabatic results for sheath:', nonAdiabaticResults);
                } catch (e) {
                    console.error('Non-adiabatic calculation failed for sheath:', e);
                    nonAdiabaticResults = null;
                }
            }
            
            // Store calculation data for export
            currentCalculationData = {
                materialName,
                materialConstants,
                adiabaticResults,
                nonAdiabaticResults,
                calculationMode,
                nonAdiabaticOnlyMode: isNonAdiabaticOnlyMode,
                inputParams: {
                    materialType,
                    materialName,
                    conductorType: conductorType || null,
                    sheathType: sheathType || null,
                    insulationType: document.getElementById('insulationType')?.value || null,
                    outerSheathType: document.getElementById('outerSheathType')?.value || null,
                    mediaSide2Material: document.getElementById('mediaSide2')?.value || null,
                    mediaSide3Material: document.getElementById('mediaSide3')?.value || null,
                    current: calculationMode === 'area' ? current : null,
                    area: calculationMode === 'current' ? effectiveArea : null,
                    time,
                    initialTemp,
                    finalTemp,
                    voltage: voltage || null,
                    calculateNonAdiabatic: nonAdiabaticRequested || isNonAdiabaticOnlyMode,
                    sigma1: finalSigma1,
                    sigma2: finalSigma2,
                    sigma3: finalSigma3,
                    rho2: finalRho2,
                    rho3: finalRho3,
                    delta: finalDelta,
                    innerDiameter: innerDiameterInput || null,
                    outerDiameter: outerDiameterInput || null,
                    nonAdiabaticOnlyCurrent: isNonAdiabaticOnlyMode ? nonAdiabaticOnlyCurrent : null
                },
                // Include conductor results if this is a sheath calculation and conductor was done before
                conductorResults: materialType === 'sheath' && conductorCalculationData ? {
                    area: conductorCalculationData.inputParams.area || conductorCalculationData.adiabaticResults.S_AD,
                    material: conductorCalculationData.inputParams.conductorType,
                    I_AD: conductorCalculationData.adiabaticResults.I_AD
                } : null
            };
            
            // If this is a conductor calculation, save it for later use in sheath calculations
            if (materialType === 'conductor') {
                conductorCalculationData = currentCalculationData;
            }
            
            // Check if we should show the combined PDF popup
            if (typeof checkAndShowCombinedPDFPopup === 'function') {
                checkAndShowCombinedPDFPopup();
            }
            
            // Display results with animation
            console.log('About to display results...');
            setTimeout(() => {
                try {
                    console.log('Calling displayResults with:', { materialName, adiabaticResults, calculationMode });
                    displayResults(materialName, materialConstants, adiabaticResults, nonAdiabaticResults, calculationMode, params);
                    console.log('displayResults called successfully');
                } catch (error) {
                    console.error('Error in displayResults:', error);
                    alert('Error displaying results: ' + error.message);
                }
                
                // Remove loading state
                if (calculateBtn) {
                    calculateBtn.classList.remove('calculating');
                    calculateBtn.disabled = false;
                    calculateBtn.innerHTML = originalBtnText;
                }
            }, 500); // Small delay for smooth transition
        });
    }

    
}

/**
 * Display calculation results
 * All values shown are CALCULATED using the formulas, not constants
 */
function displayResults(materialName, materialConstants, adiabaticResults, nonAdiabaticResults, calculationMode, params) {
    console.log('displayResults called with:', { materialName, adiabaticResults, calculationMode, params });
    
    const resultsCard = document.getElementById('results');
    const highlightGrid = document.getElementById('resultsHighlights');
    const resultDetails = document.getElementById('resultDetails');
    const nonAdiabaticHeading = document.getElementById('nonAdiabaticHeading');
    const adiabaticHeading = document.getElementById('adiabaticHeading');
    const nonAdiabaticDetails = document.getElementById('nonAdiabaticDetails');
    const logTerm = Math.log((params.finalTemp + materialConstants.beta) / (params.initialTemp + materialConstants.beta));
    const suggestedArea = getSuggestedStandardArea(adiabaticResults.S_AD);
    const suggestedNonAdArea = nonAdiabaticResults && isFinite(nonAdiabaticResults.S_non)
        ? getSuggestedStandardArea(nonAdiabaticResults.S_non)
        : null;
    const timeSeconds = params.time ?? params?.inputParams?.time ?? 0;
    const voltage = params.voltage || currentCalculationData?.inputParams?.voltage;
    const isSheath = params.materialType === 'sheath' || currentCalculationData?.inputParams?.materialType === 'sheath';
    const adiabaticCurrentDisplay = adiabaticResults.I_AD && isFinite(adiabaticResults.I_AD)
        ? `${(adiabaticResults.I_AD / 1000).toFixed(3)} kA`
        : '—';
    const adiabaticAreaDisplay = adiabaticResults.S_AD && isFinite(adiabaticResults.S_AD)
        ? formatArea(adiabaticResults.S_AD)
        : '—';
    const suggestedAreaDisplay = suggestedArea ? formatArea(suggestedArea) : '—';
    const kDisplay = adiabaticResults.K ? `${adiabaticResults.K} A/mm²·√s` : '—';
    const betaDisplay = typeof adiabaticResults.beta === 'number' ? `${adiabaticResults.beta}` : '—';

    if (highlightGrid) {
        // Don't show S² for sheath calculations
        const sSquaredDisplay = null;
        const highlightData = [
            {
                icon: 'fas fa-bolt',
                title: isSheath ? 'Sheath Adiabatic Results' : 'Adiabatic Current',
                value: adiabaticCurrentDisplay,
                subtext: 'Fault withstand capability'
            },
            {
                icon: 'fas fa-border-all',
                title: isSheath ? 'Required Sheath Area' : 'Required Adiabatic Area',
                value: adiabaticAreaDisplay,
                subtext: 'Minimum required area'
            },
            ...(sSquaredDisplay ? [{
                icon: 'fas fa-square-full',
                title: 'S² (Sheath)',
                value: sSquaredDisplay,
                subtext: 'From I²t = K²S² ln((θ_f+β)/(θ_i+β))'
            }] : []),

            {
                icon: 'fas fa-magnet',
                title: 'K Constant',
                value: kDisplay,
                subtext: 'Material constant'
            },
            {
                icon: 'fas fa-temperature-high',
                title: 'β Constant',
                value: betaDisplay,
                subtext: 'Thermal coefficient'
            }
        ];
        if (nonAdiabaticResults) {
            highlightData.push(
                {
                    icon: 'fas fa-bolt-auto',
                    title: isSheath ? 'Permissible Current' : 'Permissible Current',
                    value: nonAdiabaticResults.I_perm && isFinite(nonAdiabaticResults.I_perm)
                        ? `${(nonAdiabaticResults.I_perm / 1000).toFixed(2)} kA`
                        : '—',
                    subtext: 'Non-adiabatic limit'
                },
                {
                    icon: 'fas fa-draw-polygon',
                    title: isSheath ? 'Sheath Non-Adiabatic Area' : 'S_non',
                    value: nonAdiabaticResults.S_non && isFinite(nonAdiabaticResults.S_non)
                        ? `${nonAdiabaticResults.S_non.toFixed(2)} mm²`
                        : '—',
                    subtext: isSheath ? 'Sheath non-adiabatic cross-sectional area' : 'Non-adiabatic area'
                }
            );

        }

        highlightGrid.innerHTML = highlightData.map(data => `
            <div class="highlight-card">
                <i class="${data.icon}"></i>
                <h4>${data.title}</h4>
                <div class="value">${data.value}</div>
                <p>${data.subtext}</p>
            </div>
        `).join('');
    }

    if (resultDetails) {
        const isConductor = params.materialType === 'conductor' || currentCalculationData?.inputParams?.materialType === 'conductor';
        const adiabaticTitle = isConductor ? 'Conductor Calculation Summary' : 'Sheath Calculation Summary';
        const nonAdTitle = 'Non-Adiabatic Results';
        
        // Update main results heading
        const resultsMainHeading = document.getElementById('resultsMainHeading');
        if (resultsMainHeading) {
            resultsMainHeading.textContent = adiabaticTitle;
        }
        
        if (adiabaticHeading) {
            adiabaticHeading.style.display = 'none'; // Hide the section heading
        }
        const adAnsI = adiabaticResults.I_AD && isFinite(adiabaticResults.I_AD)
            ? `${(adiabaticResults.I_AD / 1000).toFixed(3)} kA`
            : '—';
        const adAnsS = adiabaticResults.S_AD && isFinite(adiabaticResults.S_AD)
            ? formatArea(adiabaticResults.S_AD)
            : '—';
        const adAnsSuggested = suggestedArea ? formatArea(suggestedArea) : '—';
        const adAnsS2 = (isSheath && adiabaticResults.S_AD && isFinite(adiabaticResults.S_AD))
            ? `${(adiabaticResults.S_AD ** 2).toFixed(0)} (mm²)²`
            : null;
        const nonAdAnsI = nonAdiabaticResults && nonAdiabaticResults.I_perm && isFinite(nonAdiabaticResults.I_perm)
            ? `${(nonAdiabaticResults.I_perm / 1000).toFixed(3)} kA`
            : '—';
        const nonAdAnsS = nonAdiabaticResults && nonAdiabaticResults.S_non && isFinite(nonAdiabaticResults.S_non)
            ? `${nonAdiabaticResults.S_non.toFixed(2)} mm²`
            : '—';
        const nonAdAnsSuggested = suggestedNonAdArea ? `${suggestedNonAdArea.toFixed(2)} mm²` : '—';
        const nonAdAnsEps = nonAdiabaticResults && nonAdiabaticResults.epsilon
            ? nonAdiabaticResults.epsilon.toFixed(4)
            : '—';
        const nonAdAnsM = nonAdiabaticResults && nonAdiabaticResults.M
            ? nonAdiabaticResults.M.toFixed(4)
            : '—';

        // For conductors only, add comparison message (not for sheath - sheath uses non-adiabatic comparison)
        let comparisonMessage = '';
        if (!isSheath && (params.givenArea || params.area) && adiabaticResults.S_AD) {
            const givenArea = params.givenArea || params.area;
            const calculatedArea = adiabaticResults.S_AD;
            const areaType = 'Cable';
            if (givenArea >= calculatedArea) {
                comparisonMessage = `
                    <div class="detail-card" style="background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%); border: 2px solid #28a745;">
                        <h3><i class="fas fa-check-circle" style="color: #28a745;"></i> ${areaType} Size Assessment</h3>
                        <p style="font-size: 1.1rem; color: #155724; font-weight: 600; margin: 0.5rem 0;">
                            ✓ ${areaType} size is sufficient for the required area.
                        </p>
                        <ul class="formula-desc" style="color: #155724;">
                            <li><strong>Given Area:</strong> ${formatArea(givenArea)}</li>
                            <li><strong>Required Area:</strong> ${formatArea(calculatedArea)}</li>
                            <li><strong>Safety Margin:</strong> ${formatArea(givenArea - calculatedArea)} (${((givenArea - calculatedArea) / calculatedArea * 100).toFixed(1)}%)</li>
                        </ul>
                    </div>
                `;
            } else {
                comparisonMessage = `
                    <div class="detail-card" style="background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%); border: 2px solid #dc3545;">
                        <h3><i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i> ${areaType} Size Assessment</h3>
                        <p style="font-size: 1.1rem; color: #721c24; font-weight: 600; margin: 0.5rem 0;">
                            ⚠ The ${areaType.toLowerCase()} area is below the required minimum. Pick the next size.
                        </p>
                        <ul class="formula-desc" style="color: #721c24;">
                            <li><strong>Given Area:</strong> ${formatArea(givenArea)}</li>
                            <li><strong>Required Area:</strong> ${formatArea(calculatedArea)}</li>
                            <li><strong>Shortfall:</strong> ${formatArea(calculatedArea - givenArea)} (${((calculatedArea - givenArea) / calculatedArea * 100).toFixed(1)}%)</li>
                        </ul>
                    </div>
                `;
            }
        }

        resultDetails.innerHTML = `
            ${comparisonMessage}
            ${!isSheath ? `
            <div class="detail-card">
                <h3><i class="fas fa-check-double"></i> Adiabatic Results</h3>
                <ul class="formula-desc">
                    <li><strong>Adiabatic Current</strong> – ${adAnsI}</li>
                    <li><strong>Adiabatic Area</strong> – ${adAnsS}</li>
                    <li><strong>K Constant</strong> – ${kDisplay}</li>
                    <li><strong>β Constant</strong> – ${betaDisplay}</li>
                </ul>
            </div>
            ` : ''}
            ${nonAdiabaticResults && isSheath ? `
            ${params.givenArea && nonAdiabaticResults.S_non ? (() => {
                const givenArea = params.givenArea;
                const requiredArea = nonAdiabaticResults.S_non;
                if (givenArea >= requiredArea) {
                    return `
                    <div class="detail-card" style="background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%); border: 2px solid #28a745;">
                        <h3><i class="fas fa-check-circle" style="color: #28a745;"></i> Sheath Size Assessment</h3>
                        <p style="font-size: 1.1rem; color: #155724; font-weight: 600; margin: 0.5rem 0;">
                            ✓ Sheath size is sufficient for the required area.
                        </p>
                        <ul class="formula-desc" style="color: #155724;">
                            <li><strong>Given Area:</strong> ${formatArea(givenArea)}</li>
                            <li><strong>Required Area:</strong> ${formatArea(requiredArea)}</li>
                            <li><strong>Safety Margin:</strong> ${formatArea(givenArea - requiredArea)} (${((givenArea - requiredArea) / requiredArea * 100).toFixed(1)}%)</li>
                        </ul>
                    </div>
                    `;
                } else {
                    return `
                    <div class="detail-card" style="background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%); border: 2px solid #dc3545;">
                        <h3><i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i> Sheath Size Assessment</h3>
                        <p style="font-size: 1.1rem; color: #721c24; font-weight: 600; margin: 0.5rem 0;">
                            ⚠ The sheath area is below the required minimum. Pick the next size.
                        </p>
                        <ul class="formula-desc" style="color: #721c24;">
                            <li><strong>Given Area:</strong> ${formatArea(givenArea)}</li>
                            <li><strong>Required Area:</strong> ${formatArea(requiredArea)}</li>
                            <li><strong>Shortfall:</strong> ${formatArea(requiredArea - givenArea)} (${((requiredArea - givenArea) / requiredArea * 100).toFixed(1)}%)</li>
                        </ul>
                    </div>
                    `;
                }
            })() : ''}
            <div class="detail-card">
                <h3><i class="fas fa-check-double"></i> Non-Adiabatic Results</h3>
                <ul class="formula-desc">
                    <li><strong>Permissible Current</strong> – ${nonAdAnsI}</li>
                    <li><strong>Sheath Non-Adiabatic Cross-Sectional Area</strong> – ${nonAdAnsS}</li>
                    <li><strong>ε</strong> – ${nonAdAnsEps}</li>
                    <li><strong>M</strong> – ${nonAdAnsM}</li>
                </ul>
            </div>
            ` : ''}
            <div class="detail-card">
                <h3><i class="fas fa-equals"></i> Current Formula</h3>
                <p class="formula">I_AD = K · S · √(ln((θ_f + β)/(θ_i + β)) / t)</p>
                <ul class="formula-desc">
                    <li><strong>K</strong> – Material constant from IEC 949 (A/mm²·√s)</li>
                    <li><strong>S</strong> – Cross-sectional area of the conductor (mm²)</li>
                    <li><strong>θ_f</strong> – Final conductor temperature (°C)</li>
                    <li><strong>θ_i</strong> – Initial conductor temperature (°C)</li>
                    <li><strong>β</strong> – Temperature coefficient for the material</li>
                </ul>
            </div>
            <div class="detail-card">
                <h3><i class="fas fa-square"></i> Area Formula</h3>
                <p class="formula">S_AD = (I · √t) / (K · √ln((θ_f + β)/(θ_i + β)))</p>
                <ul class="formula-desc">
                    <li><strong>I</strong> – Fault current to be withstood (A)</li>
                    <li><strong>K</strong> – Material constant (A/mm²·√s)</li>
                    <li><strong>t</strong> – Fault clearing time (s)</li>
                    <li><strong>θ_f</strong> – Final allowable conductor temperature during the fault (°C)</li>
                    <li><strong>θ_i</strong> – Initial conductor temperature immediately before the event (°C)</li>
                    <li><strong>β</strong> – Material coefficient relating resistivity to temperature</li>
                </ul>
            </div>
        `;
    }

    if (nonAdiabaticHeading && nonAdiabaticDetails) {
        // Hide this section as we're showing non-adiabatic results inline for sheath
        if (nonAdiabaticResults && !isSheath) {
            nonAdiabaticHeading.style.display = 'block';
            nonAdiabaticDetails.style.display = 'block';
            const epsilonDisplay = nonAdiabaticResults.epsilon ? nonAdiabaticResults.epsilon.toFixed(4) : '—';
            const mDisplay = nonAdiabaticResults.M ? nonAdiabaticResults.M.toFixed(4) : '—';
            const iPermDisplay = nonAdiabaticResults.I_perm && isFinite(nonAdiabaticResults.I_perm)
                ? `${(nonAdiabaticResults.I_perm / 1000).toFixed(3)} kA`
                : '—';
            const sNonDisplay = nonAdiabaticResults.S_non && isFinite(nonAdiabaticResults.S_non)
                ? `${nonAdiabaticResults.S_non.toFixed(2)} mm²`
                : '—';
            const deltaDisplay = nonAdiabaticResults.delta && isFinite(nonAdiabaticResults.delta)
                ? `${nonAdiabaticResults.delta.toFixed(2)} mm`
                : '—';
            const initialNonAdTempDisplay = (params.initialTemp ?? currentCalculationData?.inputParams?.initialTemp) ?? 80;
            nonAdiabaticDetails.innerHTML = `
                <div class="detail-card">
                    <h3><i class="fas fa-wave-square"></i> Non-Adiabatic Factors</h3>
                    <ul class="formula-desc">
                        <li><strong>M</strong> – ${mDisplay}</li>
                        <li><strong>ε</strong> – ${epsilonDisplay}</li>
                        <li><strong>Fault Time</strong> – ${timeSeconds}s</li>
                        <li><strong>Thickness (δ)</strong> – ${deltaDisplay}</li>
                        <li><strong>Initial Temperature (Non-Adiabatic)</strong> – ${initialNonAdTempDisplay} °C</li>
                    </ul>
                </div>
                <div class="detail-card">
                    <h3><i class="fas fa-function"></i> Permissible Current Formula</h3>
                    <p class="formula">I_perm = ε × I_AD</p>
                </div>
                <div class="detail-card">
                    <h3><i class="fas fa-check-circle"></i> Permissible Values</h3>
                    <ul class="formula-desc">
                        <li><strong>Permissible Current</strong> – ${iPermDisplay}</li>
                        <li><strong>Non-Adiabatic Area</strong> – ${sNonDisplay}</li>
                    </ul>
                </div>
            `;
        } else {
            nonAdiabaticHeading.style.display = 'none';
            nonAdiabaticDetails.style.display = 'none';
            nonAdiabaticDetails.innerHTML = '';
        }
    }

    const summaryData = buildResultSummary(adiabaticResults, suggestedArea, nonAdiabaticResults, params);
    if (currentCalculationData) {
        currentCalculationData.summary = summaryData;
    }

    resultsCard.style.display = 'block';
    resultsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}


// Build suitability data for export (no DOM writes)
function computeSuitabilityData(calculationMode, params, adiabaticResults, nonAdiabaticResults) {
    let isSuitable = false;
    let message = '';
    let recommendation = '';
    let safetyMarginPct = null;
    
    if (calculationMode === 'current') {
        const providedArea = params.area;
        const maxCurrent = nonAdiabaticResults ? nonAdiabaticResults.I_perm : adiabaticResults.I_AD;
        const requiredCurrentInput = document.getElementById('current')?.value;
        const requiredCurrent = requiredCurrentInput ? parseFloat(requiredCurrentInput) * 1000 : null; // Convert kA to A
        if (requiredCurrent !== null && !isNaN(requiredCurrent)) {
            if (maxCurrent >= requiredCurrent) {
                isSuitable = true;
                safetyMarginPct = ((maxCurrent - requiredCurrent) / requiredCurrent * 100);
                message = 'Cable is SUITABLE';
                recommendation = `Cable with ${providedArea?.toFixed ? providedArea.toFixed(2) : providedArea} mm² can handle ${(maxCurrent / 1000).toFixed(2)} kA, exceeding the required ${(requiredCurrent / 1000).toFixed(2)} kA. Safety margin: ${safetyMarginPct.toFixed(2)}%`;
            } else {
                isSuitable = false;
                safetyMarginPct = -((requiredCurrent - maxCurrent) / requiredCurrent * 100);
                message = 'Cable is NOT SUITABLE';
                recommendation = `Cable can only handle ${(maxCurrent / 1000).toFixed(2)} kA, but ${(requiredCurrent / 1000).toFixed(2)} kA is required. Deficit: ${Math.abs(safetyMarginPct).toFixed(2)}%. Please select a larger cross-sectional area.`;
            }
        } else {
            message = 'Cable Capability';
            recommendation = `Cable can handle up to ${(maxCurrent / 1000).toFixed(2)} kA`;
        }
    } else if (calculationMode === 'area') {
        const providedCurrent = params.current;
        const requiredArea = nonAdiabaticResults ? nonAdiabaticResults.S_non : adiabaticResults.S_AD;
        const providedAreaInput = document.getElementById('crossSection')?.value;
        const providedArea = providedAreaInput ? parseFloat(providedAreaInput) : null;
        if (providedArea !== null && !isNaN(providedArea)) {
            if (providedArea >= requiredArea) {
                isSuitable = true;
                safetyMarginPct = ((providedArea - requiredArea) / requiredArea * 100);
                message = 'Cable size is sufficient for the required area';
                recommendation = `Cable area ${providedArea.toFixed(2)} mm² ≥ Required area ${requiredArea.toFixed(2)} mm²`;
            } else {
                isSuitable = false;
                safetyMarginPct = -((requiredArea - providedArea) / requiredArea * 100);
                message = 'Cable undersized';
                recommendation = `Please choose the next available size. Cable area ${providedArea.toFixed(2)} mm² < Required area ${requiredArea.toFixed(2)} mm²`;
            }
        } else {
            message = 'Calculated Area';
            recommendation = `Required area: ${requiredArea.toFixed(2)} mm² (Enter cable area for comparison)`;
        }
    } else if (calculationMode === 'nonAdiabatic') {
        const permissible = nonAdiabaticResults?.I_perm;
        isSuitable = false;
        message = 'Non-Adiabatic Result';
        recommendation = permissible
            ? `Permissible current: ${(permissible / 1000).toFixed(2)} kA`
            : 'Permissible current unavailable.';
    }
    return { isSuitable, message, recommendation, safetyMarginPct };
}

function buildResultSummary(adiabaticResults, suggestedArea, nonAdiabaticResults = null, params = null) {
    const summary = {};
    
    // Add voltage if available
    if (params && params.voltage) {
        summary['Voltage Grade'] = `${params.voltage} kV`;
    }
    
    summary['Adiabatic Area Required'] = formatArea(adiabaticResults.S_AD);
    summary['Suggested Standard Size'] = suggestedArea ? formatArea(suggestedArea) : '—';
    summary['Adiabatic Current (I_AD)'] = `${(adiabaticResults.I_AD / 1000).toFixed(2)} kA`;
    
    if (nonAdiabaticResults) {
        summary['Permissible Current (I_perm)'] = nonAdiabaticResults.I_perm && isFinite(nonAdiabaticResults.I_perm)
            ? `${(nonAdiabaticResults.I_perm / 1000).toFixed(2)} kA`
            : '—';
        summary['Non-Adiabatic Area (S_non)'] = nonAdiabaticResults.S_non && isFinite(nonAdiabaticResults.S_non)
            ? `${nonAdiabaticResults.S_non.toFixed(2)} mm²`
            : '—';
        const suggestedNonAd = nonAdiabaticResults.S_non && isFinite(nonAdiabaticResults.S_non)
            ? getSuggestedStandardArea(nonAdiabaticResults.S_non)
            : null;
        summary['Suggested Non-Adiabatic Size'] = suggestedNonAd ? formatArea(suggestedNonAd) : '—';
    }
    return summary;
}

// Removed interactive panel helpers (not needed in simplified view)

function formatNumber(value, decimals = 0) {
    if (value === null || value === undefined || isNaN(value)) {
        return '—';
    }
    return Number(value).toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

function formatArea(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '—';
    }
    // Always display area in mm² for both conductors and sheaths
    return `${formatNumber(value, 2)} mm²`;
}

function formatCurrent(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '—';
    }
    return `${formatNumber(value, 0)} A`;
}

function getSuggestedStandardArea(area) {
    if (area === null || area === undefined || isNaN(area)) {
        return null;
    }
    const roundedArea = STANDARD_CONDUCTOR_AREAS.find(size => size >= area);
    if (roundedArea) {
        return roundedArea;
    }
    // Fallback: round up to nearest 50 mm²
    return Math.ceil(area / 50) * 50;
}

function csvEscape(value) {
    const str = value === undefined || value === null ? '' : String(value);
    const needsQuotes = /[",\n]/.test(str);
    const escaped = str.replace(/"/g, '""');
    return needsQuotes ? `"${escaped}"` : escaped;
}

/**
 * Export results to CSV
 */
function exportToCSV() {
    if (!currentCalculationData) {
        alert('No calculation data available to export.');
        return;
    }
    
    const data = currentCalculationData;
    let csvContent = 'Heating Calculation Results\n';
    csvContent += 'Generated: ' + new Date().toLocaleString() + '\n\n';
    
    // Material Information
    csvContent += 'Material Information\n';
    csvContent += 'Material,' + csvEscape(data.materialName) + '\n';
    csvContent += 'Constant K (IEC 949),' + csvEscape(`${data.materialConstants.K} A/mm²·√s`) + '\n';
    csvContent += 'Beta (β),' + csvEscape(data.materialConstants.beta) + '\n';
    csvContent += 'Sigma 1 (σ₁),' + csvEscape(`${data.materialConstants.sigma1.toExponential(2)} W/m·K`) + '\n';
    csvContent += 'Calculation Mode,' + csvEscape(data.calculationMode === 'current' ? 'Calculate Current (Given Area)' : 'Calculate Area (Given Current)') + '\n\n';
    
    // Input Parameters
    csvContent += 'Input Parameters\n';
    csvContent += 'Time (s),' + csvEscape(data.inputParams.time) + '\n';
    csvContent += 'Initial Temperature (°C),' + csvEscape('90 (Fixed)') + '\n';
    csvContent += 'Final Temperature (°C),' + csvEscape('250 (Fixed)') + '\n';
    if (data.inputParams.current) csvContent += 'Current (A),' + csvEscape(data.inputParams.current) + '\n';
    if (data.inputParams.area) csvContent += 'Area (mm²),' + csvEscape(data.inputParams.area) + '\n';
    if (data.inputParams.voltage) csvContent += 'Voltage (kV),' + csvEscape(data.inputParams.voltage) + '\n';
    if (data.inputParams.nonAdiabaticOnlyCurrent) {
        csvContent += 'Adiabatic Current Input (I_AD),' + csvEscape(`${(data.inputParams.nonAdiabaticOnlyCurrent / 1000).toFixed(2)} kA`) + '\n';
    }
    csvContent += '\n';
    
    // Adiabatic Results
    csvContent += 'Step A: Adiabatic Results\n';
    csvContent += 'Adiabatic Current (I_AD),' + csvEscape(`${(data.adiabaticResults.I_AD / 1000).toFixed(2)} kA`) + '\n';
    csvContent += 'Adiabatic Area (S_AD),' + csvEscape(`${data.adiabaticResults.S_AD.toFixed(2)} mm²`) + '\n';
    csvContent += '\n';
    
    // Non-Adiabatic Results
    if (data.nonAdiabaticResults) {
        csvContent += 'Step B & C: Non-Adiabatic Results\n';
        csvContent += 'Factor M,' + csvEscape(data.nonAdiabaticResults.M.toFixed(4)) + '\n';
        csvContent += 'Non-Adiabatic Factor (ε),' + csvEscape(data.nonAdiabaticResults.epsilon.toFixed(4)) + '\n';
        csvContent += 'Non-Adiabatic Short-Circuit Current (I_perm),' + csvEscape(`${(data.nonAdiabaticResults.I_perm / 1000).toFixed(2)} kA`) + '\n';
        const sNonValue = data.nonAdiabaticResults.S_non && isFinite(data.nonAdiabaticResults.S_non)
            ? `${data.nonAdiabaticResults.S_non.toFixed(2)} mm²`
            : '—';
        csvContent += 'Non-Adiabatic Area (S_non),' + csvEscape(sNonValue) + '\n';
    }
    
    // Summary object
    if (data.summary) {
        csvContent += '\nResult Snapshot\n';
        Object.entries(data.summary).forEach(([key, value]) => {
            csvContent += `${key},${value}\n`;
        });
    }
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `heating_calculation_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Export results to PDF
 * Professional format matching IEC 60949 template
 */
function exportToPDF() {
    if (!currentCalculationData) {
        alert('No calculation data available to export.');
        return;
    }
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const data = currentCalculationData;

        const margin = 15;
        const line = 6;
        const pageH = doc.internal.pageSize.getHeight();
        const pageW = doc.internal.pageSize.getWidth();
        const usableW = pageW - margin * 2;
        let yPos = margin;
        
        const isConductor = data.inputParams.materialType === 'conductor';
        const isSheath = data.inputParams.materialType === 'sheath';

        // Function to add logo at the top
        const addLogo = async () => {
            try {
                const logoImg = document.getElementById('companyLogo');
                if (logoImg && logoImg.src) {
                    // Try to load the logo image
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    
                    return new Promise((resolve) => {
                        img.onload = () => {
                            try {
                                // Convert image to base64
                                const canvas = document.createElement('canvas');
                                const ctx = canvas.getContext('2d');
                                canvas.width = img.width;
                                canvas.height = img.height;
                                ctx.drawImage(img, 0, 0);
                                
                                const imgData = canvas.toDataURL('image/png');
                                const logoWidth = 40;
                                const logoHeight = (img.height / img.width) * logoWidth;
                                
                                doc.addImage(imgData, 'PNG', margin, margin - 5, logoWidth, logoHeight);
                                yPos = margin + logoHeight + 5;
                                resolve();
                            } catch (e) {
                                // If image loading fails, add text logo
                                doc.setFontSize(10);
                                doc.setTextColor(59, 130, 246); // Medium blue
                                doc.setFont(undefined, 'bold');
                                doc.text('Balfour Beatty', margin, margin + 5);
                                yPos = margin + 10;
                                resolve();
                            }
                        };
                        
                        img.onerror = () => {
                            // Fallback to text logo
                            doc.setFontSize(10);
                            doc.setTextColor(59, 130, 246); // Medium blue
                            doc.setFont(undefined, 'bold');
                            doc.text('Balfour Beatty', margin, margin + 5);
                            yPos = margin + 10;
                            resolve();
                        };
                        
                        img.src = logoImg.src;
                    });
                } else {
                    // No logo element, add text logo
                    doc.setFontSize(10);
                    doc.setTextColor(59, 130, 246); // Medium blue
                    doc.setFont(undefined, 'bold');
                    doc.text('Balfour Beatty', margin, margin + 5);
                    yPos = margin + 10;
                    return Promise.resolve();
                }
            } catch (e) {
                // Fallback to text logo
                doc.setFontSize(10);
                doc.setTextColor(59, 130, 246); // Medium blue
                doc.setFont(undefined, 'bold');
                doc.text('Balfour Beatty', margin, margin + 5);
                yPos = margin + 10;
                return Promise.resolve();
            }
        };

        const ensureSpace = (advance = line) => {
            if (yPos + advance > pageH - margin) {
                doc.addPage();
                yPos = margin;
            }
        };
        const addTitle = (text) => {
            doc.setFontSize(16);
            doc.setFont(undefined, 'bold');
            doc.text(text, margin, yPos);
            doc.setFont(undefined, 'normal');
            yPos += line * 1.6;
        };
        const addSection = (title) => {
            ensureSpace(line * 2);
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text(title, margin, yPos);
            doc.setFont(undefined, 'normal');
            yPos += line + 1;
        };
        const addRows = (rows) => {
            doc.setFontSize(10);
            rows.forEach(([label, value]) => {
                const val = value === undefined || value === null ? '—' : String(value);
                const wrapped = doc.splitTextToSize(val, usableW - 60);
                ensureSpace(line * (Array.isArray(wrapped) ? wrapped.length : 1));
                doc.setTextColor(90);
                doc.text(label + ':', margin, yPos);
                doc.setTextColor(20);
                doc.text(wrapped, margin + 55, yPos);
                yPos += line * (Array.isArray(wrapped) ? wrapped.length : 1);
            });
            doc.setTextColor(20);
        };

        // Add logo first, then continue with rest of PDF
        addLogo().then(() => {
            // Add a line separator after logo
            doc.setDrawColor(200, 200, 200);
            doc.line(margin, yPos + 2, pageW - margin, yPos + 2);
            yPos += 5;

            // Title + generated date
            addTitle('Heating Calculation Results');
            doc.setFontSize(10);
            addRows([['Generated', new Date().toLocaleString()]]);
            yPos += 2;

            // Material info
            addSection('Material Information');
            addRows([
                ['Material', data.materialName],
                ['Constant K (IEC 949)', `${data.materialConstants.K} A/mm²·√s`],
                ['Beta (β)', data.materialConstants.beta],
                ['Sigma 1 (σ₁)', `${data.materialConstants.sigma1.toExponential(2)} W/m·K`],
                ['Calculation Mode', data.calculationMode === 'current' ? 'Calculate Current (Given Area)' : 'Calculate Area (Given Current)']
            ]);
            yPos += 2;

            // Inputs
            addSection('Input Parameters');
            const inputRows = [
                ['Time', `${data.inputParams.time} s`],
                ['Initial Temperature', `90 °C (Fixed)`],
                ['Final Temperature', `250 °C (Fixed)`]
            ];
            if (data.inputParams.current) inputRows.push(['Current', `${(data.inputParams.current / 1000).toFixed(2)} kA`]);
            if (data.inputParams.area) inputRows.push(['Area', `${data.inputParams.area} mm²`]);
            if (data.inputParams.voltage) inputRows.push(['Voltage', `${data.inputParams.voltage} kV`]);
            if (data.inputParams.nonAdiabaticOnlyCurrent) {
                inputRows.push(['Adiabatic Current Input (I_AD)', `${(data.inputParams.nonAdiabaticOnlyCurrent / 1000).toFixed(2)} kA`]);
            }
            addRows(inputRows);
            yPos += 2;

            // Step A
            addSection('Step A: Adiabatic Results');
            addRows([
                ['Adiabatic Current (I_AD)', `${(data.adiabaticResults.I_AD / 1000).toFixed(2)} kA`],
                ['Adiabatic Area (S_AD)', `${data.adiabaticResults.S_AD.toFixed(2)} mm²`]
            ]);
            yPos += 2;

            // Step B & C
            if (data.nonAdiabaticResults) {
                addSection('Step B & C: Non-Adiabatic Results');
                addRows([
                    ['Factor M', data.nonAdiabaticResults.M.toFixed(4)],
                    ['Non-Adiabatic Factor (ε)', data.nonAdiabaticResults.epsilon.toFixed(4)],
                    ['Permissible Current (I_perm)', `${(data.nonAdiabaticResults.I_perm / 1000).toFixed(2)} kA`],
                    ['Non-Adiabatic Area (S_non)', data.nonAdiabaticResults.S_non && isFinite(data.nonAdiabaticResults.S_non) ? `${data.nonAdiabaticResults.S_non.toFixed(2)} mm²` : '—']
                ]);
                yPos += 2;
            }

            // Key Results (single-column to avoid collisions)
            addSection('Key Results');
            const kpiRows = [
                ['Adiabatic Area', `${data.adiabaticResults.S_AD.toFixed(2)} mm²`],
                ['I_AD', `${(data.adiabaticResults.I_AD / 1000).toFixed(2)} kA`]
            ];
            if (data.nonAdiabaticResults) {
                kpiRows.push(['ε', `${data.nonAdiabaticResults.epsilon.toFixed(2)}`]);
                kpiRows.push(['S_non', data.nonAdiabaticResults.S_non && isFinite(data.nonAdiabaticResults.S_non) ? `${data.nonAdiabaticResults.S_non.toFixed(2)} mm²` : '—']);
                kpiRows.push(['I_perm', `${(data.nonAdiabaticResults.I_perm / 1000).toFixed(2)} kA`]);
            }
            addRows(kpiRows);
            yPos += 2;

            // Standards & Assumptions header in PDF as well
            addSection('Standards & Assumptions');
            addRows([
                ['Factor F', data.inputParams.F ?? data.materialConstants.F ?? '—'],
                ['Delta (δ)', data.inputParams.delta ?? data.materialConstants.delta ?? '—'],
                ['Sigma 1 (σ₁)', (data.inputParams.sigma1 ?? data.materialConstants.sigma1)?.toExponential ? (data.inputParams.sigma1 ?? data.materialConstants.sigma1).toExponential(2) + ' W/m·K' : (data.inputParams.sigma1 ?? data.materialConstants.sigma1)],
                ['Sigma 2 (σ₂)', data.inputParams.sigma2 ?? data.materialConstants.sigma2 ?? '—'],
                ['Sigma 3 (σ₃)', data.inputParams.sigma3 ?? data.materialConstants.sigma3 ?? '—'],
                ['ε Applied', data.nonAdiabaticResults ? 'Yes' : 'No']
            ]);
            yPos += 2;

            // Suitability Verdict
            const suit = computeSuitabilityData(data.calculationMode, data.inputParams, data.adiabaticResults, data.nonAdiabaticResults);
            addSection('Suitability Verdict');
            addRows([
                ['Status', suit.message],
                ['Details', suit.recommendation],
                ['Safety Margin', suit.safetyMarginPct === null || suit.safetyMarginPct === undefined ? '—' : `${suit.safetyMarginPct.toFixed(2)} %`]
            ]);
            yPos += 2;

            // Result Snapshot
            if (data.summary) {
                addSection('Result Snapshot');
                doc.setFontSize(9);
                const pairs = Object.entries(data.summary).map(([k, v]) => `${k}: ${v}`);
                const wrapped = pairs.flatMap(line => doc.splitTextToSize(line, usableW));
                wrapped.forEach(w => {
                    ensureSpace(line);
                    doc.text(w, margin, yPos);
                    yPos += line;
                });
            }

            doc.save(`heating_calculation_${new Date().getTime()}.pdf`);
        }).catch(() => {
            // If logo loading fails completely, just continue without it
            alert('Error loading logo for PDF. Generating PDF without logo.');
        });
    } catch (e) {
        alert('Error generating PDF. Please ensure jsPDF library is loaded.');
        console.error(e);
    }
}

 

/**
 * Reset form
 */
function resetForm() {
    document.getElementById('heatingForm').reset();
    const materialTypeGroup = document.getElementById('materialTypeGroup');
    const materialTypeSelect = document.getElementById('materialType');
    if (materialTypeGroup) materialTypeGroup.style.display = 'block';
    if (materialTypeSelect) {
        materialTypeSelect.required = true;
        materialTypeSelect.value = '';
    }
    document.getElementById('conductorTypeGroup').style.display = 'block'; // Keep visible
    document.getElementById('conductorType').required = true; // Keep required
    const sheathTypeGroup = document.getElementById('sheathTypeGroup');
    const sheathType = document.getElementById('sheathType');
    if (sheathTypeGroup) sheathTypeGroup.style.display = 'none';
    if (sheathType) {
        sheathType.required = false;
        sheathType.value = '';
    }
    const nonAdiabaticParams = document.getElementById('nonAdiabaticParams');
    if (nonAdiabaticParams) nonAdiabaticParams.style.display = 'none';
    const initialTempGroup = document.getElementById('initialTempGroup');
    const finalTempGroup = document.getElementById('finalTempGroup');
    const voltageGroup = document.getElementById('voltageGroup');
    if (initialTempGroup) initialTempGroup.style.display = 'block';
    if (finalTempGroup) finalTempGroup.style.display = 'block';
    if (voltageGroup) voltageGroup.style.display = 'block';
    const nonAdiabaticIADRow = document.getElementById('nonAdiabaticIADRow');
    const nonAdiabaticIADInput = document.getElementById('nonAdiabaticIAD');
    if (nonAdiabaticIADRow) nonAdiabaticIADRow.style.display = 'none';
    if (nonAdiabaticIADInput) {
        nonAdiabaticIADInput.value = '';
        nonAdiabaticIADInput.required = false;
    }
    document.getElementById('results').style.display = 'none';
    
    // Keep temperature fields fixed
    const initialTempInput = document.getElementById('initialTemp');
    const finalTempInput = document.getElementById('finalTemp');
    const nonAdiabaticCheckbox = document.getElementById('calculateNonAdiabatic');
    if (initialTempInput) {
        initialTempInput.value = 90;
        initialTempInput.disabled = true;
    }
    const initialTempHintReset = document.getElementById('initialTempHint');
    if (initialTempHintReset) initialTempHintReset.textContent = 'Fixed value for conductors';
    if (finalTempInput) {
        finalTempInput.value = 250;
        finalTempInput.disabled = true;
    }
    if (nonAdiabaticCheckbox) {
        nonAdiabaticCheckbox.disabled = false;
        nonAdiabaticCheckbox.checked = false;
    }
    
    // Clear voltage field
    const voltageInput = document.getElementById('voltage');
    if (voltageInput) voltageInput.value = '';
    
    // Reset calculation mode visibility
    const currentGroup = document.getElementById('currentGroup');
    const areaGroup = document.getElementById('areaGroup');
    if (currentGroup) currentGroup.style.display = 'block';
    if (areaGroup) areaGroup.style.display = 'block';
    
    currentCalculationData = null;
}
    const attachInfoToggle = (btnId, hintId) => {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        btn.addEventListener('click', function() {
            const hint = document.getElementById(hintId);
            if (hint) {
                hint.style.display = hint.style.display === 'none' ? 'block' : 'none';
            }
        });
    };

    attachInfoToggle('currentInfo', 'currentHint');
    attachInfoToggle('areaInfo', 'areaHint');
    attachInfoToggle('initialTempInfo', 'initialTempHint');
    attachInfoToggle('finalTempInfo', 'finalTempHint');
    attachInfoToggle('FInfo', 'FHint');
    attachInfoToggle('deltaInfo', 'deltaHint');
    attachInfoToggle('sigma1MaterialInfo', 'sigma1MaterialHint');
    attachInfoToggle('sigma1Info', 'sigma1Hint');
    attachInfoToggle('sigma2Info', 'sigma2Hint');
    attachInfoToggle('sigma3Info', 'sigma3Hint');
    attachInfoToggle('rho2Info', 'rho2Hint');
    attachInfoToggle('rho3Info', 'rho3Hint');
    attachInfoToggle('mediaSide3Info', 'mediaSide3Hint');

// Function to hide calculator and restore home page scrolling behavior
function hideCalculator() {
    const calculatorSection = document.getElementById('calculatorSection');
    const resultsCard = document.getElementById('results');
    
    if (calculatorSection) calculatorSection.style.display = 'none';
    if (resultsCard) resultsCard.style.display = 'none';
    
    // Remove calculator-active classes to restore static home page
    document.body.classList.remove('calculator-active');
    const homePage = document.getElementById('home');
    if (homePage) {
        homePage.classList.remove('calculator-active');
    }
}

// Reset form function
function resetForm() {
    const heatingForm = document.getElementById('heatingForm');
    if (heatingForm) {
        heatingForm.reset();
    }
    
    // Hide results
    const resultsCard = document.getElementById('results');
    if (resultsCard) {
        resultsCard.style.display = 'none';
    }
    
    // Reset material type selection
    const materialTypeSelect = document.getElementById('materialType');
    if (materialTypeSelect) {
        materialTypeSelect.value = '';
        materialTypeSelect.dispatchEvent(new Event('change'));
    }
    
    // Hide calculator and restore home page behavior
    hideCalculator();
}

// Make resetForm available globally
window.resetForm = resetForm;

// Add click handler to home navigation to hide calculator
document.addEventListener('DOMContentLoaded', function() {
    const homeNavLink = document.querySelector('a[data-page="home"]');
    if (homeNavLink) {
        homeNavLink.addEventListener('click', function() {
            // Small delay to ensure page switching happens first
            setTimeout(hideCalculator, 100);
        });
    }
});

// Function to validate diameter inputs
function validateDiameters() {
    const innerDiameterInput = document.getElementById('innerDiameter');
    const outerDiameterInput = document.getElementById('outerDiameter');
    
    if (!innerDiameterInput || !outerDiameterInput) {
        return true; // If fields don't exist, validation passes
    }
    
    const inner = parseFloat(innerDiameterInput.value);
    const outer = parseFloat(outerDiameterInput.value);
    
    // Check if both values are present and outer > inner
    if (!isNaN(inner) && !isNaN(outer)) {
        if (outer <= inner) {
            showToast('Outer diameter must be greater than inner diameter', 'error');
            return false;
        }
    }
    
    return true;
}

// Make validateDiameters available globally for form validation
window.validateDiameters = validateDiameters; 
   // Button handlers for conductor and sheath
    const openConductorBtn = document.getElementById('openConductor');
    const openSheathBtn = document.getElementById('openSheath');
    const calculatorSection = document.getElementById('calculatorSection');
    const materialTypeSelect = document.getElementById('materialType');
    const materialTypeGroup = document.getElementById('materialTypeGroup');
    const conductorType = document.getElementById('conductorType');
    const initialTempInput = document.getElementById('initialTemp');

    if (openConductorBtn) {
        openConductorBtn.addEventListener('click', function() {
            // Hide previous results
            const resultsCard = document.getElementById('results');
            if (resultsCard) resultsCard.style.display = 'none';
            
            // Show calculator section immediately
            if (calculatorSection) calculatorSection.style.display = 'block';
            
            // Add calculator-active class to enable scrolling
            document.body.classList.add('calculator-active');
            document.getElementById('home').classList.add('calculator-active');
            
            // Set material type to conductor
            if (materialTypeSelect) {
                materialTypeSelect.value = 'conductor';
                materialTypeSelect.dispatchEvent(new Event('change'));
            }
            if (materialTypeGroup) materialTypeGroup.style.display = 'none';
            if (materialTypeSelect) materialTypeSelect.required = false;
            
            // Enable conductor type selection
            if (conductorType) {
                conductorType.disabled = false;
                conductorType.style.backgroundColor = '';
                conductorType.style.cursor = '';
                conductorType.required = true;
            }
            
            // Set conductor initial temperature to 90°C (readonly)
            if (initialTempInput) {
                initialTempInput.value = '90';
                initialTempInput.readOnly = true;
                initialTempInput.disabled = true;
                initialTempInput.style.backgroundColor = '#f3f4f6';
                initialTempInput.style.cursor = 'not-allowed';
            }
            
            // Scroll to calculator
            setTimeout(() => {
                calculatorSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        });
    }

    if (openSheathBtn) {
        openSheathBtn.addEventListener('click', function() {
            // Hide previous results
            const resultsCard = document.getElementById('results');
            if (resultsCard) resultsCard.style.display = 'none';
            
            // Show calculator section immediately
            if (calculatorSection) calculatorSection.style.display = 'block';
            
            // Add calculator-active class to enable scrolling
            document.body.classList.add('calculator-active');
            document.getElementById('home').classList.add('calculator-active');
            
            // Set material type to sheath
            if (materialTypeSelect) {
                materialTypeSelect.value = 'sheath';
                materialTypeSelect.dispatchEvent(new Event('change'));
            }
            if (materialTypeGroup) materialTypeGroup.style.display = 'none';
            if (materialTypeSelect) materialTypeSelect.required = false;
            
            // Set sheath initial temperature to 80°C (editable)
            if (initialTempInput) {
                initialTempInput.value = '80';
                initialTempInput.readOnly = false;
                initialTempInput.disabled = false;
                initialTempInput.style.backgroundColor = '';
                initialTempInput.style.cursor = '';
            }
            
            // Scroll to calculator
            setTimeout(() => {
                calculatorSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        });
    }   
 // Function to calculate thickness and cross-sectional area from diameters
    function calculateThicknessFromDiameters() {
        const calculatedThicknessInput = document.getElementById('calculatedThickness');
        const crossSectionSheathInput = document.getElementById('crossSectionSheath');
        const materialTypeSelect = document.getElementById('materialType');
        const innerDiameterInput = document.getElementById('innerDiameter');
        const outerDiameterInput = document.getElementById('outerDiameter');
        const deltaInput = document.getElementById('delta');
        
        if (innerDiameterInput && outerDiameterInput && calculatedThicknessInput) {
            const inner = parseFloat(innerDiameterInput.value);
            const outer = parseFloat(outerDiameterInput.value);
            
            // Check if inner >= outer
            if (!isNaN(inner) && !isNaN(outer) && inner >= outer) {
                // Add red border
                innerDiameterInput.style.borderColor = '#ef4444';
                outerDiameterInput.style.borderColor = '#ef4444';
                calculatedThicknessInput.style.borderColor = '#ef4444';
                
                // Clear the calculated values
                calculatedThicknessInput.value = '';
                if (deltaInput) deltaInput.value = '';
                if (crossSectionSheathInput) crossSectionSheathInput.value = '';
                
                // Hide the thickness and cross-sectional area fields (entire containers)
                const thicknessContainer = calculatedThicknessInput.closest('.form-group');
                if (thicknessContainer) thicknessContainer.style.display = 'none';
                const areaGroupSheath = document.getElementById('areaGroupSheath');
                if (areaGroupSheath) areaGroupSheath.style.display = 'none';
                
                // Show popup message
                showToast('Outer diameter must be greater than inner diameter', 'error');
                
                return; // Stop calculation
            } else {
                // Remove red border if valid
                innerDiameterInput.style.borderColor = '';
                outerDiameterInput.style.borderColor = '';
                calculatedThicknessInput.style.borderColor = '';
                
                // Show the thickness and cross-sectional area fields (entire containers)
                const thicknessContainer = calculatedThicknessInput.closest('.form-group');
                if (thicknessContainer) thicknessContainer.style.display = 'flex';
                
                const areaGroupSheath = document.getElementById('areaGroupSheath');
                if (areaGroupSheath && materialTypeSelect && materialTypeSelect.value === 'sheath') {
                    areaGroupSheath.style.display = 'flex';
                }
            }
            
            if (!isNaN(inner) && !isNaN(outer) && outer > inner) {
                const thickness = (outer - inner) / 2;
                calculatedThicknessInput.value = thickness.toFixed(3);
                // Also update the delta input for calculations
                if (deltaInput) {
                    deltaInput.value = thickness.toFixed(3);
                }
                
                // Calculate cross-sectional area for sheath: A = π/4 * (Do² - Di²)
                if (crossSectionSheathInput && materialTypeSelect && materialTypeSelect.value === 'sheath') {
                    const area = (Math.PI / 4) * (Math.pow(outer, 2) - Math.pow(inner, 2));
                    crossSectionSheathInput.value = area.toFixed(3);
                }
            } else {
                calculatedThicknessInput.value = '';
                if (deltaInput) {
                    deltaInput.value = '';
                }
                if (crossSectionSheathInput && materialTypeSelect && materialTypeSelect.value === 'sheath') {
                    crossSectionSheathInput.value = '';
                }
            }
        }
    }

    // Add event listeners for diameter inputs if they exist
    const innerDiameterInput = document.getElementById('innerDiameter');
    const outerDiameterInput = document.getElementById('outerDiameter');
    
    if (innerDiameterInput) {
        innerDiameterInput.addEventListener('input', calculateThicknessFromDiameters);
    }
    
    if (outerDiameterInput) {
        outerDiameterInput.addEventListener('input', calculateThicknessFromDiameters);
    }