/**
 * Product card
 *
 * One catalogue item: name and description on top; price, availability and the cart action on a
 * ruled footer. Out of stock means a muted card with "Out of stock" text and no action (ui.md).
 */

import { AddToCart } from '@/features/cart/add-to-cart.component';
import { formatPaise } from '@/lib/money.util';

import type { Product } from './product.types';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps): React.JSX.Element {
  const isOutOfStock = product.availableQuantity === 0;

  return (
    <article
      className={`border-ink bg-surface flex h-full flex-col gap-4 border-2 p-5 ${
        isOutOfStock ? 'text-ink-muted' : 'shadow-hard'
      }`}
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="text-section leading-snug font-black">{product.name}</h2>
        {product.description && (
          <p className="text-meta text-ink-muted line-clamp-2">{product.description}</p>
        )}
      </div>
      <div className="border-line mt-auto flex flex-col gap-4 border-t pt-4">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-section font-mono font-black">{formatPaise(product.priceMinor)}</p>
          <p
            className={`text-tag font-mono font-semibold tracking-widest whitespace-nowrap uppercase ${
              isOutOfStock ? 'text-ink-muted' : 'text-sage'
            }`}
          >
            {isOutOfStock ? 'Out of stock' : `${product.availableQuantity} available`}
          </p>
        </div>
        {!isOutOfStock && <AddToCart product={product} />}
      </div>
    </article>
  );
}
