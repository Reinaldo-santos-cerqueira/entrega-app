import { gluestackTheme } from '@/theme';
import { IRequest } from '@/types/product';
import { Box, HStack, Text } from '@gluestack-ui/themed';
import { useRouter } from 'expo-router';
import { TouchableOpacity, useColorScheme } from 'react-native';

interface ICardItemRequest {
  item: IRequest;
}

export const CardItemRequest: React.FC<ICardItemRequest> = (
  props,
) => {
  const { item } = props;
  const scheme = useColorScheme();
  const router = useRouter();

  const isDark = scheme === 'dark';
  const borderColor = isDark
    ? gluestackTheme.tokens.colors.border._dark
    : gluestackTheme.tokens.colors.border._light;

  const handleReturnValue = (request: IRequest) => {
    return request
      .requestItem!.map(
        (item) => item.quantity * item.productData!.price,
      )
      .reduce(
        (accumulator, currentValue) => accumulator + currentValue,
        0,
      )
      .toFixed(2)
      .replace('.', ',');
  };

  const handleGoDetails = () => {
    router.push({
      pathname: 'ordersDetails',
      params: { id: item!.id },
    });
  };

  return (
    <TouchableOpacity onPress={handleGoDetails}>
      <Box
        borderWidth={1}
        borderColor={borderColor}
        padding="$3"
        margin="$1"
        marginTop={'$4'}
        borderRadius="$md"
      >
        <HStack flexDirection="row" justifyContent="space-between">
          <Text fontWeight={'$extrabold'}>Pedido {item.id}</Text>
          <Text size="xs">
            {new Date(item.created_at).toLocaleDateString('pt-BR')}:
            {new Date(item.created_at).toLocaleTimeString('pt-BR')}
          </Text>
        </HStack>
        <Text marginTop="$2" fontWeight={'$extrabold'}>
          Itens:
        </Text>
        {item.requestItem?.map((requestItem) => (
          <HStack
            key={requestItem.id}
            flexDirection="row"
            justifyContent="space-between"
            marginTop="$2"
            paddingStart={'$5'}
          >
            <Text>
              • {requestItem.productData?.title}
              {' R$ '}
              {requestItem.productData?.price
                .toFixed(2)
                .replace('.', ',')}
            </Text>
            <Text>Qtd: {requestItem.quantity}</Text>
          </HStack>
        ))}
        <HStack
          flexDirection="row"
          justifyContent="space-between"
          marginTop="$2"
        >
          <Text fontWeight={'$extrabold'}>Valor</Text>
          <Text fontWeight={'$extrabold'}>
            R$ {handleReturnValue(item)}
          </Text>
        </HStack>
      </Box>
    </TouchableOpacity>
  );
};
