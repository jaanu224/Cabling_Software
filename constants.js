// Material constants for heating calculations
// Based on IEC 949 Table I: Material Constants
const MATERIAL_CONSTANTS = {
    aluminum: {
        K: 148, // Constant for adiabatic calculation (A/mm²·√s) - IEC 949 Table I
        beta: 228, // Temperature coefficient - IEC 949 Table I
        sigma1: 2.5e6, // Thermal conductivity factor (W/m·K) - IEC 949 Table I
        rho20: 2.8264e-8, // Resistivity at 20°C (Ω·m) - IEC 949 Table I
        F: 1.0, // Factor for non-adiabatic calculation (default, can be overridden)
        delta: 1.0, // Delta factor (default, can be overridden)
        sigma2: 0.5, // Thermal conductivity factor 2 (default, can be overridden)
        sigma3: 0.5, // Thermal conductivity factor 3 (default, can be overridden)
        name: "Aluminum"
    },
    copper: {
        K: 226, // Constant for adiabatic calculation (A/mm²·√s) - IEC 949 Table I
        beta: 234.5, // Temperature coefficient - IEC 949 Table I
        sigma1: 3.45e6, // Thermal conductivity factor (W/m·K) - IEC 949 Table I
        rho20: 1.7241e-8, // Resistivity at 20°C (Ω·m) - IEC 949 Table I
        F: 1.0, // Factor for non-adiabatic calculation (default, can be overridden)
        delta: 1.0, // Delta factor (default, can be overridden)
        sigma2: 0.5, // Thermal conductivity factor 2 (default, can be overridden)
        sigma3: 0.5, // Thermal conductivity factor 3 (default, can be overridden)
        name: "Copper"
    },
    lead: {
        K: 41, // Constant for adiabatic calculation (A/mm²·√s) - IEC 949 Table I
        beta: 230, // Temperature coefficient - IEC 949 Table I
        sigma1: 1.45e6, // Thermal conductivity factor (W/m·K) - IEC 949 Table I
        rho20: 21.4e-8, // Resistivity at 20°C (Ω·m) - IEC 949 Table I
        F: 1.0, // Factor for non-adiabatic calculation (default, can be overridden)
        delta: 1.0, // Delta factor (default, can be overridden)
        sigma2: 0.5, // Thermal conductivity factor 2 (default, can be overridden)
        sigma3: 0.5, // Thermal conductivity factor 3 (default, can be overridden)
        name: "Lead"
    },
    sheathLead: {
        K: 41, // A·s½/mm² - IEC 949 Table I
        beta: 230, // K - IEC 949 Table I
        sigma1: 1.45e6, // J/K·m³ - IEC 949 Table I (volumetric specific heat)
        rho20: 21.4e-8, // Ω·m - IEC 949 Table I
        F: 1.0,
        delta: 1.0,
        sigma2: 2.4e6, // Typical for PE/XLPE insulation (J/K·m³)
        sigma3: 2.4e6, // Typical for PE/XLPE insulation (J/K·m³)
        rho2: 3.5, // Typical thermal resistivity for PE/XLPE (K·m/W)
        rho3: 3.5, // Typical thermal resistivity for PE/XLPE (K·m/W)
        finalTemp: 250,
        name: "Lead or Lead Alloy"
    },
    sheathSteel: {
        K: 78, // A·s½/mm² - IEC 949 Table I
        beta: 202, // K - IEC 949 Table I
        sigma1: 3.8e6, // J/K·m³ - IEC 949 Table I (volumetric specific heat)
        rho20: 13.8e-8, // Ω·m - IEC 949 Table I
        F: 1.0,
        delta: 1.0,
        sigma2: 2.4e6, // Typical for PE/XLPE insulation (J/K·m³)
        sigma3: 2.4e6, // Typical for PE/XLPE insulation (J/K·m³)
        rho2: 3.5, // Typical thermal resistivity for PE/XLPE (K·m/W)
        rho3: 3.5, // Typical thermal resistivity for PE/XLPE (K·m/W)
        finalTemp: 250,
        name: "Steel"
    },
    sheathBronze: {
        K: 180, // A·s½/mm² - IEC 949 Table I
        beta: 313, // K - IEC 949 Table I
        sigma1: 3.4e6, // J/K·m³ - IEC 949 Table I (volumetric specific heat)
        rho20: 13.8e-8, // Ω·m - IEC 949 Table I
        F: 1.0,
        delta: 1.0,
        sigma2: 2.4e6, // Typical for PE/XLPE insulation (J/K·m³)
        sigma3: 2.4e6, // Typical for PE/XLPE insulation (J/K·m³)
        rho2: 3.5, // Typical thermal resistivity for PE/XLPE (K·m/W)
        rho3: 3.5, // Typical thermal resistivity for PE/XLPE (K·m/W)
        finalTemp: 250,
        name: "Bronze"
    },
    sheathAluminum: {
        K: 148, // A·s½/mm² - IEC 949 Table I
        beta: 228, // K - IEC 949 Table I
        sigma1: 2.5e6, // J/K·m³ - IEC 949 Table I (volumetric specific heat)
        rho20: 2.84e-8, // Ω·m - IEC 949 Table I
        F: 1.0,
        delta: 1.0,
        sigma2: 2.4e6, // Typical for PE/XLPE insulation (J/K·m³)
        sigma3: 2.4e6, // Typical for PE/XLPE insulation (J/K·m³)
        rho2: 3.5, // Typical thermal resistivity for PE/XLPE (K·m/W)
        rho3: 3.5, // Typical thermal resistivity for PE/XLPE (K·m/W)
        finalTemp: 250,
        name: "Aluminum"
    }
};

// Thermal constants of materials (IEC 949 Reference Table)
// Used for non-adiabatic calculations: ρ (thermal resistivity) and σ (volumetric specific heat)
const THERMAL_CONSTANTS = {
    // Insulating materials
    'PE': {
        rho: 3.5, // K.m/W
        sigma: 2.4e6 // J/K.m³
    },
    'XLPE': {
        rho: 3.5, // K.m/W
        sigma: 2.4e6 // J/K.m³
    },
    'PVC_3kV': {
        rho: 5.0, // K.m/W (up to and including 3 kV)
        sigma: 1.7e6 // J/K.m³
    },
    'PVC_gt3kV': {
        rho: 6.0, // K.m/W (greater than 3 kV)
        sigma: 1.7e6 // J/K.m³
    },
    'EPR_3kV': {
        rho: 3.5, // K.m/W (up to and including 3 kV)
        sigma: 2.0e6 // J/K.m³
    },
    'EPR_gt3kV': {
        rho: 5.0, // K.m/W (greater than 3 kV)
        sigma: 2.0e6 // J/K.m³
    },
    'Paper_solid': {
        rho: 6.0, // K.m/W
        sigma: 2.0e6 // J/K.m³
    },
    'Paper_oilfilled': {
        rho: 5.0, // K.m/W
        sigma: 2.0e6 // J/K.m³
    },
    'Oil': {
        rho: 7.0, // K.m/W
        sigma: 1.7e6 // J/K.m³
    },
    'ButylRubber': {
        rho: 5.0, // K.m/W
        sigma: 2.0e6 // J/K.m³
    },
    'NaturalRubber': {
        rho: 5.0, // K.m/W
        sigma: 2.0e6 // J/K.m³
    },
    // Protective coverings
    'PVC_covering_35kV': {
        rho: 5.0, // K.m/W (up to and including 35 kV)
        sigma: 1.7e6 // J/K.m³
    },
    'PVC_covering_gt35kV': {
        rho: 6.0, // K.m/W (greater than 35 kV)
        sigma: 1.7e6 // J/K.m³
    },
    'PVC_bitumen_corrugated': {
        rho: 6.0, // K.m/W
        sigma: 1.7e6 // J/K.m³
    },
    'PE_covering': {
        rho: 3.5, // K.m/W
        sigma: 2.4e6 // J/K.m³
    },
    'JuteFibrous': {
        rho: 6.0, // K.m/W
        sigma: 2.0e6 // J/K.m³
    },
    'RubberSandwich': {
        rho: 6.0, // K.m/W
        sigma: 2.0e6 // J/K.m³
    },
    'Polychloroprene': {
        rho: 5.5, // K.m/W
        sigma: 2.0e6 // J/K.m³
    },
    // Other components
    'SemiConducting_XLPE_PE': {
        rho: 2.5, // K.m/W
        sigma: 2.4e6 // J/K.m³
    },
    'SemiConducting_EPR': {
        rho: 3.5, // K.m/W
        sigma: 2.1e6 // J/K.m³
    }
};

// Default values
const DEFAULT_VALUES = {
    ambientTemp: 25, // °C
    initialTemp: 25, // °C
    finalTemp: 90, // °C (typical maximum operating temperature)
    F: 1.0, // Non-adiabatic factor F
    delta: 1.0, // Delta factor (thickness in mm)
    sigma1: 1.0, // Volumetric specific heat of screen/sheath/armour (J/K.m³)
    sigma2: 2.4e6, // Volumetric specific heat of media side 2 (J/K.m³) - default PE/XLPE
    sigma3: 2.4e6, // Volumetric specific heat of media side 3 (J/K.m³) - default PE/XLPE
    rho2: 3.5, // Thermal resistivity of media side 2 (K.m/W) - default PE/XLPE
    rho3: 3.5 // Thermal resistivity of media side 3 (K.m/W) - default PE/XLPE
};

