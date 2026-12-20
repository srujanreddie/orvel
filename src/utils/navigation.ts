import type { PageRoute, RouteState } from '../types/navigation';

export function parseHash(hashString: string): RouteState {
  const clean = hashString.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home' || clean === 'top') {
    return { page: 'home' };
  }

  if (clean.startsWith('shop')) {
    const urlParams = new URLSearchParams(clean.includes('?') ? clean.split('?')[1] : '');
    const category = urlParams.get('category') || undefined;
    return { page: 'shop', category };
  }

  if (clean.startsWith('product/')) {
    const productId = clean.slice('product/'.length).trim();
    return { page: 'product', productId: productId || undefined };
  }

  if (clean === 'about') {
    return { page: 'about' };
  }

  if (clean === 'contact') {
    return { page: 'contact' };
  }

  // Fallback for anchor links like #collection or #craft
  if (clean === 'collection') {
    return { page: 'shop' };
  }
  if (clean === 'craft') {
    return { page: 'about' };
  }

  return { page: 'home' };
}

export function buildHash(route: RouteState): string {
  if (route.page === 'home') return '#home';
  if (route.page === 'shop') {
    return route.category && route.category !== 'All'
      ? `#shop?category=${encodeURIComponent(route.category)}`
      : '#shop';
  }
  if (route.page === 'product' && route.productId) {
    return `#product/${encodeURIComponent(route.productId)}`;
  }
  if (route.page === 'about') return '#about';
  if (route.page === 'contact') return '#contact';
  return '#home';
}
