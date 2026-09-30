// Creates the access_requests table. Run with: npm run db:setup
import { readFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Run `vercel env pull .env.local` in landing/ first.');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
// The HTTP driver runs one statement per call, so split the file on statement-ending semicolons
const schema = (await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8')).replace(/--.*$/gm, '');
for (const statement of schema.split(/;\s*$/m).map(s => s.trim()).filter(Boolean)) await sql.query(statement);
console.log('access_requests table is ready.');
