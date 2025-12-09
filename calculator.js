// Heating calculation functions based on standard formulas
// Step A: Adiabatic Current or Area
// Step B: Non-Adiabatic Factor (ε)
// Step C: Final Permissible Current or Area

/**
 * Step A: Calculate Adiabatic Current (I_AD)
 * Formula: I_AD = K · S · √(ln((θ_f + β)/(θ_i + β))/t)
 * @param {number} K - Material constant
 * @param {number} S - Cross-sectional area in mm²
 * @param {number} theta_f - Final temperature in °C
 * @param {number} theta_i - Initial temperature in °C
 * @param {number} beta - Temperature coefficient
 * @param {number} t - Time in seconds
 * @returns {number} Adiabatic current in Amperes
 */
function calculateAdiabaticCurrent(K, S, theta_f, theta_i, beta, t) {
    const numerator = theta_f + beta;
    const denominator = theta_i + beta;
    const logTerm = Math.log(numerator / denominator);
    const sqrtTerm = Math.sqrt(logTerm / t);
    return K * S * sqrtTerm;
}

/**
 * Step A: Calculate Adiabatic Area (S_AD)
 * Formula: S = (I · √t)/(K · √(ln((θ_f + β)/(θ_i + β))))
 * @param {number} I - Current in Amperes
 * @param {number} K - Material constant
 * @param {number} theta_f - Final temperature in °C
 * @param {number} theta_i - Initial temperature in °C
 * @param {number} beta - Temperature coefficient
 * @param {number} t - Time in seconds
 * @returns {number} Adiabatic area in mm²
 */
function calculateAdiabaticArea(I, K, theta_f, theta_i, beta, t) {
    const numerator = theta_f + beta;
    const denominator = theta_i + beta;
    const logTerm = Math.log(numerator / denominator);
    const sqrtLogTerm = Math.sqrt(logTerm);
    const sqrtT = Math.sqrt(t);
    return (I * sqrtT) / (K * sqrtLogTerm);
}

/**
 * Step B: Calculate Non-Adiabatic Factor M
 * Formula: M = ( (√(σ₂ / ρ₂)) + (√(σ₃ / ρ₃)) ) / (2 * σ₁ * δ * 10⁻³) * F
 * Where:
 * - σ₁ = volumetric specific heat of the screen, sheath or armour (J/K.m³)
 * - σ₂, σ₃ = volumetric specific heat of media either side (J/K.m³)
 * - ρ₂, ρ₃ = thermal resistivity of the media either side (K.m/W)
 * - δ = thickness of screen, sheath or armour (mm)
 * - F = factor F
 * @param {number} F - Factor F
 * @param {number} delta - Thickness of screen, sheath or armour (mm)
 * @param {number} sigma1 - Volumetric specific heat of screen/sheath/armour (J/K.m³)
 * @param {number} sigma2 - Volumetric specific heat of media side 2 (J/K.m³)
 * @param {number} sigma3 - Volumetric specific heat of media side 3 (J/K.m³)
 * @param {number} rho2 - Thermal resistivity of media side 2 (K.m/W)
 * @param {number} rho3 - Thermal resistivity of media side 3 (K.m/W)
 * @returns {number} Non-adiabatic factor M (s⁻¹/²)
 */
function calculateFactorM(F, delta, sigma1, sigma2, sigma3, rho2, rho3) {
    // Calculate √(σ₂ / ρ₂) and √(σ₃ / ρ₃)
    const sqrtSigma2Rho2 = Math.sqrt(sigma2 / rho2);
    const sqrtSigma3Rho3 = Math.sqrt(sigma3 / rho3);
    
    // Sum of the square root terms
    const numerator = sqrtSigma2Rho2 + sqrtSigma3Rho3;
    
    // Denominator: 2 * σ₁ * δ * 10⁻³
    const denominator = 2 * sigma1 * delta * 1e-3;
    
    // Final formula: M = (numerator / denominator) * F
    return (numerator / denominator) * F;
}

/**
 * Calculate required thickness (δ) from target M value
 * Rearranged formula: δ = ( (√(σ₂ / ρ₂)) + (√(σ₃ / ρ₃)) ) * F / (2 * σ₁ * M * 10⁻³)
 * @param {number} F - Factor F
 * @param {number} M - Target non-adiabatic factor M (s⁻¹/²)
 * @param {number} sigma1 - Volumetric specific heat of screen/sheath/armour (J/K.m³)
 * @param {number} sigma2 - Volumetric specific heat of media side 2 (J/K.m³)
 * @param {number} sigma3 - Volumetric specific heat of media side 3 (J/K.m³)
 * @param {number} rho2 - Thermal resistivity of media side 2 (K.m/W)
 * @param {number} rho3 - Thermal resistivity of media side 3 (K.m/W)
 * @returns {number} Required thickness δ (mm)
 */
function calculateThicknessFromM(F, M, sigma1, sigma2, sigma3, rho2, rho3) {
    // Validate inputs
    if (isNaN(F) || isNaN(M) || isNaN(sigma1) || isNaN(sigma2) || isNaN(sigma3) || isNaN(rho2) || isNaN(rho3)) {
        console.error('Invalid inputs for calculateThicknessFromM:', { F, M, sigma1, sigma2, sigma3, rho2, rho3 });
        return NaN;
    }
    
    if (M <= 0 || sigma1 <= 0 || rho2 <= 0 || rho3 <= 0) {
        console.error('Invalid values (must be positive):', { M, sigma1, rho2, rho3 });
        return NaN;
    }
    
    // Calculate √(σ₂ / ρ₂) and √(σ₃ / ρ₃)
    const sqrtSigma2Rho2 = Math.sqrt(sigma2 / rho2);
    const sqrtSigma3Rho3 = Math.sqrt(sigma3 / rho3);
    
    // Sum of the square root terms
    const numerator = (sqrtSigma2Rho2 + sqrtSigma3Rho3) * F;
    
    // Denominator: 2 * σ₁ * M * 10⁻³
    const denominator = 2 * sigma1 * M * 1e-3;
    
    if (denominator === 0) {
        console.error('Division by zero in calculateThicknessFromM');
        return NaN;
    }
    
    // Final formula: δ = numerator / denominator
    const result = numerator / denominator;
    
    if (isNaN(result) || !isFinite(result) || result <= 0) {
        console.error('Invalid thickness result:', result);
    }
    
    return result;
}

/**
 * Calculate M from target epsilon value
 * Solves the cubic equation: ε = 1 + 0.61 M√t - 0.069 (M√t)² + 0.0043 (M√t)³
 * Rearranged: 0.0043 (M√t)³ - 0.069 (M√t)² + 0.61 (M√t) + (1 - ε) = 0
 * Uses numerical method (Newton-Raphson) to solve for M√t, then M = (M√t) / √t
 * @param {number} epsilon - Target non-adiabatic factor ε
 * @param {number} t - Time in seconds
 * @returns {number} Non-adiabatic factor M (s⁻¹/²)
 */
function calculateMFromEpsilon(epsilon, t) {
    // We need to solve: 0.0043 x³ - 0.069 x² + 0.61 x + (1 - ε) = 0 where x = M√t
    // Using Newton-Raphson method
    const targetEpsilon = epsilon;
    
    // Validate inputs
    if (isNaN(targetEpsilon) || isNaN(t) || t <= 0) {
        console.error('Invalid inputs for calculateMFromEpsilon:', { epsilon: targetEpsilon, t });
        return NaN;
    }
    
    let x = 1.0; // Initial guess for M√t
    const tolerance = 1e-6;
    const maxIterations = 100;
    
    for (let i = 0; i < maxIterations; i++) {
        // f(x) = 0.0043 x³ - 0.069 x² + 0.61 x + (1 - ε)
        const fx = 0.0043 * Math.pow(x, 3) - 0.069 * Math.pow(x, 2) + 0.61 * x + (1 - targetEpsilon);
        
        // f'(x) = 0.0129 x² - 0.138 x + 0.61
        const fpx = 0.0129 * Math.pow(x, 2) - 0.138 * x + 0.61;
        
        if (Math.abs(fpx) < tolerance) {
            // Try a different initial guess if derivative is too small
            x = 0.5;
            continue;
        }
        
        const xNew = x - fx / fpx;
        
        // Prevent negative values
        if (xNew < 0) {
            x = 0.1;
            continue;
        }
        
        if (Math.abs(xNew - x) < tolerance) {
            x = xNew;
            break;
        }
        
        x = xNew;
    }
    
    // M = x / √t
    const result = x / Math.sqrt(t);
    
    if (isNaN(result) || !isFinite(result)) {
        console.error('Failed to calculate M from epsilon:', { epsilon: targetEpsilon, t, x });
    }
    
    return result;
}

/**
 * Step B: Calculate Non-Adiabatic Factor ε
 * Formula: ε = 1 + 0.61 M√t - 0.069 (M√t)² + 0.0043 (M√t)³
 * @param {number} M - Factor M
 * @param {number} t - Time in seconds
 * @returns {number} Non-adiabatic factor ε
 */
function calculateEpsilon(M, t) {
    const MsqrtT = M * Math.sqrt(t);
    const term1 = 0.61 * MsqrtT;
    const term2 = 0.069 * Math.pow(MsqrtT, 2);
    const term3 = 0.0043 * Math.pow(MsqrtT, 3);
    return 1 + term1 - term2 + term3;
}

/**
 * Step C: Calculate Final Permissible Current (I_perm)
 * Formula: I_perm = ε · I_AD
 * @param {number} epsilon - Non-adiabatic factor ε
 * @param {number} I_AD - Adiabatic current in Amperes
 * @returns {number} Permissible current in Amperes
 */
function calculatePermissibleCurrent(epsilon, I_AD) {
    return epsilon * I_AD;
}

/**
 * Step C: Calculate Non-Adiabatic Area (S_non)
 * Formula: S_non = S_AD × ε
 * Since I = ε × I_AD, and for the same permissible current, the area relationship is S_non = S_AD × ε
 * @param {number} S_AD - Adiabatic area in mm²
 * @param {number} epsilon - Non-adiabatic factor ε
 * @returns {number} Non-adiabatic area in mm²
 */
function calculateNonAdiabaticArea(S_AD, epsilon) {
    return S_AD * epsilon;
}

/**
 * Main calculation function for adiabatic heating
 * Supports both current and area calculations
 */
function calculateAdiabatic(params) {
    const { 
        calculationMode, // 'current' or 'area'
        current, 
        area, 
        time, 
        initialTemp, 
        finalTemp, 
        materialConstants 
    } = params;
    
    const K = materialConstants.K;
    const beta = materialConstants.beta;
    const theta_i = initialTemp;
    const theta_f = finalTemp;
    const t = time;
    
    let I_AD, S_AD;
    
    if (calculationMode === 'current') {
        // Calculate adiabatic current given area
        S_AD = area;
        I_AD = calculateAdiabaticCurrent(K, S_AD, theta_f, theta_i, beta, t);
    } else {
        // Calculate adiabatic area given current
        I_AD = current;
        S_AD = calculateAdiabaticArea(I_AD, K, theta_f, theta_i, beta, t);
    }
    
    return {
        I_AD: I_AD,
        S_AD: S_AD,
        K: K,
        beta: beta
    };
}

/**
 * Main calculation function for non-adiabatic heating
 * Calculates the non-adiabatic factor and final permissible values
 */
function calculateNonAdiabatic(params) {
    const {
        calculationMode,
        current,
        area,
        time,
        materialConstants,
        F,
        delta,
        sigma1,
        sigma2,
        sigma3,
        rho2,
        rho3,
        calculateThickness,
        targetEpsilon,
        adiabaticResultsOverride
    } = params;
    
    let adiabaticResults = adiabaticResultsOverride || null;
    
    if (!adiabaticResults) {
        adiabaticResults = calculateAdiabatic(params);
    }
    
    if (!adiabaticResults || isNaN(adiabaticResults.I_AD)) {
        throw new Error('Adiabatic current is required for non-adiabatic calculations.');
    }
    
    let M, epsilon, calculatedDelta = delta;
    
    // If we need to calculate thickness, we need to work backwards from target epsilon
    if (calculateThickness && targetEpsilon && !isNaN(targetEpsilon)) {
        try {
            // Calculate M from target epsilon
            M = calculateMFromEpsilon(targetEpsilon, time);
            
            if (isNaN(M) || !isFinite(M)) {
                console.error('Failed to calculate M from epsilon:', { targetEpsilon, time });
                throw new Error('Failed to calculate M from target epsilon');
            }
            
            epsilon = targetEpsilon;
            // Calculate required thickness from M
            calculatedDelta = calculateThicknessFromM(F, M, sigma1, sigma2, sigma3, rho2, rho3);
            
            if (isNaN(calculatedDelta) || !isFinite(calculatedDelta)) {
                console.error('Failed to calculate thickness:', { F, M, sigma1, sigma2, sigma3, rho2, rho3 });
                throw new Error('Failed to calculate thickness');
            }
        } catch (error) {
            console.error('Error in thickness calculation:', error);
            // Fall back to normal calculation
            M = calculateFactorM(F, delta, sigma1, sigma2, sigma3, rho2, rho3);
            epsilon = calculateEpsilon(M, time);
            calculatedDelta = delta;
        }
    } else {
        // Normal calculation: use provided delta to calculate M and epsilon
        if (isNaN(delta) || delta <= 0) {
            console.error('Invalid delta value:', delta);
            throw new Error('Invalid thickness (delta) value');
        }
        M = calculateFactorM(F, delta, sigma1, sigma2, sigma3, rho2, rho3);
        epsilon = calculateEpsilon(M, time);
    }
    
    // Step C: Calculate final permissible values
    let I_perm, S_non;
    
    if (calculationMode === 'current') {
        // Calculate permissible current
        I_perm = calculatePermissibleCurrent(epsilon, adiabaticResults.I_AD);
        S_non = adiabaticResults.S_AD; // Area remains the same
    } else if (calculationMode === 'area') {
        // Calculate non-adiabatic area
        S_non = calculateNonAdiabaticArea(adiabaticResults.S_AD, epsilon);
        I_perm = current; // Current remains the same
    } else if (calculationMode === 'nonAdiabatic') {
        I_perm = calculatePermissibleCurrent(epsilon, adiabaticResults.I_AD);
        S_non = Number.isFinite(adiabaticResults.S_AD)
            ? calculateNonAdiabaticArea(adiabaticResults.S_AD, epsilon)
            : null;
    }
    
    if (S_non !== null && (isNaN(S_non) || !isFinite(S_non))) {
        S_non = null;
    }
    
    return {
        I_AD: adiabaticResults.I_AD,
        S_AD: adiabaticResults.S_AD,
        M: M,
        epsilon: epsilon,
        I_perm: I_perm,
        S_non: S_non,
        delta: calculatedDelta // Return calculated or provided thickness
    };
}
