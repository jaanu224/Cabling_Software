# Diameter Validation Enhancement

## Requirement
Improve the diameter validation to:
1. When outer diameter ≤ inner diameter: show popup message, hide thickness and cross-sectional area fields, prevent calculation
2. When outer diameter > inner diameter: work normally with auto-calculated values

## Implementation

### Enhanced `calculateThicknessFromDiameters()` Function

**Before:**
- Only showed red borders when outer ≤ inner
- Still calculated and displayed values

**After:**
- Shows red borders when outer ≤ inner
- Shows error popup message
- Hides thickness and cross-sectional area fields
- Clears calculated values
- Prevents calculation from continuing

### Changes Made

#### 1. Enhanced Validation Logic
```javascript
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
    
    // Hide the thickness and cross-sectional area fields
    calculatedThicknessInput.style.display = 'none';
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
    
    // Show the thickness and cross-sectional area fields
    calculatedThicknessInput.style.display = '';
    const areaGroupSheath = document.getElementById('areaGroupSheath');
    if (areaGroupSheath && materialTypeSelect && materialTypeSelect.value === 'sheath') {
        areaGroupSheath.style.display = 'flex';
    }
}
```

#### 2. Added Global Validation Function
```javascript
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
```

## User Experience

### Invalid Diameter State (Outer ≤ Inner)
1. **Visual Feedback**: Red borders on all diameter fields
2. **Popup Message**: "Outer diameter must be greater than inner diameter"
3. **Hidden Fields**: Calculated thickness and cross-sectional area fields are hidden
4. **Cleared Values**: All calculated values are cleared
5. **Prevented Calculation**: Function returns early, stopping further processing

### Valid Diameter State (Outer > Inner)
1. **Visual Feedback**: Normal borders (red borders removed)
2. **Visible Fields**: Thickness and cross-sectional area fields are shown
3. **Auto-Calculation**: 
   - Thickness: δ = (outer - inner) / 2
   - Cross-sectional area: A = π/4 × (Do² - Di²)
4. **Continued Processing**: Normal calculation flow continues

## Integration

### Event Listeners
The validation is automatically triggered when users type in either diameter field:
- `innerDiameter` input event → calls `calculateThicknessFromDiameters()`
- `outerDiameter` input event → calls `calculateThicknessFromDiameters()`

### Form Validation
- Added global `validateDiameters()` function available for form submission validation
- Can be called by form submission handlers to prevent invalid calculations

## Benefits

- ✅ **Clear Error Feedback**: Users immediately see when diameters are invalid
- ✅ **Prevents Confusion**: Hides calculated fields when values would be meaningless
- ✅ **Stops Invalid Calculations**: Prevents processing with invalid diameter data
- ✅ **Maintains UX**: Normal flow when diameters are valid
- ✅ **Real-time Validation**: Immediate feedback as users type
- ✅ **Visual Consistency**: Uses existing toast notification system

## Testing Scenarios

1. **Enter outer < inner**: Should show red borders, popup, hide fields
2. **Enter outer = inner**: Should show red borders, popup, hide fields  
3. **Enter outer > inner**: Should show normal borders, display calculated fields
4. **Switch from invalid to valid**: Should restore normal state and show calculations
5. **Empty fields**: Should not trigger validation errors

This enhancement ensures users cannot proceed with invalid diameter configurations while maintaining a smooth experience for valid inputs.