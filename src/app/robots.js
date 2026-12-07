export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/booking/pay', '/booking/payment', '/booking/success', '/account'] }],
    sitemap: 'https://aromaspa.mn/sitemap.xml',
  };
}
