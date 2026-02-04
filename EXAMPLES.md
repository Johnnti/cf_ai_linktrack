# Example API Usage

This document demonstrates how to use the LinkedIn Connection Tracker API.

## Base URL
- Local development: `http://localhost:8787`
- Production: `https://your-worker.workers.dev`

## Endpoints

### 1. Get All Connections

**Request:**
```bash
curl http://localhost:8787/api/connections
```

**With Search:**
```bash
curl "http://localhost:8787/api/connections?search=engineer"
```

**With Category Filter:**
```bash
curl "http://localhost:8787/api/connections?category=Colleague"
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Sarah Johnson",
    "title": "Software Engineer",
    "company": "Microsoft",
    "category": "Other",
    "connected_at": "2026-02-04T16:40:30.206Z",
    "created_at": "2026-02-04 16:40:30"
  }
]
```

### 2. Add New Connection

**Request:**
```bash
curl -X POST http://localhost:8787/api/connections \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "title": "Senior Developer",
    "company": "Tech Corp"
  }'
```

**Response:**
```json
{
  "id": 2,
  "name": "John Doe",
  "title": "Senior Developer",
  "company": "Tech Corp",
  "category": "Colleague",
  "connected_at": "2026-02-04T16:45:00.000Z",
  "created_at": "2026-02-04 16:45:00"
}
```

**Note:** The AI will automatically categorize the connection based on title and company.

### 3. Update Connection

**Request:**
```bash
curl -X PUT http://localhost:8787/api/connections/1 \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Client",
    "title": "Lead Engineer"
  }'
```

**Response:**
```json
{
  "id": 1,
  "name": "Sarah Johnson",
  "title": "Lead Engineer",
  "company": "Microsoft",
  "category": "Client",
  "connected_at": "2026-02-04T16:40:30.206Z",
  "created_at": "2026-02-04 16:40:30"
}
```

### 4. Delete Connection

**Request:**
```bash
curl -X DELETE http://localhost:8787/api/connections/1
```

**Response:**
```json
{
  "message": "Connection deleted successfully"
}
```

### 5. LinkedIn Webhook (Simulated)

**Request:**
```bash
curl -X POST http://localhost:8787/api/webhook/linkedin \
  -H "Content-Type: application/json" \
  -d '{
    "event": "new_connection",
    "data": {
      "name": "Jane Smith",
      "title": "Product Manager",
      "company": "Startup Inc",
      "connected_at": "2026-02-04T16:45:00Z"
    }
  }'
```

**Response:**
```json
{
  "message": "Connection added successfully",
  "connection": {
    "id": 3,
    "name": "Jane Smith",
    "title": "Product Manager",
    "company": "Startup Inc",
    "category": "Other",
    "connected_at": "2026-02-04T16:45:00Z",
    "created_at": "2026-02-04 16:45:00"
  }
}
```

## Categories

The AI automatically categorizes connections into:
- **Colleague**: People you work with
- **Client**: Customers or potential clients
- **Recruiter**: HR professionals and recruiters
- **Student**: Students or recent graduates
- **Educator**: Teachers and professors
- **Entrepreneur**: Business owners and founders
- **Other**: Default fallback category

## Error Responses

### 400 Bad Request
```json
{
  "error": "Name is required"
}
```

### 404 Not Found
```json
{
  "error": "Connection not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Database connection failed"
}
```

## Testing the Frontend

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open http://localhost:8787 in your browser

3. Use the interface to:
   - Add new connections
   - Search connections
   - Filter by category
   - Delete connections

## Production Deployment

1. Update `wrangler.toml` with your actual database ID
2. Run migrations on remote database:
   ```bash
   wrangler d1 execute linkedin-connections --remote --file=./migrations/0001_create_connections.sql
   ```
3. Deploy:
   ```bash
   npm run deploy
   ```
