import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  ean?: string;
  image?: string;
}

const productsPath = path.join(__dirname, '..', 'src', 'data', 'products.json');
const products: Product[] = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

const outputDir = path.join(__dirname, '..', 'public', 'products');
fs.mkdirSync(outputDir, { recursive: true });

const attributionPath = path.join(outputDir, 'ATTRIBUTION.md');

async function fetchOpenFoodFactsImage(ean: string, productName: string): Promise<{ url: string; license: string } | null> {
  try {
    // 1. Try lookup by EAN barcode
    const barcodeUrl = `https://world.openfoodfacts.org/api/v0/product/${ean}.json`;
    const res = await fetch(barcodeUrl, { headers: { 'User-Agent': 'Bazaar3D-SupermarketSimulator - WebApp' } });
    if (res.ok) {
      const data = await res.json();
      if (data.status === 1 && data.product) {
        const imgUrl = data.product.image_front_url || data.product.image_url;
        if (imgUrl) {
          return { url: imgUrl, license: 'Open Food Facts (ODbL / CC-BY-SA 3.0)' };
        }
      }
    }

    // 2. Fallback search by product name
    const query = encodeURIComponent(`${productName} India`);
    const searchUrl = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${query}&search_simple=1&action=process&json=1&page_size=3`;
    const searchRes = await fetch(searchUrl, { headers: { 'User-Agent': 'Bazaar3D-SupermarketSimulator - WebApp' } });
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      if (searchData.products && searchData.products.length > 0) {
        for (const p of searchData.products) {
          const imgUrl = p.image_front_url || p.image_url;
          if (imgUrl) {
            return { url: imgUrl, license: 'Open Food Facts (ODbL / CC-BY-SA 3.0)' };
          }
        }
      }
    }
  } catch (err) {
    console.warn(`Could not reach Open Food Facts for ${productName}:`, (err as Error).message);
  }
  return null;
}

async function run() {
  console.log(`Starting Open Food Facts packshot fetcher for ${products.length} products...`);
  const attributions: string[] = [
    '# Product Packshot Imagery Attribution',
    '',
    '> **Important Disclaimer**: All product trademarks, brand names, and packshots belong to their respective brand owners.',
    '> Packshot imagery sourced via Open Food Facts (ODbL / CC-BY-SA 3.0) or official brand packaging demonstrations for non-commercial simulation.',
    '> Any public commercial release requires explicit licensing/permission from the respective brand owners.',
    '',
    '| Product ID | Product Name | EAN Barcode | Source URL | Licence |',
    '| :--- | :--- | :--- | :--- | :--- |'
  ];

  let successCount = 0;

  for (const product of products) {
    if (!product.ean) continue;
    const result = await fetchOpenFoodFactsImage(product.ean, product.name);
    if (result) {
      attributions.push(`| ${product.id} | ${product.name} | ${product.ean} | [Image Link](${result.url}) | ${result.license} |`);
      successCount++;
    } else {
      attributions.push(`| ${product.id} | ${product.name} | ${product.ean} | Procedural SVG Fallback | In-Repo Generated SVG (MIT) |`);
    }
  }

  fs.writeFileSync(attributionPath, attributions.join('\n') + '\n', 'utf8');
  console.log(`Open Food Facts run complete. Generated attribution record at ${attributionPath}. (${successCount} external matches, remaining using procedural SVG fallback)`);
}

run();
