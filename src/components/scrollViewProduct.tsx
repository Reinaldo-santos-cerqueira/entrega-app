import React, { useEffect, useState } from 'react';
import { FlatList, useColorScheme } from 'react-native';
import {
  Text,
  Box,
  Heading,
  Image,
  Pressable,
} from '@gluestack-ui/themed';
import { ShoppingCartIcon } from 'lucide-react-native';
import { gluestackTheme } from '@/theme';
import { Product } from '@/types/product';
import { CardProduct } from './cardProduct';

interface Iprops {
  dataProduct?: Product[];
}

const ScrollViewProduct: React.FC<Iprops> = (props) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const borderColor = isDark
    ? gluestackTheme.tokens.colors.border._dark
    : gluestackTheme.tokens.colors.border._light;

  return (
    <FlatList
      data={props.dataProduct}
      numColumns={2}
      style={{ marginTop: 16 }}
      showsVerticalScrollIndicator={false}
      columnWrapperStyle={{ justifyContent: 'space-between' }}
      renderItem={({ item, index }) => {
        const isLastOdd = props.dataProduct && props.dataProduct.length % 2 !== 0 && index === props.dataProduct.length - 1;
        return (
          <CardProduct 
            item={item} 
            borderColor={borderColor} 
            isLastOdd={isLastOdd}
          />
        );
      }}
      keyExtractor={(item) => item.id.toString()}
    />
  );
};

export { ScrollViewProduct };
