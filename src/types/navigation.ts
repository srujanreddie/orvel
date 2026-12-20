export type PageRoute = 'home' | 'shop' | 'product' | 'about' | 'contact';

export interface RouteState {
  page: PageRoute;
  productId?: string;
  category?: string;
}

export type NavigateFunction = (
  page: PageRoute,
  params?: { productId?: string; category?: string },
) => void;
