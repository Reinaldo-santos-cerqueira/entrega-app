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
import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

export default function Request() {
  const scheme = useColorScheme();
  const bgColor = scheme === 'dark' ? '#0F172A' : '#FFFFFF';
  const [request, setRequest] = useState<IRequest[]>([]);
  const { profile } = useAuthContext();
  const { product } = useCartContext();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      await getRequest(profile!.id)
        .then((data) => {
          setRequest(data);
          setLoading(true);
        })
        .catch(() => setRequest([]))
        .finally(() => setLoading(false));
    };
    fetchData();
  }, [product]);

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
          <ScrollViewRequest data={request} />
        )}
      </Box>
    </SafeAreaView>
  );
}
