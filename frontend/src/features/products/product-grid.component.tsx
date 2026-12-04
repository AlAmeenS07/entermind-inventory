/**
 * Product grid
 *
 * One column on phones, two on tablets, three on desktops.
 */

import type { Product } from './product.types';
import { ProductCard } from './product-card.component';

type ProductGridProps = {
  products: Product[];
};

export function ProductGrid({ products }: ProductGridProps): React.JSX.Element {
  return (
    <ul aria-label="Products" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
