import { createRequest } from '@/api/request';
import { CardProductCart } from '@/components/cardProductCart';
import { useAuthContext } from '@/hooks/useAuthContext';
import { CartItem, useCartContext } from '@/hooks/useCartContext';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  Box,
  Button,
  ButtonText,
  Heading,
  Pressable,
  Text,
  Icon,
  Input,
  InputField,
  HStack,
} from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronDown, Plus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  useColorScheme,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/utils/supabase';

type PromoCode = {
  id: number;
  code: string;
  discount_type: 'PERCENTAGE' | 'FIXED';
  discount_value: number;
  min_order_value: number;
  message: string | null;
};

export default function Cart() {
  const router = useRouter();
  const scheme = useColorScheme();
  const bgColor = scheme === 'dark' ? '#0F172A' : '#FFFFFF';
  const { product, setProduct, address, setAddress, shippingCost } =
    useCartContext();
  const { profile } = useAuthContext();

  const [showAlert, setShowAlert] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(
    null,
  );
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    if (profile?.address[0] && !address) {
      setAddress(profile.address[0]);
    }
  }, [profile?.address, address, setAddress]);

  const getSubtotal = () => {
    return product.reduce(
      (acc, item) => acc + item.quantityCart * item.price,
      0,
    );
  };

  const getDiscount = () => {
    if (!appliedPromo) return 0;
    const subtotal = getSubtotal();
    if (appliedPromo.discount_type === 'PERCENTAGE') {
      return (subtotal * appliedPromo.discount_value) / 100;
    }
    return Math.min(appliedPromo.discount_value, subtotal);
  };

  const getTotal = () => {
    return getSubtotal() - getDiscount() + shippingCost;
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    setCouponLoading(true);

    try {
      const { data: promo, error } = await supabase
        .from('promo_code')
        .select('*')
        .eq('code', couponCode.trim().toUpperCase())
        .eq('active', true)
        .single();

      if (error || !promo) {
        setCouponError('Cupom inválido');
        setAppliedPromo(null);
        return;
      }

      if (
        promo.expires_at &&
        new Date(promo.expires_at) < new Date()
      ) {
        setCouponError('Cupom expirado');
        return;
      }

      if (promo.max_uses && promo.current_uses >= promo.max_uses) {
        setCouponError('Cupom esgotado');
        return;
      }

      if (
        promo.min_order_value &&
        getSubtotal() < promo.min_order_value
      ) {
        setCouponError(
          `Pedido mínimo de R$ ${promo.min_order_value.toFixed(2).replace('.', ',')}`,
        );
        return;
      }

      // Verifica se o usuário já usou esse cupom
      const { data: usage } = await supabase
        .from('promo_code_usage')
        .select('id')
        .eq('promo_code_id', promo.id)
        .eq('user_id', profile!.id);

      if (usage && usage.length >= (promo.max_uses_per_user ?? 1)) {
        setCouponError('Você já usou este cupom');
        return;
      }

      setAppliedPromo(promo);
    } catch {
      setCouponError('Erro ao validar cupom');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedPromo(null);
    setCouponCode('');
    setCouponError('');
  };

  const handleProfileAddress = () => {
    router.push({
      pathname: '/(tabs)/profile',
      params: { step: '2' },
    });
  };

  const handleAddressSelect = () => {
    router.push({ pathname: 'address' });
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={{ flex: 1, backgroundColor: bgColor }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Box flex={1} paddingHorizontal="$5">
          <Heading size="xl" marginBottom="$4">
            Carrinho
          </Heading>
          <Box
            width="100%"
            alignItems="center"
            justifyContent="center"
            marginBottom={'$3'}
          >
            {address != undefined ? (
              <Pressable
                display="flex"
                flexDirection="row"
                alignItems="center"
                justifyContent="center"
                gap="$2"
                onPress={handleAddressSelect}
              >
                <Text color="$primary500">
                  {address.street}, {address.number}
                </Text>
                <Icon as={ChevronDown} color="$primary500" />
              </Pressable>
            ) : (
              <Pressable
                display="flex"
                flexDirection="row"
                alignItems="center"
                justifyContent="center"
                gap="$2"
                onPress={handleProfileAddress}
              >
                <Text color="$primary500">Cadastre um endereço</Text>
                <Icon as={Plus} color="$primary500" />
              </Pressable>
            )}
          </Box>
          <FlatList
            data={product}
            renderItem={({ item }: { item: CartItem }) => (
              <CardProductCart item={item} />
            )}
            ItemSeparatorComponent={() => <Box height={20} />}
            keyExtractor={(item: CartItem) => item.id.toString()}
            style={{ flex: 1 }}
          />

          <Box paddingVertical="$2">
            {appliedPromo ? (
              <HStack
                alignItems="center"
                justifyContent="space-between"
              >
                <Text color="$success600" size="sm">
                  Cupom {appliedPromo.code} aplicado!
                </Text>
                <Pressable onPress={handleRemoveCoupon}>
                  <Text color="$error500" size="sm" fontWeight="bold">
                    Remover
                  </Text>
                </Pressable>
              </HStack>
            ) : (
              <>
                <HStack space="sm">
                  <Input flex={1} size="sm">
                    <InputField
                      placeholder="Código do cupom"
                      value={couponCode}
                      onChangeText={setCouponCode}
                      autoCapitalize="characters"
                    />
                  </Input>
                  <Button
                    size="sm"
                    onPress={handleApplyCoupon}
                    isDisabled={couponLoading || !couponCode.trim()}
                  >
                    <ButtonText>Aplicar</ButtonText>
                  </Button>
                </HStack>
                {couponError ? (
                  <Text color="$error500" size="xs" marginTop="$1">
                    {couponError}
                  </Text>
                ) : null}
              </>
            )}
          </Box>

          {/* Resumo */}
          <Box padding="$2" gap="$1">
            <HStack justifyContent="space-between">
              <Text size="sm">Subtotal:</Text>
              <Text size="sm">
                R$ {getSubtotal().toFixed(2).replace('.', ',')}
              </Text>
            </HStack>
            {appliedPromo && (
              <HStack justifyContent="space-between">
                <Text size="sm" color="$success600">
                  Desconto (
                  {appliedPromo.discount_type === 'PERCENTAGE'
                    ? `${appliedPromo.discount_value}%`
                    : `R$ ${appliedPromo.discount_value.toFixed(2).replace('.', ',')}`}
                  ):
                </Text>
                <Text size="sm" color="$success600">
                  -R$ {getDiscount().toFixed(2).replace('.', ',')}
                </Text>
              </HStack>
            )}
            <HStack justifyContent="space-between">
              <Text size="sm">Frete:</Text>
              <Text size="sm">
                {shippingCost > 0
                  ? `R$ ${shippingCost.toFixed(2).replace('.', ',')}`
                  : 'Calculando...'}
              </Text>
            </HStack>
            <HStack justifyContent="space-between">
              <Heading size="sm">Total:</Heading>
              <Heading size="sm">
                R$ {getTotal().toFixed(2).replace('.', ',')}
              </Heading>
            </HStack>

            <Pressable
              borderRadius={8}
              bgColor={
                product.length <= 0 || !address
                  ? '$warmGray700'
                  : '$success400'
              }
              height={40}
              justifyContent="center"
              alignItems="center"
              disabled={product.length <= 0 || !address}
              marginTop="$2"
              onPress={async () => {
                if (address) {
                  await createRequest(
                    profile!.id,
                    product,
                    address.id,
                    getDiscount(),
                    appliedPromo?.id,
                    shippingCost,
                  );
                  setShowAlert(true);
                }
              }}
            >
              <Heading size="md" color="$white">
                Finalizar Compra
              </Heading>
            </Pressable>
          </Box>
        </Box>

        <AlertDialog
          isOpen={showAlert}
          onClose={() => setShowAlert(false)}
        >
          <AlertDialogBackdrop />
          <AlertDialogContent>
            <AlertDialogHeader>
              <Heading>Sucesso</Heading>
            </AlertDialogHeader>
            <AlertDialogBody>
              <Text>Pedido realizado com sucesso!</Text>
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button
                onPress={() => {
                  setShowAlert(false);
                  setProduct([]);
                  setAppliedPromo(null);
                  setCouponCode('');
                }}
              >
                <ButtonText>OK</ButtonText>
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
