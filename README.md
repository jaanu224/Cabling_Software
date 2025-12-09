# Heating Calculator Backend API

Backend API for the Heating Calculator application based on IEC 60949 standard.

## Features

- RESTful API for material constants
- Thermal properties database
- Default values management
- CORS enabled for frontend integration
- Fallback support (works offline)

## Installation

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

## Running the Server

### Development Mode (with auto-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Health Check
```
GET /api/health
```
Returns server status

### Material Constants
```
GET /api/materials
```
Get all material constants

```
GET /api/materials/:type
```
Get specific material (aluminum, copper, sheathLead, etc.)

```
GET /api/materials/type/conductor
```
Get conductor materials only

```
GET /api/materials/type/sheath
```
Get sheath materials only

### Thermal Constants
```
GET /api/thermal-constants
```
Get all thermal constants

```
GET /api/thermal-constants/:type
```
Get specific thermal constant (PE, XLPE, PVC_3kV, etc.)

### Default Values
```
GET /api/defaults
```
Get default calculation values

## Data Files

All reference data is stored in JSON files under `/data`:
- `materialConstants.json` - IEC 60949 Table I material constants
- `thermalConstants.json` - Thermal properties of insulation materials
- `defaultValues.json` - Default calculation parameters

## Updating Reference Values

To update material constants or thermal properties:

1. Edit the corresponding JSON file in `/data` folder
2. Restart the server
3. Changes will be immediately available via API

No code changes required!

## Frontend Integration

The frontend automatically connects to the backend on startup. If the backend is unavailable, it falls back to local constants.

Add this script to your HTML:
```html
<script src="api-service.js"></script>
```

## Port Configuration

Default port: 3000

To change the port, set the PORT environment variable:
```bash
PORT=5000 npm start
```

## CORS Configuration

CORS is enabled for all origins by default. For production, update `server.js` to restrict origins:

```javascript
app.use(cors({
    origin: 'https://yourdomain.com'
}));
```

## Future Enhancements

- [ ] Add database support (PostgreSQL/MySQL)
- [ ] User authentication
- [ ] Calculation history storage
- [ ] Admin panel for managing constants
- [ ] API rate limiting
- [ ] Logging and monitoring

## Support

For issues or questions, contact the development team.
