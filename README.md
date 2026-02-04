# LinkedIn Connection Tracker 🔗

An AI-powered Cloudflare Workers application that automatically tracks, categorizes, and manages your LinkedIn connections using Cloudflare's D1 database and Workers AI.

## Features

✨ **AI-Powered Categorization**: Automatically categorizes connections into meaningful groups (Colleague, Client, Recruiter, Student, Educator, Entrepreneur, Other) using Cloudflare Workers AI

📊 **Beautiful Dashboard**: Modern, responsive web interface with:
- Real-time connection table with sorting and filtering
- Search functionality across names, titles, and companies
- Category-based filtering
- Statistics dashboard

🔄 **Webhook Support**: Ready-to-use webhook endpoint for LinkedIn integration

💾 **Cloudflare D1 Database**: Fast, serverless SQL database for storing connections

🚀 **Edge-Native**: Runs on Cloudflare's global network for ultra-low latency

## Architecture

- **Frontend**: Single-page HTML with vanilla JavaScript
- **Backend**: Cloudflare Workers (TypeScript)
- **Database**: Cloudflare D1 (SQLite)
- **AI**: Cloudflare Workers AI (Llama 3 8B Instruct)

## Setup

### Prerequisites

- Node.js 18+ installed
- Cloudflare account
- Wrangler CLI installed (`npm install -g wrangler`)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cf_ai_linktrack
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Authenticate with Cloudflare**
   ```bash
   wrangler login
   ```

4. **Create D1 database**
   ```bash
   wrangler d1 create linkedin-connections
   ```
   
   Copy the database ID from the output and update `wrangler.toml`:
   ```toml
   [[d1_databases]]
   binding = "DB"
   database_name = "linkedin-connections"
   database_id = "YOUR_DATABASE_ID_HERE"
   ```

5. **Run database migrations**
   ```bash
   wrangler d1 execute linkedin-connections --local --file=./migrations/0001_create_connections.sql
   wrangler d1 execute linkedin-connections --remote --file=./migrations/0001_create_connections.sql
   ```

6. **Run locally**
   ```bash
   npm run dev
   ```
   
   Visit `http://localhost:8787` to see the application

7. **Deploy to Cloudflare**
   ```bash
   npm run deploy
   ```

## Usage

### Web Interface

1. Open the application in your browser
2. Click "Add Connection" to manually add a LinkedIn connection
3. The AI will automatically categorize the connection based on their title and company
4. Use the search box to find specific connections
5. Filter by category using the dropdown
6. Delete connections as needed

### API Endpoints

#### Get all connections
```bash
GET /api/connections
Query params: ?search=john&category=Colleague
```

#### Add a new connection
```bash
POST /api/connections
Content-Type: application/json

{
  "name": "John Doe",
  "title": "Software Engineer",
  "company": "Tech Corp"
}
```

#### Update a connection
```bash
PUT /api/connections/:id
Content-Type: application/json

{
  "category": "Client",
  "title": "Senior Engineer"
}
```

#### Delete a connection
```bash
DELETE /api/connections/:id
```

#### LinkedIn Webhook (simulated)
```bash
POST /api/webhook/linkedin
Content-Type: application/json

{
  "event": "new_connection",
  "data": {
    "name": "Jane Smith",
    "title": "Product Manager",
    "company": "Startup Inc",
    "connected_at": "2024-01-15T10:30:00Z"
  }
}
```

## Database Schema

```sql
CREATE TABLE connections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  title TEXT,
  company TEXT,
  category TEXT NOT NULL,
  connected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Categories

The AI categorizes connections into these groups:

- **Colleague**: People you work with or have worked with
- **Client**: Current or potential clients
- **Recruiter**: HR professionals and recruiters
- **Student**: Students or recent graduates
- **Educator**: Teachers, professors, and trainers
- **Entrepreneur**: Business owners and startup founders
- **Other**: Connections that don't fit other categories

## Development

### Project Structure

```
cf_ai_linktrack/
├── src/
│   ├── index.ts       # Main worker entry point
│   ├── db.ts          # Database operations
│   ├── types.ts       # TypeScript definitions
│   └── index.html     # Frontend HTML
├── migrations/
│   └── 0001_create_connections.sql
├── package.json
├── tsconfig.json
├── wrangler.toml
└── README.md
```

### Testing locally

```bash
# Start local development server
npm run dev

# Test the API
curl http://localhost:8787/api/connections

# Add a test connection
curl -X POST http://localhost:8787/api/connections \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","title":"Developer","company":"Test Co"}'
```

## Technologies

- [Cloudflare Workers](https://workers.cloudflare.com/)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)
- [TypeScript](https://www.typescriptlang.org/)
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/)

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
