export const config = {
  runtime: 'edge',
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function handler(req: Request) {
  const url = new URL(req.url);
  const name = (url.searchParams.get('name') || 'শুভাকাঙ্ক্ষী').slice(0, 50);
  const msg = (
    url.searchParams.get('msg') ||
    'বারাকাল্লাহু লাকুমা ওয়া বারাকা আলাইকুমা! নতুন জীবনের জন্য অনেক দোয়া রইল।'
  ).slice(0, 180);

  const origin = url.origin;
  const ogImageUrl = `${origin}/api/og?name=${encodeURIComponent(name)}&msg=${encodeURIComponent(msg)}`;
  const shareUrl = `${origin}/dua?name=${encodeURIComponent(name)}&msg=${encodeURIComponent(msg)}`;
  const redirectTarget = `${origin}/?duaName=${encodeURIComponent(name)}&duaMsg=${encodeURIComponent(msg)}`;

  const title = `${name}-এর দোয়া • ফয়সালের শুভ বিবাহ`;
  const description = `“${msg}”`;

  const html = `<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="bn_BD" />
    <meta property="og:url" content="${escapeHtml(shareUrl)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />
    <script>
      window.location.replace(${JSON.stringify(redirectTarget)});
    </script>
  </head>
  <body style="background:#2B060E;color:#FDF8F0;font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;">
    <p>ফয়সালের শুভ বিবাহের দোয়া কার্ড লোড হচ্ছে...</p>
  </body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
