import { Env, Connection } from './types';
import {
  categorizeConnection,
  addConnection,
  getConnections,
  updateConnection,
  deleteConnection,
} from './db';
import indexHtml from './index.html';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle CORS preflight
    if (method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // Serve the frontend HTML
      if (path === '/' || path === '/index.html') {
        return new Response(indexHtml, {
          headers: {
            'Content-Type': 'text/html',
            ...corsHeaders,
          },
        });
      }

      // API: List connections with search/filter
      if (path === '/api/connections' && method === 'GET') {
        const search = url.searchParams.get('search') || undefined;
        const category = url.searchParams.get('category') || undefined;
        
        const connections = await getConnections(env, search, category);
        
        return new Response(JSON.stringify(connections), {
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        });
      }

      // API: Add new connection with AI categorization
      if (path === '/api/connections' && method === 'POST') {
        const body = await request.json() as Connection;
        
        if (!body.name) {
          return new Response(
            JSON.stringify({ error: 'Name is required' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        // Use AI to categorize if category not provided
        let category = body.category;
        if (!category) {
          category = await categorizeConnection(
            env,
            body.name,
            body.title,
            body.company
          );
        }

        const connection = await addConnection(env, {
          ...body,
          category,
        });

        return new Response(JSON.stringify(connection), {
          status: 201,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        });
      }

      // API: Update connection
      if (path.startsWith('/api/connections/') && method === 'PUT') {
        const id = parseInt(path.split('/')[3]);
        if (isNaN(id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid connection ID' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        const body = await request.json() as Partial<Connection>;
        const connection = await updateConnection(env, id, body);

        if (!connection) {
          return new Response(
            JSON.stringify({ error: 'Connection not found' }),
            { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        return new Response(JSON.stringify(connection), {
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        });
      }

      // API: Delete connection
      if (path.startsWith('/api/connections/') && method === 'DELETE') {
        const id = parseInt(path.split('/')[3]);
        if (isNaN(id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid connection ID' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        const success = await deleteConnection(env, id);

        if (!success) {
          return new Response(
            JSON.stringify({ error: 'Connection not found' }),
            { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        return new Response(
          JSON.stringify({ message: 'Connection deleted successfully' }),
          {
            headers: {
              'Content-Type': 'application/json',
              ...corsHeaders,
            },
          }
        );
      }

      // API: Webhook endpoint for LinkedIn (simulated)
      if (path === '/api/webhook/linkedin' && method === 'POST') {
        const body = await request.json() as any;
        
        // Simulate LinkedIn connection webhook
        if (body.event === 'new_connection') {
          const { name, title, company, connected_at } = body.data;
          
          // Automatically categorize using AI
          const category = await categorizeConnection(env, name, title, company);
          
          // Add to database
          const connection = await addConnection(env, {
            name,
            title,
            company,
            category,
            connected_at: connected_at || new Date().toISOString(),
          });
          
          return new Response(
            JSON.stringify({
              message: 'Connection added successfully',
              connection,
            }),
            {
              status: 201,
              headers: {
                'Content-Type': 'application/json',
                ...corsHeaders,
              },
            }
          );
        }
        
        return new Response(
          JSON.stringify({ error: 'Invalid webhook event' }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      // 404 for unknown routes
      return new Response(
        JSON.stringify({ error: 'Not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    } catch (error) {
      console.error('Error:', error);
      return new Response(
        JSON.stringify({ 
          error: 'Internal server error',
          message: error instanceof Error ? error.message : 'Unknown error'
        }),
        { 
          status: 500, 
          headers: { 
            'Content-Type': 'application/json',
            ...corsHeaders 
          } 
        }
      );
    }
  },
};
