import { Address, useAuthContext } from '@/hooks/useAuthContext';
import { useCartContext } from '@/hooks/useCartContext';
import { gluestackTheme } from '@/theme';
import { supabase } from '@/utils/supabase';
import {
  Box,
  Button,
  Heading,
  Icon,
  Pressable,
  Text,
} from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import { goBack } from 'expo-router/build/global-state/routing';
import { ChevronLeft, MapPin } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useColorScheme, FlatList, Alert } from 'react-native';

type AddressWithSelect = Address & { selected: boolean };

export default function Index() {
  const scheme = useColorScheme();
  const bgColor = scheme === 'dark' ? '#0F172A' : '#FFFFFF';
  const { profile } = useAuthContext();
  const { setAddress, address } = useCartContext();
  const [addresses, setAddresses] = useState<AddressWithSelect[]>([]);

  useFocusEffect(
    useCallback(() => {
      const fetchAddress = async () => {
        const { data, error } = await supabase
          .from('address')
          .select('*')
          .eq('user_id', profile!.id);
        if (error) {
          Alert.alert('Erro' + error);
          return;
        }

        setAddresses(
          data!.map((addr) => ({
            ...addr,
            selected: addr.id === address?.id,
          })),
        );
      };
      fetchAddress();
    }, [address?.id]),
  );

  const borderColor =
    scheme === 'dark'
      ? gluestackTheme.tokens.colors.border._dark
      : gluestackTheme.tokens.colors.border._light;

  const handleClickItem = (addressSelect: Address) => {
    setAddresses(
      addresses.map((addr) => ({
        ...addr,
        selected: addr.id === addressSelect.id,
      })),
    );
  };

  const handleSubmit = () => {
    const selectedAddress = addresses.find((addr) => addr.selected);
    if (selectedAddress) {
      setAddress(selectedAddress);
      goBack();
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <Box paddingHorizontal={'$5'} flex={1}>
        <Box
          marginBottom="$4"
          flexDirection="row"
          alignItems="center"
          justifyContent="center"
          position="relative"
        >
          <Pressable
            position="absolute"
            left={0}
            alignItems="center"
            justifyContent="center"
            onPress={() => {
              goBack();
            }}
          >
            <Icon size="xl" as={ChevronLeft} />
          </Pressable>
          <Heading size="xl">Selecione o endereço</Heading>
        </Box>
        <FlatList
          data={addresses}
          ItemSeparatorComponent={() => <Box height={10}></Box>}
          renderItem={(item) => (
            <Pressable onPress={() => handleClickItem(item.item)}>
              <Box
                flexDirection="row"
                alignItems="center"
                gap={'$3'}
                flex={1}
                paddingVertical={'$2'}
                padding={'$3'}
                borderWidth={2}
                borderColor={
                  item.item.selected ? '$primary500' : borderColor
                }
                borderRadius={8}
              >
                <Icon as={MapPin} />
                <Box flex={1}>
                  <Text numberOfLines={2} flexWrap="wrap">
                    {item.item.street}, {item.item.number} -{' '}
                    {item.item.district} - {item.item.complement},{' '}
                    {item.item.city} - {item.item.state}
                  </Text>
                </Box>
              </Box>
            </Pressable>
          )}
          keyExtractor={(item) => item.id.toString()}
        />
        <Button onPress={handleSubmit}>
          <Text fontWeight={'$bold'}>Aplicar</Text>
        </Button>
      </Box>
    </SafeAreaView>
  );
}
