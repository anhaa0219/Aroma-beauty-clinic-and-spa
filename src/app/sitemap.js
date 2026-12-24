const BASE = 'https://aromaspa.mn';
const PATHS = ['', '/services', '/socheck', '/clinic', '/shop', '/gift', '/find', '/about', '/contact', '/booking', '/terms'];

export default function sitemap() {
  return PATHS.map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : path === '/booking' ? 0.9 : 0.7,
  }));
}
