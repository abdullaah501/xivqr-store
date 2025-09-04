import puppeteer from 'puppeteer';

export async function POST(req) {
  const { url } = await req.json();

  if (!url) return Response.json({ error: 'No URL provided' }, { status: 400 });

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();

  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );

  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 100000 });

  const data = await page.evaluate(() => {
    const title =
      document.querySelector('meta[property="og:title"]')?.content ||
      document.querySelector('title')?.innerText ||
      '';

    // IMAGE detection
    let image =
      document.querySelector('meta[property="og:image"]')?.content ||
      document.querySelector('img[data-old-hires]')?.getAttribute('data-old-hires') ||
      document.querySelector('#landingImage')?.getAttribute('src') ||
      '';

    if (!image) {
      const imgs = document.querySelectorAll('img');
      for (let img of imgs) {
        if (img.width > 100 && img.height > 100 && img.src.startsWith('https')) {
          image = img.src;
          break;
        }
      }
    }

    // PRICE detection
    let price = '';

    const priceSelectors = [
      '#priceblock_ourprice',
      '#priceblock_dealprice',
      '[class*="price"]',
      '[class*="Price"]',
      '[data-asin-price]',
      '[data-test="product-price"]',
      '.product-price', // Noon, others
      '.price',         // General fallback
      '.prc',           // Jumia
    ];

    for (let selector of priceSelectors) {
      const el = document.querySelector(selector);
      if (el && el.textContent) {
        price = el.textContent.trim();
        break;
      }
    }

    // DESCRIPTION detection
    const description =
      document.querySelector('meta[property="og:description"]')?.content ||
      document.querySelector('meta[name="description"]')?.content ||
      '';

    return { title, image, price, description };
  });

  await browser.close();

  // Price cleanup
  if (data.price) {
    const match = data.price.match(/([\d,.]+)/);
    data.price = match ? match[1].replace(',', '') : '';
  }

  // Currency detection
  let currency = '';
  if (data.price.includes('$') || url.includes('usd')) currency = 'USD';
  else if (data.price.includes('AED') || url.includes('.ae')) currency = 'AED';
  else if (data.price.includes('SAR') || url.includes('.sa')) currency = 'SAR';
  else if (url.includes('eg') || url.includes('egypt')) currency = 'EGP';
  else if (url.includes('.co.uk')) currency = 'GBP';
  else if (url.includes('.in')) currency = 'INR';
  else currency = 'USD';

  // 🔥 Source detection
  function getSourceFromUrl(url) {
    try {
      const hostname = new URL(url).hostname;
      const domainParts = hostname.split('.');
  
      // Find the domain (excluding "www" if it exists)
      const domain = domainParts.includes('www') ? domainParts[1] : domainParts[0];
  
      const sources = {
        amazon: 'Amazon',
        noon: 'Noon',
        ebay: 'eBay',
        alibaba: 'Alibaba',
        jumia: 'Jumia',
        walmart: 'Walmart',
      };
  
      return sources[domain.toLowerCase()] || domain.toLowerCase();
    } catch (error) {
      return 'Unknown';
    }
  }
  
  return Response.json({ ...data, url, currency, source: getSourceFromUrl(url) });
}
