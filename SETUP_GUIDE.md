# Heating Calculator - Setup Guide

Complete setup guide for the Heating Calculator with Backend Integration.

## Project Structure

```
Cabling_design-mainhh/
├── backend/                    # Backend API
│   ├── data/                  # JSON database files
│   │   ├── materialConstants.json
│   │   ├── thermalConstants.json
│   │   └── defaultValues.json
│   ├── server.js              # Express server
│   ├── package.json           # Dependencies
│   └── README.md              # Backend documentation
│
└── Cabling_design-main/       # Frontend
    ├── index.html             # Main HTML file
    ├── styles.css             # Styling
    ├── app.js                 # Main application logic
    ├── calculator.js          # Calculation functions
    ├── constants.js           # Local constants (fallback)
    ├── api-service.js         # Backend API integration
    └── pdf-export-new.js      # PDF generation
```

## Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)
- Modern web browser (Chrome, Firefox, Edge)

## Installation Steps

### 1. Install Node.js

Download and install from: https://nodejs.org/

Verify installation:
```bash
node --version
npm --version
```

### 2. Setup Backend

Navigate to backend folder:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

This will install:
- express (web server)
- cors (cross-origin support)
- body-parser (request parsing)
- nodemon (development tool)

### 3. Start the Backend Server

**Development mode (recommended):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

You should see:
```
🚀 Heating Calculator Backend running on port 3000
📊 API available at http://localhost:3000/api
🌐 Frontend available at http://localhost:3000
```

### 4. Access the Application

Open your browser and go to:
```
http://localhost:3000
```

The application will automatically connect to the backend!

## How It Works

### Backend Connection

1. **On page load**, the frontend checks if backend is available
2. **If connected**: Shows "Backend Connected" indicator (green)
3. **If offline**: Shows "Offline Mode" indicator (orange) and uses local data

### Data Flow

```
Frontend Request → API Service → Backend API → JSON Database → Response
                      ↓ (if backend fails)
                  Local Constants (Fallback)
```

### API Endpoints Used

- `GET /api/materials` - Get all material constants
- `GET /api/thermal-constants` - Get thermal properties
- `GET /api/defaults` - Get default values
- `GET /api/health` - Check backend status

## Updating Reference Values

### Method 1: Edit JSON Files (Recommended)

1. Navigate to `backend/data/`
2. Edit the JSON file:
   - `materialConstants.json` - Material K, β values
   - `thermalConstants.json` - Insulation properties
   - `defaultValues.json` - Default parameters
3. Save the file
4. Restart the backend server
5. Refresh the frontend

**No code changes needed!**

### Method 2: Via API (Future Enhancement)

Create an admin panel to update values through the web interface.

## Testing the Setup

### 1. Test Backend Health

Open browser console (F12) and run:
```javascript
fetch('http://localhost:3000/api/health')
  .then(r => r.json())
  .then(console.log);
```

Expected output:
```json
{
  "success": true,
  "message": "Heating Calculator API is running",
  "version": "1.0.0"
}
```

### 2. Test Material Constants

```javascript
fetch('http://localhost:3000/api/materials/aluminum')
  .then(r => r.json())
  .then(console.log);
```

### 3. Test Fallback Mode

1. Stop the backend server (Ctrl+C)
2. Refresh the frontend
3. Should show "Offline Mode" and still work using local constants

## Troubleshooting

### Backend won't start

**Error: Port 3000 already in use**
```bash
# Use different port
PORT=5000 npm start
```

**Error: Cannot find module 'express'**
```bash
# Reinstall dependencies
npm install
```

### Frontend shows "Offline Mode"

1. Check if backend is running
2. Check console for errors (F12)
3. Verify URL in `api-service.js` matches your backend port

### CORS Errors

If you see CORS errors in console:
1. Check `server.js` has `app.use(cors())`
2. Clear browser cache
3. Try different browser

## Production Deployment

### Option 1: Same Server

1. Build frontend (if using build tools)
2. Copy frontend files to `backend/public/`
3. Update `server.js` to serve from `public/`
4. Deploy to hosting service

### Option 2: Separate Servers

1. Deploy backend to Node.js hosting (Heroku, AWS, etc.)
2. Deploy frontend to static hosting (Netlify, Vercel, etc.)
3. Update `API_BASE_URL` in `api-service.js` to backend URL
4. Configure CORS in backend for frontend domain

## Environment Variables

Create `.env` file in backend folder:
```
PORT=3000
NODE_ENV=production
```

## Security Considerations

For production:
1. Add authentication to API endpoints
2. Restrict CORS to specific domains
3. Add rate limiting
4. Use HTTPS
5. Validate all inputs
6. Add logging

## Next Steps

- [ ] Add database (PostgreSQL/MySQL)
- [ ] Implement user authentication
- [ ] Create admin panel for managing constants
- [ ] Add calculation history storage
- [ ] Implement API versioning
- [ ] Add automated tests
- [ ] Set up CI/CD pipeline

## Support

For issues or questions:
- Check console logs (F12)
- Review backend logs
- Contact development team

## License

© Balfour Beatty - Internal Use Only
