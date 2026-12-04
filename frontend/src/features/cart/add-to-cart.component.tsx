/**
 * Add to cart
 *
 * "Add to cart" until the product is in the cart, then a quantity stepper (0 removes it).
 * Going up uses add(), which also refreshes the saved name, price and available count.
 */

import { Button } from '@/components/ui/button.component';
import { QuantityStepper } from '@/components/ui/quantity-stepper.component';
import type { Product } from '@/features/products/product.types';

import { useCart } from './use-cart';

type AddToCartProps = {
  product: Product;
};

export function AddToCart({ product }: AddToCartProps): React.JSX.Element {
  const cart = useCart();
  const inCart = cart.items.find((item) => item.productId === product.id)?.quantity ?? 0;

  if (inCart === 0) {
    return (
      <Button className="w-full" onClick={() => cart.add(product)}>
        Add to cart
      </Button>
    );
  }

  const isAtLimit = inCart >= product.availableQuantity;
  const changeQuantity = (quantity: number): void => {
    if (quantity > inCart) {
      cart.add(product);
      return;
    }
    cart.setQuantity(product.id, quantity);
  };

  return (
    <div className="flex items-center justify-between gap-3">
      <QuantityStepper
        value={inCart}
        min={0}
        max={product.availableQuantity}
        label={`Quantity of ${product.name} in cart`}
        onChange={changeQuantity}
      />
      <p className="text-tag text-ink-muted font-mono font-semibold tracking-widest uppercase">
        {isAtLimit ? 'Max in cart' : 'In cart'}
      </p>
    </div>
  );
}
