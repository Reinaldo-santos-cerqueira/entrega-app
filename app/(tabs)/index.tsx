import { getProduct } from '@/api/products';
import { ScrollViewProduct } from '@/components/scrollViewProduct';
import { TextField } from '@/components/textField';
import { Product } from '@/types/product';
import {
  Box,
  Text,
  Heading,
  Spinner,
} from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

export default function Home() {
  const scheme = useColorScheme();
  const bgColor = scheme === 'dark' ? '#0F172A' : '#FFFFFF';
  const [search, setSearch] = useState('');
  const [dataProduct, setDataProduct] = useState<Product[]>();
  const [dataProductFiltered, setDataProductFiltered] =
    useState<Product[]>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getProduct();
        setDataProduct(data);
        setDataProductFiltered(data);
      } catch (error) {
        console.error('Erro ao buscar produtos:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (search.length > 0) {
      const filtered = dataProduct?.filter((item) =>
        item.title.toLowerCase().includes(search.toLowerCase()),
      );
      setDataProductFiltered(filtered);
    } else {
      setDataProductFiltered(dataProduct);
    }
  }, [search]);

  return (
    <SafeAreaView
      edges={['top']}
      style={{
        flex: 1,
        backgroundColor: bgColor,
      }}
    >
      <Box flex={1} padding="$5">
        <Heading size="xl" marginBottom="$4">
          Escolha seu produto
        </Heading>
        <TextField
          value={search}
          setValue={setSearch}
          placeholder="Digite o nome do produto"
          LeftIcon={() => <Search color={scheme === 'dark' ? '#FFFFFF' : '#000000'} size={20} />}
        />
        {loading ? (
          <Box flex={1} justifyContent="center" alignItems="center">
            <Spinner size="large" />
            <Text>Carregando...</Text>
          </Box>
        ) : (
          <ScrollViewProduct dataProduct={dataProductFiltered} />
        )}
      </Box>
    </SafeAreaView>
  );
}
