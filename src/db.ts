import { Env, Connection } from './types';

/**
 * Categorize a connection using Cloudflare Workers AI
 */
export async function categorizeConnection(
  env: Env,
  name: string,
  title?: string,
  company?: string
): Promise<string> {
  try {
    const prompt = `You are a professional network analyzer. Categorize this LinkedIn connection into ONE of these categories: "Colleague", "Client", "Recruiter", "Student", "Educator", "Entrepreneur", "Other".

Connection Details:
- Name: ${name}
- Job Title: ${title || 'Not provided'}
- Company: ${company || 'Not provided'}

Respond with ONLY the category name, nothing else.`;

    const response = await env.AI.run('@cf/meta/llama-3-8b-instruct', {
      prompt: prompt,
      max_tokens: 20,
    }) as { response: string };

    const category = response.response.trim();
    
    // Validate category
    const validCategories = ['Colleague', 'Client', 'Recruiter', 'Student', 'Educator', 'Entrepreneur', 'Other'];
    if (validCategories.includes(category)) {
      return category;
    }
    
    // Default fallback
    return 'Other';
  } catch (error) {
    console.error('AI categorization error:', error);
    return 'Other';
  }
}

/**
 * Add a new connection to the database
 */
export async function addConnection(
  env: Env,
  connection: Connection
): Promise<Connection> {
  const { name, title, company, category, connected_at } = connection;
  
  const result = await env.DB.prepare(
    `INSERT INTO connections (name, title, company, category, connected_at) 
     VALUES (?, ?, ?, ?, ?) 
     RETURNING *`
  )
    .bind(
      name,
      title || null,
      company || null,
      category,
      connected_at || new Date().toISOString()
    )
    .first<Connection>();

  return result!;
}

/**
 * Get all connections with optional search and filter
 */
export async function getConnections(
  env: Env,
  search?: string,
  category?: string
): Promise<Connection[]> {
  let query = 'SELECT * FROM connections WHERE 1=1';
  const params: any[] = [];

  if (search) {
    query += ' AND (name LIKE ? OR title LIKE ? OR company LIKE ?)';
    const searchPattern = `%${search}%`;
    params.push(searchPattern, searchPattern, searchPattern);
  }

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  query += ' ORDER BY connected_at DESC';

  const stmt = env.DB.prepare(query).bind(...params);
  const result = await stmt.all<Connection>();
  
  return result.results || [];
}

/**
 * Update a connection's category
 */
export async function updateConnection(
  env: Env,
  id: number,
  updates: Partial<Connection>
): Promise<Connection | null> {
  const { category, title, company } = updates;
  
  const result = await env.DB.prepare(
    `UPDATE connections 
     SET category = COALESCE(?, category),
         title = COALESCE(?, title),
         company = COALESCE(?, company)
     WHERE id = ?
     RETURNING *`
  )
    .bind(category || null, title || null, company || null, id)
    .first<Connection>();

  return result || null;
}

/**
 * Delete a connection
 */
export async function deleteConnection(
  env: Env,
  id: number
): Promise<boolean> {
  const result = await env.DB.prepare('DELETE FROM connections WHERE id = ?')
    .bind(id)
    .run();
  
  return result.success;
}
