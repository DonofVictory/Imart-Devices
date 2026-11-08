import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

// Read .env
const envFile = fs.readFileSync('.env', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const [k, ...v] = line.trim().split('=');
  if (k && v.length) env[k.trim()] = v.join('=').trim();
});

const supabaseUrl = env['NEXT_PUBLIC_SUPABASE_URL'];
const supabaseAnonKey = env['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

console.log('Supabase URL:', supabaseUrl);
if (!supabaseUrl || !supabaseAnonKey) {
  console.log('Supabase not configured.');
  process.exit(0);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function sync() {
  try {
    const { data, error } = await supabase.from('products').select('id').limit(1);
    if (error) {
      console.log('Supabase products table not accessible or does not exist:', error.message);
      return;
    }
    console.log('Connected to Supabase products table successfully! Count query:', data);

    // Read mockProducts.ts
    const mockFile = fs.readFileSync('./src/data/mockProducts.ts', 'utf8');
    const jsonStr = mockFile
      .replace(/import\s+type\s+.*?;/g, '')
      .replace(/export\s+const\s+MOCK_PRODUCTS:\s*Product\[\]\s*=\s*/, '')
      .trim()
      .replace(/;$/, '');
    
    // Convert to rows matching mapProductToDb
    const products = eval(jsonStr);
    const rows = products.map(p => {
      const row = {
        id: p.id,
        brand: p.brand,
        name: p.name,
        model: p.model,
        category: p.category,
        storage: p.storage,
        storage_options: p.storageOptions,
        condition: p.condition,
        condition_type: p.conditionType,
        price: p.price,
        status: p.status,
        image: p.image,
        images: p.images || [],
        description: p.description || '',
        badge: p.badge,
        highlights: p.highlights || [],
        is_featured: p.isFeatured ?? false,
        stock_quantity: p.stockQuantity ?? 1,
        updated_at: new Date().toISOString()
      };
      return row;
    });

    console.log(`Upserting ${rows.length} products to Supabase...`);
    const { error: upsertError } = await supabase.from('products').upsert(rows, { onConflict: 'id' });
    if (upsertError) {
      console.error('Supabase upsert error:', upsertError);
    } else {
      console.log('Successfully synced all products to Supabase!');
    }
  } catch (err) {
    console.error('Error during Supabase sync:', err.message);
  }
}

sync();
