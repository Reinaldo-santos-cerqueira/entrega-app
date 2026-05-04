import { gluestackTheme } from '@/theme';
import { IRequest } from '@/types/product';
import {
  Box,
  Badge,
  BadgeText,
  Button,
  ButtonText,
  Divider,
  HStack,
  Text,
} from '@gluestack-ui/themed';
import { useRouter } from 'expo-router';
import { useColorScheme } from 'react-native';

interface ICardItemRequest {
  item: IRequest;
}

const statusMap: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pendente', color: '$warning400' },
  BEING_DONE: { label: 'Sendo feito', color: '$info500' },
  IN_TRANSIT: { label: 'Em Trânsito', color: '$primary500' },
  DELIVERED: { label: 'Entregue', color: '$success500' },
  CANCELLED: { label: 'Cancelado', color: '$error500' },
};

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

  const getSubtotal = (request: IRequest) => {
    return request
      .requestItem!.map((ri) => ri.quantity * ri.productData!.price)
      .reduce((acc, val) => acc + val, 0);
  };

  const handleGoDetails = () => {
    router.push({
      pathname: 'ordersDetails',
      params: { id: item!.id },
    });
  };

  const subtotal = getSubtotal(item);
  const discount = item.discount_amount ?? 0;
  const shipping = item.freight ?? 0;
  const total = subtotal - discount + shipping;
  const status = statusMap[item.status] ?? {
    label: item.status,
    color: '$gray500',
  };

  return (
    <Box
      borderWidth={1}
      borderColor={borderColor}
      padding="$3"
      margin="$1"
      marginTop="$4"
      borderRadius="$md"
    >
        <HStack justifyContent="space-between" alignItems="center">
          <Text fontWeight="$extrabold">Pedido {item.id}</Text>
          <Badge bg={status.color}>
            <BadgeText color="$white">{status.label}</BadgeText>
          </Badge>
        </HStack>
        <Text size="xs" marginTop="$1">
          {new Date(item.created_at).toLocaleDateString('pt-BR')}{' '}
          {new Date(item.created_at).toLocaleTimeString('pt-BR')}
        </Text>
        <HStack justifyContent="space-between" marginTop="$3" marginBottom="$1">
          <Text fontWeight="bold" flex={2} size="sm">Item</Text>
          <Text fontWeight="bold" flex={1} textAlign="center" size="sm">Preço</Text>
          <Text fontWeight="bold" flex={1} textAlign="right" size="sm">Qtd</Text>
        </HStack>
        <Divider />
        {item.requestItem?.map((requestItem) => (
          <Box key={requestItem.id}>
            <HStack justifyContent="space-between" paddingVertical="$1" alignItems="center">
              <Text flex={2} numberOfLines={1} size="sm">{requestItem.productData?.title}</Text>
              <Text flex={1} textAlign="center" size="sm">
                R$ {requestItem.productData?.price.toFixed(2).replace('.', ',')}
              </Text>
              <Text flex={1} textAlign="right" size="sm">{requestItem.quantity}</Text>
            </HStack>
            <Divider />
          </Box>
        ))}
        {discount > 0 && (
          <HStack justifyContent="space-between" marginTop="$2">
            <Text color="$success600">Desconto</Text>
            <Text color="$success600">
              -R$ {discount.toFixed(2).replace('.', ',')}
            </Text>
          </HStack>
        )}
        {shipping > 0 && (
          <HStack justifyContent="space-between" marginTop="$2">
            <Text>Frete</Text>
            <Text>
              R$ {shipping.toFixed(2).replace('.', ',')}
            </Text>
          </HStack>
        )}
        <HStack justifyContent="space-between" marginTop="$2">
          <Text fontWeight="$extrabold">Total</Text>
          <Text fontWeight="$extrabold">
            R$ {total.toFixed(2).replace('.', ',')}
          </Text>
        </HStack>
        <Button size="sm" marginTop="$3" onPress={handleGoDetails}>
          <ButtonText>Ver Detalhes</ButtonText>
        </Button>
    </Box>
  );
};
