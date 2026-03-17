import React from 'react';
import { CartItem, useCartContext } from '@/hooks/useCartContext';
import {
  Box,
  Heading,
  Image,
  Pressable,
  Text,
} from '@gluestack-ui/themed';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useColorScheme } from 'react-native';
import { gluestackTheme } from '@/theme';

interface ICardProductCart {
  item: CartItem;
}

export const CardProductCart: React.FC<ICardProductCart> = (
  props,
) => {
  const { item } = props;
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const borderColor = isDark
    ? gluestackTheme.tokens.colors.border._dark
    : gluestackTheme.tokens.colors.border._light;
  const { addRemoveProductOnCart } = useCartContext();

  return (
    <Box
      flexDirection="row"
      display="flex"
      width={'100%'}
      borderWidth={1}
      borderRadius={8}
      borderColor={borderColor}
      height={180}
    >
      <Box width={'30%'}>
        <Image
          source={{ uri: item.image }}
          borderTopLeftRadius={8}
          borderBottomLeftRadius={8}
          alt={item.title}
          resizeMode="center"
          style={{
            width: '100%',
            height: '100%',
          }}
        />
      </Box>
      <Box
        flex={1}
        padding={'$2'}
        flexDirection="column"
        justifyContent="space-evenly"
      >
        <Heading size="md">{item.title}</Heading>
        <Text>{item.describe}</Text>
        <Text>Ingredientes: {item.itens}</Text>
        <Box
          flexDirection="row"
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          marginTop={'$5'}
        >
          <Text>
            R${' '}
            {(item.price * item.quantityCart)
              .toFixed(2)
              .toString()
              .replace('.', ',')}
          </Text>
          <Box
            display="flex"
            flexDirection="row"
            justifyContent="space-between"
            alignItems="center"
            gap={'$1'}
          >
            <Pressable
              padding={'$1'}
              bgColor="$error700"
              borderTopLeftRadius={8}
              borderBottomLeftRadius={8}
              onPress={() => {
                addRemoveProductOnCart(item, 'remove');
              }}
            >
              <AntDesign name="minus" size={16} color="white" />
            </Pressable>
            <Text padding={'$1'}>{item.quantityCart}</Text>
            <Pressable
              padding={'$1'}
              bgColor="$success700"
              borderTopRightRadius={8}
              borderBottomRightRadius={8}
              onPress={() => {
                addRemoveProductOnCart(item, 'add');
              }}
            >
              <AntDesign name="plus" size={16} color="white" />
            </Pressable>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
