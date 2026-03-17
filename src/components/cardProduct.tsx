import { Product } from '@/types/product';
import {
  Box,
  Heading,
  Image,
  Text,
  Pressable,
} from '@gluestack-ui/themed';
import React, { useEffect, useState } from 'react';
import { CartPlusIcon } from './icons/cart-plus';
import { useCartContext } from '@/hooks/useCartContext';
import { CartMinusIcon } from './icons/cart-minus';

const CardProduct: React.FC<{
  item: Product;
  borderColor: string;
  isLastOdd?: boolean;
}> = (props) => {
  const { item, borderColor, isLastOdd } = props;
  const [onCart, setOnCart] = useState<boolean>(false);
  const { addRemoveProductOnCart, product } = useCartContext();

  useEffect(() => {
    setOnCart(product.some((itemCart) => itemCart.id === item.id));
  }, [product, item.id]);

  const handleClickCart = (type: 'add' | 'remove') => {
    addRemoveProductOnCart({ ...item, quantityCart: 1 }, type);
    setOnCart(type === 'add' ? true : false);
  };

  return (
    <Box
      width={'46%'}
      margin="2.5%"
      borderWidth="$1"
      borderRadius={8}
      boxShadow={'$5'}
      borderColor={borderColor}
    >
      <Image
        source={{ uri: item.image }}
        borderTopLeftRadius={8}
        borderTopRightRadius={8}
        alt={item.title}
        style={{
          width: '100%',
          height: 100,
        }}
      />
      <Box padding={'$3'}>
        <Heading size="sm" marginTop="$2" numberOfLines={1}>
          {item.title}
        </Heading>
        <Text marginTop="$1" size="xs" numberOfLines={2}>
          {item.describe}
        </Text>
        <Box
          flexDirection="row"
          alignItems="center"
          alignContent="center"
          justifyContent="space-between"
          marginTop={'$2'}
        >
          <Heading size="sm" marginTop="$2" fontWeight="bold">
            R$ {item.price.toFixed(2).toString().replace('.', ',')}
          </Heading>
          {!onCart ? (
            <Pressable
              alignItems="center"
              justifyContent="center"
              bg="$success400"
              borderRadius={8}
              padding={'$2'}
              position="relative"
              onPress={() => handleClickCart('add')}
            >
              <CartPlusIcon size={20} color="#fff" />
            </Pressable>
          ) : (
            <Pressable
              alignItems="center"
              justifyContent="center"
              bg="$error700"
              borderRadius={8}
              padding={'$2'}
              position="relative"
              onPress={() => handleClickCart('remove')}
            >
              <CartMinusIcon size={20} color="#fff" />
            </Pressable>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export { CardProduct };
