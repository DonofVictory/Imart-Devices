import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Load .env
const envPath = resolve(process.cwd(), '.env');
const envContent = readFileSync(envPath, 'utf-8');

const env = {};
envContent.split('\n').forEach((line) => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      env[key] = val;
    }
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase credentials in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function main() {
  console.log(`Connecting to Supabase at ${supabaseUrl}...`);

  // Read mock products from mockProducts.ts
  const mockPath = resolve(process.cwd(), 'src/data/mockProducts.ts');
  const fileContent = readFileSync(mockPath, 'utf-8');

  // Extract the array JSON from TypeScript file
  const jsonStart = fileContent.indexOf('[');
  const jsonEnd = fileContent.lastIndexOf(']');
  const jsonStr = fileContent.slice(jsonStart, jsonEnd + 1);

  const products = JSON.parse(jsonStr);
  console.log(`Found ${products.length} products to seed.`);

  const dbRows = products.map((p) => ({
    id: p.id,
    brand: p.brand,
    name: p.name,
    model: p.model || p.name,
    category: p.category,
    storage: p.storage || null,
    storage_options: p.storageOptions || [],
    condition: p.condition || null,
    condition_type: p.conditionType || null,
    price: p.price ?? 0,
    status: p.status || 'available',
    image: p.image,
    images: p.images || [],
    description: p.description || '',
    badge: p.badge || null,
    highlights: p.highlights || [],
    is_featured: Boolean(p.isFeatured),
    stock_quantity: p.stockQuantity ?? 1,
    created_at: p.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));

  // Batch insert in chunks of 25
  const chunkSize = 25;
  for (let i = 0; i < dbRows.length; i += chunkSize) {
    const chunk = dbRows.slice(i, i + chunkSize);
    const { error } = await supabase.from('products').upsert(chunk, { onConflict: 'id' });
    if (error) {
      console.error(`Error uploading batch ${i / chunkSize + 1}:`, error.message);
    } else {
      console.log(`Uploaded batch ${i / chunkSize + 1} (${chunk.length} items)`);
    }
  }

  console.log('✅ Successfully seeded all products to Supabase!');
}

main().catch(console.error);
