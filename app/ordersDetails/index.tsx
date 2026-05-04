import { supabase } from '@/utils/supabase';
import { getCompany, Company } from '@/api/company';
import {
  geocodeAddress,
  Coords,
  calculateDistanceKm,
} from '@/utils/geo';
import { getRoute, RouteResult } from '@/utils/route';
import {
  Box,
  Heading,
  Text,
  ScrollView,
  VStack,
  HStack,
  Badge,
  BadgeText,
  Divider,
  Button,
  ButtonText,
} from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  TouchableOpacity,
  useColorScheme,
  Dimensions,
  StyleSheet,
  View,
} from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { ChevronLeft, Building, Home } from 'lucide-react-native';
import MapView, {
  Marker,
  Polyline,
  PROVIDER_DEFAULT,
  AnimatedRegion,
} from 'react-native-maps';
import { Navigation } from 'lucide-react-native';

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
  freight: number;
  delivery_code: string | null;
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
  const [company, setCompany] = useState<Company | null>(null);
  const [addrCoords, setAddrCoords] = useState<Coords | null>(null);
  const [routeData, setRouteData] = useState<RouteResult | null>(
    null,
  );
  const [driverCoords, setDriverCoords] = useState<Coords | null>(
    null,
  );
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    if (id) fetchOrderDetails();
  }, [id]);

  // Busca company + geocode + rota quando order carrega
  useEffect(() => {
    if (!order?.address) return;
    let cancelled = false;

    (async () => {
      const [comp, coords] = await Promise.all([
        getCompany(),
        geocodeAddress(order.address),
      ]);

      if (cancelled) return;
      setCompany(comp);
      setAddrCoords(coords);

      if (comp && coords) {
        const origin = {
          latitude: comp.latitude,
          longitude: comp.longitude,
        };
        const result = await getRoute(origin, coords);
        if (!cancelled) setRouteData(result);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [order?.id]);

  // Realtime driver location
  useEffect(() => {
    if (!order?.driver || order.status !== 'IN_TRANSIT') return;

    // Busca posição inicial
    supabase
      .from('driver_location')
      .select('latitude, longitude')
      .eq('id_driver', order.driver.id)
      .single()
      .then(({ data }) => {
        if (data)
          setDriverCoords({
            latitude: data.latitude,
            longitude: data.longitude,
          });
      });

    // Escuta atualizações em tempo real
    const channel = supabase
      .channel(`driver-loc-${order.driver.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'driver_location',
          filter: `id_driver=eq.${order.driver.id}`,
        },
        (payload: any) => {
          const { latitude, longitude } = payload.new;
          setDriverCoords({ latitude, longitude });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order?.driver?.id, order?.status]);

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
          freight,
          delivery_code,
          address:id_address(
            id, street, number, district, city, state, cep, complement
          ),
          driver:id_driver(
            id, full_name, phone, plate, vehicle, cpf, email
          ),
          request_item(
            id, quantity,
            product:id_product(id, title, price, describe, image)
          )
        `,
        )
        .eq('id', Number(id))
        .single();

      if (error) {
        console.error('Erro ao buscar detalhes do pedido:', error);
      } else if (data) {
        setOrder({
          id: data.id,
          created_at: data.created_at,
          status: data.status,
          discount_amount: data.discount_amount,
          freight: data.freight ?? 0,
          delivery_code: data.delivery_code ?? null,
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
    const map: Record<string, string> = {
      PENDING: '$warning500',
      BEING_DONE: '$info500',
      IN_TRANSIT: '$primary500',
      DELIVERED: '$success500',
      CANCELLED: '$error500',
    };
    return map[status] ?? '$gray500';
  };

  const getStatusText = (status: OrderStatus) => {
    const map: Record<string, string> = {
      PENDING: 'Pendente',
      BEING_DONE: 'Sendo feito',
      IN_TRANSIT: 'Em Trânsito',
      DELIVERED: 'Entregue',
      CANCELLED: 'Cancelado',
    };
    return map[status] ?? status;
  };

  const calculateTotal = (
    items: OrderItem[],
    discount: number = 0,
    shipping: number = 0,
  ) => {
    const subtotal = items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0,
    );
    return subtotal - discount + shipping;
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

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

  const showMap = company && addrCoords;
  const distanceKm =
    company && addrCoords
      ? calculateDistanceKm(
          {
            latitude: company.latitude,
            longitude: company.longitude,
          },
          addrCoords,
        )
      : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <Box flex={1}>
        <HStack alignItems="center" padding="$4" space="md">
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft
              color={scheme === 'dark' ? '#FFF' : '#000'}
              size={20}
            />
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
            {/* Mapa + Tempo estimado */}
            {showMap && (
              <Box borderRadius="$lg" padding="$4">
                <Text fontWeight="bold" size="lg" marginBottom="$3">
                  Mapa da Entrega
                </Text>

                {routeData && routeData.durationMin > 0 && (
                  <HStack
                    justifyContent="space-between"
                    marginBottom="$3"
                    alignItems="center"
                  >
                    {distanceKm !== null && (
                      <Text
                        size="sm"
                        color="$primary500"
                        fontWeight="bold"
                      >
                        📍 {distanceKm.toFixed(1).replace('.', ',')}{' '}
                        km
                      </Text>
                    )}
                    <Text
                      size="sm"
                      color="$primary500"
                      fontWeight="bold"
                    >
                      🕐 ~{routeData.durationMin} min
                    </Text>
                  </HStack>
                )}

                <Box borderRadius="$lg" overflow="hidden">
                  <MapView
                    ref={mapRef}
                    provider={PROVIDER_DEFAULT}
                    style={{
                      width: Dimensions.get('window').width - 64,
                      height: 400,
                    }}
                    initialRegion={{
                      latitude:
                        (company.latitude + addrCoords.latitude) / 2,
                      longitude:
                        (company.longitude + addrCoords.longitude) / 2,
                      latitudeDelta: 0.01,
                      longitudeDelta: 0.01,
                    }}
                    onMapReady={() => {
                      const points = [
                        { latitude: company.latitude, longitude: company.longitude },
                        addrCoords,
                      ];
                      if (driverCoords) points.push(driverCoords);
                      mapRef.current?.fitToCoordinates(points, {
                        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                        animated: false,
                      });
                    }}
                  >
                    <Marker
                      coordinate={{
                        latitude: company.latitude,
                        longitude: company.longitude,
                      }}
                      title={company.name}
                      description="Loja"
                    >
                      <View style={styles.marker}>
                        <Building size={22} color="#FF7A00" />
                      </View>
                    </Marker>
                    <Marker
                      coordinate={addrCoords}
                      title="Entrega"
                      description={`${order.address.street}, ${order.address.number}`}
                    >
                      <View style={styles.marker}>
                        <Home size={22} color="#EF4444" />
                      </View>
                    </Marker>
                    {routeData && routeData.coords.length > 0 && (
                      <Polyline
                        coordinates={routeData.coords}
                        strokeColor="#FF7A00"
                        strokeWidth={4}
                      />
                    )}
                    {driverCoords &&
                      order.status === 'IN_TRANSIT' && (
                        <Marker
                          coordinate={driverCoords}
                          title={
                            order.driver?.full_name ?? 'Entregador'
                          }
                          description="Em trânsito"
                        >
                          <View style={styles.driverMarker}>
                            <Navigation size={20} color="#FFFFFF" />
                          </View>
                        </Marker>
                      )}
                  </MapView>
                </Box>
              </Box>
            )}

            {/* Entregador */}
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
                      <Text>Nome:</Text>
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

            {/* Informações do Pedido */}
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
                {order.delivery_code && (
                  <HStack justifyContent="space-between">
                    <Text>Código de Entrega:</Text>
                    <Text fontWeight="bold">
                      {order.delivery_code}
                    </Text>
                  </HStack>
                )}
              </VStack>
            </Box>

            {/* Itens do Pedido */}
            <Box borderRadius="$lg" padding="$4">
              <Text fontWeight="bold" size="lg" marginBottom="$3">
                Itens do Pedido
              </Text>
              <HStack
                justifyContent="space-between"
                marginBottom="$2"
              >
                <Text fontWeight="bold" flex={2}>
                  Item
                </Text>
                <Text fontWeight="bold" flex={1} textAlign="center">
                  Preço
                </Text>
                <Text fontWeight="bold" flex={1} textAlign="right">
                  Qtd
                </Text>
              </HStack>
              <Divider />
              {order.request_item.map((item) => (
                <VStack key={item.id}>
                  <HStack
                    justifyContent="space-between"
                    paddingVertical="$2"
                    alignItems="center"
                  >
                    <Text flex={2} numberOfLines={2} size="sm">
                      {item.product.title}
                    </Text>
                    <Text flex={1} textAlign="center" size="sm">
                      R${' '}
                      {item.product.price
                        .toFixed(2)
                        .replace('.', ',')}
                    </Text>
                    <Text flex={1} textAlign="right" size="sm">
                      {item.quantity}
                    </Text>
                  </HStack>
                  <Divider />
                </VStack>
              ))}
            </Box>

            {/* Endereço */}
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

            {/* Resumo */}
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
                        (t, i) => t + i.product.price * i.quantity,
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
                {order.freight > 0 && (
                  <HStack justifyContent="space-between">
                    <Text>Frete:</Text>
                    <Text>
                      R$ {order.freight.toFixed(2).replace('.', ',')}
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
                      order.freight,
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

const styles = StyleSheet.create({
  marker: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 4,
    borderWidth: 2,
    borderColor: '#FF7A00',
  },
  driverMarker: {
    backgroundColor: '#3B82F6',
    borderRadius: 20,
    padding: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
});
