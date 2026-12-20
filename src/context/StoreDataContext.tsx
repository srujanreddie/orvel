import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ORVEL_BRAND } from '../data/brand';
import { INITIAL_CATALOG } from '../data/catalog';
import type {
  BrandConfig,
  CurrencyCode,
  HeroLightingMode,
  Product,
} from '../types/store';
import {
  deriveCategories,
  filterProducts,
  formatMoney,
  validateCatalogPayload,
} from '../utils/storeLogic';

const CATALOG_STORAGE_KEY = 'orvel_catalog_v5';
const CURRENCY_STORAGE_KEY = 'orvel_currency_v1';
const LIGHTING_STORAGE_KEY = 'orvel_hero_lighting_v1';

interface StoreDataContextValue {
  brand: BrandConfig;
  products: Product[];
  categories: string[];
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredProducts: Product[];
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  toggleCurrency: () => void;
  heroLighting: HeroLightingMode;
  setHeroLighting: (mode: HeroLightingMode) => void;
  formatPrice: (amountInInr: number) => string;
  importCatalogJson: (jsonText: string) => { ok: true; count: number } | { ok: false; error: string };
  addProduct: (product: Product) => void;
  removeProduct: (productId: string) => void;
  clearCatalog: () => void;
}

const StoreDataContext = createContext<StoreDataContextValue | null>(null);

function loadInitialProducts(): Product[] {
  if (typeof window === 'undefined') return INITIAL_CATALOG;
  try {
    const raw = window.localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return INITIAL_CATALOG;
    const parsed: unknown = JSON.parse(raw);
    const result = validateCatalogPayload(parsed);
    return result.ok && result.products.length > 0 ? result.products : INITIAL_CATALOG;
  } catch {
    return INITIAL_CATALOG;
  }
}

export function StoreDataProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(loadInitialProducts);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    if (typeof window === 'undefined') return ORVEL_BRAND.defaultCurrency;
    const saved = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    return saved === 'USD' || saved === 'INR' ? saved : ORVEL_BRAND.defaultCurrency;
  });
  const [heroLighting, setHeroLightingState] = useState<HeroLightingMode>(() => {
    if (typeof window === 'undefined') return ORVEL_BRAND.defaultHeroLighting;
    const saved = window.localStorage.getItem(LIGHTING_STORAGE_KEY);
    return saved === 'pearl' || saved === 'obsidian'
      ? saved
      : ORVEL_BRAND.defaultHeroLighting;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota issues
    }
  }, [products]);

  const setCurrency = (next: CurrencyCode) => {
    setCurrencyState(next);
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  };

  const toggleCurrency = () => {
    setCurrency(currency === 'INR' ? 'USD' : 'INR');
  };

  const setHeroLighting = (mode: HeroLightingMode) => {
    setHeroLightingState(mode);
    try {
      window.localStorage.setItem(LIGHTING_STORAGE_KEY, mode);
    } catch {
      // Ignore
    }
  };

  const categories = useMemo(() => deriveCategories(products), [products]);

  useEffect(() => {
    if (activeCategory !== 'All' && !categories.includes(activeCategory)) {
      setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  const filteredProducts = useMemo(
    () => filterProducts(products, activeCategory, searchQuery),
    [products, activeCategory, searchQuery],
  );

  const importCatalogJson = (
    jsonText: string,
  ): { ok: true; count: number } | { ok: false; error: string } => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return { ok: false, error: 'Invalid JSON syntax. Please check commas and quotes.' };
    }
    const validation = validateCatalogPayload(parsed);
    if (!validation.ok) return validation;
    setProducts(validation.products);
    setActiveCategory('All');
    return { ok: true, count: validation.products.length };
  };

  const addProduct = (product: Product) => {
    setProducts((prev) => {
      const existingIndex = prev.findIndex((p) => p.id === product.id || p.sku === product.sku);
      if (existingIndex >= 0) {
        const copy = [...prev];
        copy[existingIndex] = product;
        return copy;
      }
      return [product, ...prev];
    });
  };

  const removeProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearCatalog = () => {
    setProducts([]);
    setActiveCategory('All');
    setSearchQuery('');
  };

  const formatPrice = (amountInInr: number) =>
    formatMoney(amountInInr, currency, ORVEL_BRAND.inrPerUsd);

  return (
    <StoreDataContext.Provider
      value={{
        brand: ORVEL_BRAND,
        products,
        categories,
        activeCategory,
        setActiveCategory,
        searchQuery,
        setSearchQuery,
        filteredProducts,
        currency,
        setCurrency,
        toggleCurrency,
        heroLighting,
        setHeroLighting,
        formatPrice,
        importCatalogJson,
        addProduct,
        removeProduct,
        clearCatalog,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
}

export function useStoreData() {
  const ctx = useContext(StoreDataContext);
  if (!ctx) throw new Error('useStoreData must be used inside StoreDataProvider');
  return ctx;
}
