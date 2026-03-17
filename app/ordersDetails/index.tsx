import { supabase } from '@/utils/supabase';
import {
  Box,
  Heading,
  Text,
  ScrollView,
  VStack,
  HStack,
  Image,
  Badge,
  BadgeText,
  Divider,
  Button,
  ButtonText,
} from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TouchableOpacity, useColorScheme } from 'react-native';
import { useEffect, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, ChevronLeft } from 'lucide-react-native';

type OrderStatus =
  | 'PENDING'
  | 'BEING_DONE'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED';

type OrderItem = {
  id: number;
  quantity: number;
  product: {
    id: number;
    title: string;
    price: number;
    describe: string;
    image: string;
  };
};

type Driver = {
  id: number;
  full_name: string;
  phone: string;
  plate: string;
  vehicle: string;
  cpf: string;
  email: string;
};

type Address = {
  id: number;
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
  cep: string;
  complement?: string;
};

type Order = {
  id: number;
  created_at: string;
  status: OrderStatus;
  discount_amount: number;
  address: Address;
  driver?: Driver;
  request_item: OrderItem[];
};

export default function OrderDetails() {
  const scheme = useColorScheme();
  const bgColor = scheme === 'dark' ? '#0F172A' : ('#FFFFFF' as any);
  const { id } = useLocalSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchOrderDetails();
    }
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('request')
        .select(
          `
          id,
          created_at,
          status,
          discount_amount,
          address:id_address(
            id,
            street,
            number,
            district,
            city,
            state,
            cep,
            complement
          ),
          driver:id_driver(
            id,
            full_name,
            phone,
            plate,
            vehicle,
            cpf,
            email
          ),
          request_item(
            id,
            quantity,
            product:id_product(
              id,
              title,
              price,
              describe,
              image
            )
          )
        `,
        )
        .eq('id', Number(id))
        .single();

      if (error) {
        console.error('Erro ao buscar detalhes do pedido:', error);
      } else if (data) {
        console.log(data);

        setOrder({
          id: data.id,
          created_at: data.created_at,
          status: data.status,
          discount_amount: data.discount_amount,
          address: Array.isArray(data.address)
            ? data.address[0]
            : (data.address ?? null),
          driver: Array.isArray(data.driver)
            ? data.driver[0]
            : (data.driver ?? undefined),
          request_item: (data.request_item as any[]).map((item) => ({
            id: item.id,
            quantity: item.quantity,
            product: Array.isArray(item.product)
              ? item.product[0]
              : item.product,
          })),
        } as Order);
      }
    } catch (error) {
      console.error('Erro:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'PENDING':
        return '$warning500';
      case 'BEING_DONE':
        return '$info500';
      case 'IN_TRANSIT':
        return '$primary500';
      case 'DELIVERED':
        return '$success500';
      case 'CANCELLED':
        return '$error500';
      default:
        return '$gray500';
    }
  };

  const getStatusText = (status: OrderStatus) => {
    switch (status) {
      case 'PENDING':
        return 'Pendente';
      case 'BEING_DONE':
        return 'Sendo feito';
      case 'IN_TRANSIT':
        return 'Em Trânsito';
      case 'DELIVERED':
        return 'Entregue';
      case 'CANCELLED':
        return 'Cancelado';
      default:
        return status;
    }
  };

  const calculateTotal = (
    items: OrderItem[],
    discount: number = 0,
  ) => {
    const subtotal = items.reduce((total, item) => {
      return total + item.product.price * item.quantity;
    }, 0);
    return subtotal - discount;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
        <Box flex={1} justifyContent="center" alignItems="center">
          <Text>Carregando detalhes do pedido...</Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
        <Box flex={1} justifyContent="center" alignItems="center">
          <Text size="lg" color="$gray500">
            Pedido não encontrado
          </Text>
          <Button marginTop="$4" onPress={() => router.back()}>
            <ButtonText>Voltar</ButtonText>
          </Button>
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <Box flex={1}>
        <HStack alignItems="center" padding="$4" space="md">
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={20} />
          </TouchableOpacity>
          <Heading size="xl" flex={1}>
            Pedido #{order.id}
          </Heading>
          <Badge bg={getStatusColor(order.status)}>
            <BadgeText color="$white">
              {getStatusText(order.status)}
            </BadgeText>
          </Badge>
        </HStack>

        <ScrollView
          flex={1}
          padding="$4"
          showsVerticalScrollIndicator={false}
        >
          <VStack space="lg">
            <Box borderRadius="$lg" padding="$4">
              <VStack space="sm">
                <Text fontWeight="bold" size="lg">
                  Informações do Pedido
                </Text>
                <HStack justifyContent="space-between">
                  <Text>Data do Pedido:</Text>
                  <Text fontWeight="bold">
                    {formatDate(order.created_at)}
                  </Text>
                </HStack>
                <HStack justifyContent="space-between">
                  <Text>Status:</Text>
                  <Text fontWeight="bold">
                    {getStatusText(order.status)}
                  </Text>
                </HStack>
              </VStack>
            </Box>

            <Box borderRadius="$lg" padding="$4">
              <VStack space="md">
                <Text fontWeight="bold" size="lg">
                  Itens do Pedido
                </Text>
                {order.request_item.map((item, index) => (
                  <VStack key={item.id} space="sm">
                    <HStack space="md" alignItems="center">
                      <Image
                        source={{ uri: item.product.image }}
                        alt={item.product.title}
                        width={80}
                        height={80}
                        borderRadius={8}
                      />
                      <VStack flex={1} space="xs">
                        <Text
                          fontWeight="bold"
                          size="md"
                          numberOfLines={2}
                        >
                          {item.product.title}
                        </Text>
                        <Text size="sm" numberOfLines={3}>
                          {item.product.describe}
                        </Text>
                        <HStack
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Text size="sm">
                            Quantidade: {item.quantity}
                          </Text>
                          <Text fontWeight="bold" size="md">
                            R${' '}
                            {(item.product.price * item.quantity)
                              .toFixed(2)
                              .replace('.', ',')}
                          </Text>
                        </HStack>
                      </VStack>
                    </HStack>
                    {index < order.request_item.length - 1 && (
                      <Divider marginVertical="$2" />
                    )}
                  </VStack>
                ))}
              </VStack>
            </Box>

            {order.address && (
              <Box borderRadius="$lg" padding="$4">
                <VStack space="sm">
                  <Text fontWeight="bold" size="lg">
                    Endereço de Entrega
                  </Text>
                  <VStack space="xs">
                    <Text size="md">
                      {order.address.street}, {order.address.number}
                      {order.address.complement &&
                        ` - ${order.address.complement}`}
                    </Text>
                    <Text size="md">{order.address.district}</Text>
                    <Text size="md">
                      {order.address.city} - {order.address.state}
                    </Text>
                    <Text size="md">CEP: {order.address.cep}</Text>
                  </VStack>
                </VStack>
              </Box>
            )}

            {order.driver && (
              <Box borderRadius="$lg" padding="$4">
                <VStack space="sm">
                  <Text fontWeight="bold" size="lg">
                    Entregador
                  </Text>
                  <VStack space="xs">
                    <HStack
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Text>Nome: </Text>
                      <Text
                        fontWeight="bold"
                        numberOfLines={1}
                        flexShrink={1}
                        textAlign="right"
                      >
                        {order.driver.full_name}
                      </Text>
                    </HStack>
                    <HStack justifyContent="space-between">
                      <Text>Telefone:</Text>
                      <Text fontWeight="bold">
                        {order.driver.phone}
                      </Text>
                    </HStack>
                    <HStack justifyContent="space-between">
                      <Text>Veículo:</Text>
                      <Text fontWeight="bold">
                        {order.driver.vehicle}
                      </Text>
                    </HStack>
                    <HStack justifyContent="space-between">
                      <Text>Placa:</Text>
                      <Text fontWeight="bold">
                        {order.driver.plate}
                      </Text>
                    </HStack>
                  </VStack>
                </VStack>
              </Box>
            )}

            <Box borderRadius="$lg" padding="$4">
              <VStack space="sm">
                <Text fontWeight="bold" size="lg">
                  Resumo do Pedido
                </Text>
                <HStack justifyContent="space-between">
                  <Text>Subtotal:</Text>
                  <Text>
                    R${' '}
                    {order.request_item
                      .reduce(
                        (total, item) =>
                          total + item.product.price * item.quantity,
                        0,
                      )
                      .toFixed(2)
                      .replace('.', ',')}
                  </Text>
                </HStack>
                {order.discount_amount > 0 && (
                  <HStack justifyContent="space-between">
                    <Text color="$success600">Desconto:</Text>
                    <Text color="$success600">
                      -R${' '}
                      {order.discount_amount
                        .toFixed(2)
                        .replace('.', ',')}
                    </Text>
                  </HStack>
                )}
                <Divider />
                <HStack justifyContent="space-between">
                  <Text fontWeight="bold" size="lg">
                    Total:
                  </Text>
                  <Text
                    fontWeight="bold"
                    size="lg"
                    color="$primary600"
                  >
                    R${' '}
                    {calculateTotal(
                      order.request_item,
                      order.discount_amount,
                    )
                      .toFixed(2)
                      .replace('.', ',')}
                  </Text>
                </HStack>
              </VStack>
            </Box>
          </VStack>
        </ScrollView>
      </Box>
    </SafeAreaView>
  );
}
