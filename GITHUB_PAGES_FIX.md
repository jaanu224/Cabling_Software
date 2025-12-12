# GitHub Pages Deployment Fix

## Problem
The application was not working on GitHub Pages because it was trying to connect to a backend server at `localhost:3000` which doesn't exist in the deployed environment.

## Solution
Created a local `constants.js` file that provides all the necessary constants as fallback when the backend is not available.

## Files Added/Modified

### 1. Created `constants.js`
- Contains all material constants from `backend/data/materialConstants.json`
- Contains all thermal constants from `backend/data/thermalConstants.json`
- Contains default values for calculations
- Makes constants available globally via `window` object

### 2. Modified `index.html`
- Added `<script src="constants.js"></script>` before other scripts
- This ensures constants are loaded before the API service tries to use them

## How It Works

1. **With Backend**: When backend is available (local development), the API service loads constants from the server
2. **Without Backend**: When backend is not available (GitHub Pages), the API service falls back to the local constants from `constants.js`

## Deployment Steps for GitHub Pages

1. Ensure all files are in the repository:
   - `index.html`
   - `constants.js` (newly created)
   - `app.js`
   - `calculator.js`
   - `api-service.js`
   - `pdf-export-new.js`
   - `styles.css`
   - All image files

2. Push to GitHub repository

3. Enable GitHub Pages in repository settings

4. The application will now work without requiring a backend server

## Testing Locally

To test the application locally without backend:

```bash
# Navigate to the project directory
cd Cabling_design-main

# Start a simple HTTP server
python -m http.server 8000

# Open browser to http://localhost:8000
```

The application should now work correctly both locally and on GitHub Pages.