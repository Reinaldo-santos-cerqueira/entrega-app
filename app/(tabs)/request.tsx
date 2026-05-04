import { getRequest } from '@/api/request';
import { ScrollViewRequest } from '@/components/scrollViewRequest';
import { useAuthContext } from '@/hooks/useAuthContext';
import { useCartContext } from '@/hooks/useCartContext';
import { IRequest } from '@/types/product';
import {
  Box,
  Text,
  Heading,
  Spinner,
} from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useColorScheme, AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

export default function Request() {
  const scheme = useColorScheme();
  const bgColor = scheme === 'dark' ? '#0F172A' : '#FFFFFF';
  const [request, setRequest] = useState<IRequest[]>([]);
  const { profile } = useAuthContext();
  const { product } = useCartContext();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const data = await getRequest(profile!.id);
      setRequest(data);
    } catch {
      setRequest([]);
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [product]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
      const interval = setInterval(fetchData, 60000);
      return () => clearInterval(interval);
    }, [fetchData]),
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: bgColor }}>
      <Box flex={1} padding="$5">
        <Heading size="xl" marginBottom="$4">
          Meus Pedidos
        </Heading>
        {loading ? (
          <Box flex={1} justifyContent="center" alignItems="center">
            <Spinner size="large" />
            <Text>Carregando...</Text>
          </Box>
        ) : (
          <ScrollViewRequest data={request} refreshing={refreshing} onRefresh={onRefresh} />
        )}
      </Box>
    </SafeAreaView>
  );
}
