import {
  Box,
  Heading,
  Input,
  InputField,
  VStack,
  Button,
  ButtonText,
  HStack,
  Text,
} from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import {
  useColorScheme,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react-native';
import { useAuthContext } from '@/hooks/useAuthContext';
import { useLocalSearchParams } from 'expo-router';
import { supabase } from '@/utils/supabase';

type Address = {
  id?: number;
  cep: string;
  street: string;
  number: string;
  city: string;
  state: string;
  district: string;
  complement: string;
};

type FormData = {
  full_name: string;
  email: string;
  phone: string;
  cpf: string;
  addresses: Address[];
};

export default function Profile() {
  const { fromCart, step: stepParams } = useLocalSearchParams();

  const scheme = useColorScheme();
  const bgColor = scheme === 'dark' ? '#0F172A' : '#FFFFFF';
  const { profile } = useAuthContext();
  const { cpf, full_name, phone, email, address } = profile!;

  const [step, setStep] = useState(Number(stepParams) || 1);
  const [loading, setLoading] = useState(false);
  const [deletedAddressIds, setDeletedAddressIds] = useState<
    number[]
  >([]);
  const {
    control,
    trigger,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      cpf,
      full_name: full_name,
      phone,
      email,
      addresses:
        address?.length > 0
          ? address.sort((a, b) => a.id - b.id)
          : [
              {
                cep: '',
                street: '',
                number: '',
                city: '',
                state: '',
                complement: '',
                district: '',
              },
            ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'addresses',
    keyName: 'key',
  });

  const handleNext = async () => {
    const isValid = await trigger([
      'full_name',
      'email',
      'phone',
      'cpf',
    ]);
    if (isValid) {
      setStep(2);
    }
  };

  const fetchAddressByCep = async (cep: string, index: number) => {
    if (cep.length === 8) {
      try {
        const response = await fetch(
          `https://viacep.com.br/ws/${cep}/json/`,
        );
        const data = await response.json();

        if (!data.erro) {
          setValue(`addresses.${index}.street`, data.logradouro);
          setValue(`addresses.${index}.district`, data.bairro);
          setValue(`addresses.${index}.city`, data.localidade);
          setValue(`addresses.${index}.state`, data.uf);
        }
      } catch (error) {
        console.error('Erro ao buscar CEP:', error);
      }
    }
  };

  const handleRemove = (index: number) => {
    const addressToRemove = fields[index];

    if (
      addressToRemove.id &&
      typeof addressToRemove.id === 'number'
    ) {
      setDeletedAddressIds((prev) => [...prev, addressToRemove.id!]);
    }
    remove(index);
  };

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);

      if (deletedAddressIds.length > 0) {
        const { error: deleteError } = await supabase
          .from('address')
          .delete()
          .in('id', deletedAddressIds);
        if (deleteError) {
          return;
        }
      }

      const existingAddresses = data.addresses.filter(
        (addr) => typeof addr.id === 'number',
      );
      const newAddresses = data.addresses.filter(
        (addr) => typeof addr.id !== 'number',
      );

      if (existingAddresses.length > 0) {
        const { error: updateError } = await supabase
          .from('address')
          .upsert(
            existingAddresses.map((addr) => ({
              ...addr,
              user_id: profile?.id,
            })),
            { onConflict: 'id' },
          );
        if (updateError) {
          console.error('Erro ao atualizar endereços:', updateError);
          return;
        }
      }

      if (newAddresses.length > 0) {
        const { error: insertError } = await supabase
          .from('address')
          .insert(
            newAddresses.map((addr) => {
              const { id, ...addressWithoutId } = addr;
              return {
                ...addressWithoutId,
                user_id: profile?.id,
              };
            }),
          );
        if (insertError) {
          return;
        }
      }

      setDeletedAddressIds([]);
    } catch (error) {
      console.error('Erro geral:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: bgColor }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Box flex={1} padding="$5">
          <Heading size="xl" marginBottom="$4">
            Perfil
          </Heading>

          <HStack space="sm" marginBottom="$4">
            <Box flex={1}>
              <Box
                flex={1}
                height={4}
                borderRadius="$full"
                bg={step >= 1 ? '$primary500' : '$gray300'}
              />
            </Box>
            <Box
              flex={1}
              height={4}
              borderRadius="$full"
              bg={step >= 2 ? '$primary500' : '$gray300'}
            />
          </HStack>

          <Text size="sm" marginBottom="$4">
            Etapa {step} de 2
          </Text>

          {step === 1 && (
            <VStack space="md" flex={1}>
              <Heading size="md">Dados Pessoais</Heading>
              <Controller
                control={control}
                name="full_name"
                rules={{ required: 'Nome é obrigatório' }}
                render={({ field: { onChange, value } }) => (
                  <Input isDisabled>
                    <InputField
                      placeholder="Nome completo"
                      value={value}
                      onChangeText={onChange}
                    />
                  </Input>
                )}
              />
              {errors.full_name && (
                <Text color="$red500" size="xs">
                  {errors.full_name.message}
                </Text>
              )}

              <Controller
                control={control}
                name="cpf"
                rules={{ required: 'Cpf é obrigatório' }}
                render={({ field: { onChange, value } }) => (
                  <Input isDisabled>
                    <InputField
                      placeholder="CPF"
                      value={value}
                      onChangeText={onChange}
                    />
                  </Input>
                )}
              />
              {errors.cpf && (
                <Text color="$red500" size="xs">
                  {errors.cpf.message}
                </Text>
              )}

              <Controller
                control={control}
                name="email"
                rules={{ required: 'Email é obrigatório' }}
                render={({ field: { onChange, value } }) => (
                  <Input>
                    <InputField
                      placeholder="Email"
                      keyboardType="email-address"
                      value={value}
                      onChangeText={onChange}
                    />
                  </Input>
                )}
              />
              {errors.email && (
                <Text color="$red500" size="xs">
                  {errors.email.message}
                </Text>
              )}

              <Controller
                control={control}
                name="phone"
                rules={{ required: 'Telefone é obrigatório' }}
                render={({ field: { onChange, value } }) => (
                  <Input>
                    <InputField
                      placeholder="Telefone"
                      keyboardType="phone-pad"
                      value={value}
                      onChangeText={onChange}
                    />
                  </Input>
                )}
              />
              {errors.phone && (
                <Text color="$red500" size="xs">
                  {errors.phone.message}
                </Text>
              )}

              <Button marginTop="auto" onPress={handleNext}>
                <ButtonText>Próximo</ButtonText>
              </Button>
            </VStack>
          )}

          {step === 2 && (
            <VStack space="md" flex={1}>
              <HStack
                justifyContent="space-between"
                alignItems="center"
              >
                <Heading size="md">Endereços</Heading>
                <Button
                  size="sm"
                  onPress={() =>
                    append({
                      cep: '',
                      street: '',
                      number: '',
                      city: '',
                      state: '',
                      complement: '',
                      district: '',
                    })
                  }
                >
                  <Plus size={16} color="white" />
                </Button>
              </HStack>

              <ScrollView showsVerticalScrollIndicator={false}>
                {fields.map((field, index) => {
                  const validTrash = fields.length > 1 && index >= 1;
                  return (
                    <Box
                      key={field.key}
                      borderWidth={1}
                      borderColor="$gray300"
                      borderRadius="$md"
                      padding="$3"
                      marginBottom="$3"
                    >
                      <HStack
                        justifyContent="space-between"
                        marginBottom="$2"
                      >
                        <Text fontWeight="bold">
                          Endereço {index + 1}
                        </Text>
                        {validTrash && (
                          <Button
                            size="xs"
                            variant="outline"
                            onPress={() => handleRemove(index)}
                          >
                            <Trash2 size={14} color="red" />
                          </Button>
                        )}
                      </HStack>

                      <VStack space="sm">
                        <Controller
                          control={control}
                          name={`addresses.${index}.cep`}
                          rules={{ required: 'CEP é obrigatório' }}
                          render={({
                            field: { onChange, value },
                          }) => (
                            <Input>
                              <InputField
                                placeholder="CEP"
                                keyboardType="numeric"
                                value={value}
                                onChangeText={onChange}
                                onBlur={() =>
                                  fetchAddressByCep(value, index)
                                }
                              />
                            </Input>
                          )}
                        />
                        {errors.addresses?.[index]?.cep && (
                          <Text color="$red500" size="xs">
                            {errors.addresses[index].cep.message}
                          </Text>
                        )}
                        <Controller
                          control={control}
                          name={`addresses.${index}.street`}
                          rules={{ required: 'Rua é obrigatório' }}
                          render={({
                            field: { onChange, value },
                          }) => (
                            <Input>
                              <InputField
                                placeholder="Rua"
                                keyboardType="numeric"
                                value={value?.toString()}
                                onChangeText={onChange}
                              />
                            </Input>
                          )}
                        />

                        {errors.addresses?.[index]?.street && (
                          <Text color="$red500" size="xs">
                            {errors.addresses[index].street.message}
                          </Text>
                        )}

                        <Controller
                          control={control}
                          name={`addresses.${index}.number`}
                          rules={{ required: 'Número é obrigatório' }}
                          render={({
                            field: { onChange, value },
                          }) => (
                            <Input>
                              <InputField
                                placeholder="Número"
                                keyboardType="numeric"
                                value={value}
                                onChangeText={onChange}
                              />
                            </Input>
                          )}
                        />
                        {errors.addresses?.[index]?.number && (
                          <Text color="$red500" size="xs">
                            {errors.addresses[index].number.message}
                          </Text>
                        )}

                        <Controller
                          control={control}
                          name={`addresses.${index}.district`}
                          rules={{ required: 'Bairro é obrigatório' }}
                          render={({
                            field: { onChange, value },
                          }) => (
                            <Input>
                              <InputField
                                placeholder="Bairro"
                                value={value}
                                onChangeText={onChange}
                              />
                            </Input>
                          )}
                        />
                        {errors.addresses?.[index]?.district && (
                          <Text color="$red500" size="xs">
                            {errors.addresses[index].district.message}
                          </Text>
                        )}

                        <Controller
                          control={control}
                          name={`addresses.${index}.complement`}
                          render={({
                            field: { onChange, value },
                          }) => (
                            <Input>
                              <InputField
                                placeholder="Complemento"
                                value={value}
                                onChangeText={onChange}
                              />
                            </Input>
                          )}
                        />

                        <Controller
                          control={control}
                          name={`addresses.${index}.city`}
                          rules={{ required: 'Cidade é obrigatória' }}
                          render={({
                            field: { onChange, value },
                          }) => (
                            <Input>
                              <InputField
                                placeholder="Cidade"
                                value={value}
                                onChangeText={onChange}
                              />
                            </Input>
                          )}
                        />
                        {errors.addresses?.[index]?.city && (
                          <Text color="$red500" size="xs">
                            {errors.addresses[index].city.message}
                          </Text>
                        )}

                        <Controller
                          control={control}
                          name={`addresses.${index}.state`}
                          rules={{ required: 'Estado é obrigatório' }}
                          render={({
                            field: { onChange, value },
                          }) => (
                            <Input>
                              <InputField
                                placeholder="Estado"
                                value={value}
                                onChangeText={onChange}
                              />
                            </Input>
                          )}
                        />
                        {errors.addresses?.[index]?.state && (
                          <Text color="$red500" size="xs">
                            {errors.addresses[index].state.message}
                          </Text>
                        )}
                      </VStack>
                    </Box>
                  );
                })}
              </ScrollView>

              <Box
                gap={'$4'}
                height={0}
                display="flex"
                flexDirection="row"
                marginBottom={Platform.OS === 'ios' ? 0 : '$2'}
              >
                <Button
                  flex={1}
                  variant="outline"
                  onPress={() => setStep(1)}
                >
                  <ButtonText>Voltar</ButtonText>
                </Button>
                <Button
                  flex={1}
                  disabled={loading}
                  onPress={handleSubmit(onSubmit)}
                >
                  <ButtonText>
                    {loading ? 'Carregando...' : 'Salvar'}
                  </ButtonText>
                </Button>
              </Box>
            </VStack>
          )}
        </Box>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
