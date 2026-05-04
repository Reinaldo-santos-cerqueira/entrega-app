import { Product } from '@/types/product';
import { createContext, useContext } from 'react';
import { Address } from './useAuthContext';

export type CartItem = Product & { quantityCart: number };

export interface CartTypes {
  product: CartItem[];
  setProduct: React.Dispatch<React.SetStateAction<CartItem[]>>;
  setAddress: React.Dispatch<React.SetStateAction<Address | null>>;
  address: Address | null;
  shippingCost: number;
  addRemoveProductOnCart: (
    product: CartItem,
    type: 'add' | 'remove',
  ) => void;
}

export const CartContext = createContext<CartTypes>({
  product: [],
  setProduct: () => {},
  addRemoveProductOnCart: (
    product: CartItem,
    type: 'add' | 'remove',
  ) => {},
  setAddress: () => {},
  address: null,
  shippingCost: 0,
});

export const useCartContext = () => useContext(CartContext);
