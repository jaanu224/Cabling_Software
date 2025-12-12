// Local constants for Heating Calculator
// This file provides fallback constants when backend is not available

const MATERIAL_CONSTANTS = {
  "aluminum": {
    "K": 148,
    "beta": 228,
    "sigma1": 2500000,
    "rho20": 2.8264e-8,
    "F": 1.0,
    "delta": 1.0,
    "sigma2": 0.5,
    "sigma3": 0.5,
    "name": "Aluminum"
  },
  "copper": {
    "K": 226,
    "beta": 234.5,
    "sigma1": 3450000,
    "rho20": 1.7241e-8,
    "F": 1.0,
    "delta": 1.0,
    "sigma2": 0.5,
    "sigma3": 0.5,
    "name": "Copper"
  },
  "lead": {
    "K": 41,
    "beta": 230,
    "sigma1": 1450000,
    "rho20": 2.14e-7,
    "F": 1.0,
    "delta": 1.0,
    "sigma2": 0.5,
    "sigma3": 0.5,
    "name": "Lead"
  },
  "sheathLead": {
    "K": 41,
    "beta": 230,
    "sigma1": 1450000,
    "rho20": 2.14e-7,
    "F": 1.0,
    "delta": 1.0,
    "sigma2": 2400000,
    "sigma3": 2400000,
    "rho2": 3.5,
    "rho3": 3.5,
    "finalTemp": 250,
    "name": "Lead or Lead Alloy"
  },
  "sheathSteel": {
    "K": 78,
    "beta": 202,
    "sigma1": 3800000,
    "rho20": 1.38e-7,
    "F": 1.0,
    "delta": 1.0,
    "sigma2": 2400000,
    "sigma3": 2400000,
    "rho2": 3.5,
    "rho3": 3.5,
    "finalTemp": 250,
    "name": "Steel"
  },
  "sheathBronze": {
    "K": 180,
    "beta": 313,
    "sigma1": 3400000,
    "rho20": 1.38e-7,
    "F": 1.0,
    "delta": 1.0,
    "sigma2": 2400000,
    "sigma3": 2400000,
    "rho2": 3.5,
    "rho3": 3.5,
    "finalTemp": 250,
    "name": "Bronze"
  },
  "sheathAluminum": {
    "K": 148,
    "beta": 228,
    "sigma1": 2500000,
    "rho20": 2.84e-8,
    "F": 1.0,
    "delta": 1.0,
    "sigma2": 2400000,
    "sigma3": 2400000,
    "rho2": 3.5,
    "rho3": 3.5,
    "finalTemp": 250,
    "name": "Aluminum"
  }
};

const THERMAL_CONSTANTS = {
  "PE": {
    "rho": 3.5,
    "sigma": 2400000,
    "name": "Polyethylene (PE)"
  },
  "XLPE": {
    "rho": 3.5,
    "sigma": 2400000,
    "name": "Cross-linked Polyethylene (XLPE)"
  },
  "PVC_3kV": {
    "rho": 5.0,
    "sigma": 1700000,
    "name": "PVC (up to 3 kV)"
  },
  "PVC_gt3kV": {
    "rho": 6.0,
    "sigma": 1700000,
    "name": "PVC (greater than 3 kV)"
  },
  "EPR_3kV": {
    "rho": 3.5,
    "sigma": 2000000,
    "name": "EPR (up to 3 kV)"
  },
  "EPR_gt3kV": {
    "rho": 5.0,
    "sigma": 2000000,
    "name": "EPR (greater than 3 kV)"
  },
  "Paper_solid": {
    "rho": 6.0,
    "sigma": 2000000,
    "name": "Paper (solid)"
  },
  "Paper_oilfilled": {
    "rho": 5.0,
    "sigma": 2000000,
    "name": "Paper (oil-filled)"
  },
  "Oil": {
    "rho": 7.0,
    "sigma": 1700000,
    "name": "Oil"
  },
  "ButylRubber": {
    "rho": 5.0,
    "sigma": 2000000,
    "name": "Butyl Rubber"
  },
  "NaturalRubber": {
    "rho": 5.0,
    "sigma": 2000000,
    "name": "Natural Rubber"
  },
  "PVC_covering_35kV": {
    "rho": 5.0,
    "sigma": 1700000,
    "name": "PVC Covering (up to 35 kV)"
  },
  "PVC_covering_gt35kV": {
    "rho": 6.0,
    "sigma": 1700000,
    "name": "PVC Covering (greater than 35 kV)"
  },
  "PVC_bitumen_corrugated": {
    "rho": 6.0,
    "sigma": 1700000,
    "name": "PVC Bitumen Corrugated"
  },
  "PE_covering": {
    "rho": 3.5,
    "sigma": 2400000,
    "name": "PE Covering"
  },
  "JuteFibrous": {
    "rho": 6.0,
    "sigma": 2000000,
    "name": "Jute/Fibrous"
  },
  "RubberSandwich": {
    "rho": 6.0,
    "sigma": 2000000,
    "name": "Rubber Sandwich"
  },
  "Polychloroprene": {
    "rho": 5.5,
    "sigma": 2000000,
    "name": "Polychloroprene"
  },
  "SemiConducting_XLPE_PE": {
    "rho": 2.5,
    "sigma": 2400000,
    "name": "Semi-conducting (XLPE/PE)"
  },
  "SemiConducting_EPR": {
    "rho": 3.5,
    "sigma": 2100000,
    "name": "Semi-conducting (EPR)"
  }
};

// Default values for calculations
const DEFAULT_VALUES = {
  "initialTemp": 90,
  "finalTemp": 250,
  "time": 1.0,
  "voltage": 11.0,
  "current": 25.0,
  "crossSection": 300,
  "F": 0.7,
  "outerDiameter": 50.0,
  "innerDiameter": 45.0
};

// Make constants available globally
window.MATERIAL_CONSTANTS = MATERIAL_CONSTANTS;
window.THERMAL_CONSTANTS = THERMAL_CONSTANTS;
window.DEFAULT_VALUES = DEFAULT_VALUES;