import { Address } from '@/hooks/useAuthContext';
import { CartContext, CartItem } from '@/hooks/useCartContext';
import { getCompany } from '@/api/company';
import { geocodeAddress, calculateDistanceKm } from '@/utils/geo';
import { PropsWithChildren, useEffect, useState } from 'react';

export const CartProvider = ({ children }: PropsWithChildren) => {
  const [product, setProduct] = useState<CartItem[]>([]);
  const [address, setAddress] = useState<Address | null>(null);
  const [shippingCost, setShippingCost] = useState(0);

  useEffect(() => {
    if (!address) {
      setShippingCost(0);
      return;
    }

    let cancelled = false;

    const calcShipping = async () => {
      const [company, clientCoords] = await Promise.all([
        getCompany(),
        geocodeAddress(address),
      ]);

      if (cancelled || !company || !clientCoords) return;

      const distKm = calculateDistanceKm(
        { latitude: company.latitude, longitude: company.longitude },
        clientCoords,
      );

      setShippingCost(
        Math.round(distKm * company.shipping_cost * 100) / 100,
      );
    };

    calcShipping();

    return () => {
      cancelled = true;
    };
  }, [address?.id]);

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
        shippingCost,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
