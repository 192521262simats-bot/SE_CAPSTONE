import type { Product } from '../types/shop';

export function buildProductImageUrl(
  name: string,
  brand: string,
  category: string
): string {
  const params = new URLSearchParams({
    name: name.slice(0, 80),
    brand: brand.slice(0, 40),
    category: category.slice(0, 40),
  });
  return `/api/product-image?${params.toString()}`;
}

export function getProductImageSrc(
  product: Pick<Product, 'name' | 'brand' | 'category' | 'image'>,
  forceFallback = false
): string {
  if (!forceFallback && product.image && product.image.trim().length > 0) {
    return product.image;
  }
  return buildProductImageUrl(product.name, product.brand, product.category);
}
