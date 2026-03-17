import { Address } from '@/hooks/useAuthContext';
import { CartContext, CartItem } from '@/hooks/useCartContext';
import { PropsWithChildren, useState } from 'react';

export const CartProvider = ({ children }: PropsWithChildren) => {
  const [product, setProduct] = useState<CartItem[]>([]);
  const [address, setAddress] = useState<Address | null>(null);

  const addRemoveProductOnCart = (
    product: CartItem,
    type: 'add' | 'remove',
  ) => {
    setProduct((prevProduct) => {
      if (type === 'add') {
        const productExists = prevProduct.find(
          (item) => item.id === product.id,
        );

        if (productExists) {
          return prevProduct.map((item) =>
            item.id === product.id
              ? { ...item, quantityCart: item.quantityCart + 1 }
              : item,
          );
        }

        return [...prevProduct, { ...product, quantityCart: 1 }];
      } else {
        const productExists = prevProduct.find(
          (item) => item.id === product.id,
        );

        if (productExists && productExists.quantityCart > 1) {
          return prevProduct.map((item) =>
            item.id === product.id
              ? { ...item, quantityCart: item.quantityCart - 1 }
              : item,
          );
        }

        return prevProduct.filter((item) => item.id !== product.id);
      }
    });
  };

  return (
    <CartContext.Provider
      value={{
        product,
        setProduct,
        addRemoveProductOnCart,
        address,
        setAddress,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
