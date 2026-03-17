import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '@/utils/supabase';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import {
  Box,
  VStack,
  Button,
  ButtonText,
  Text,
  Pressable,
  EyeIcon,
  EyeOffIcon,
  Image,
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  Heading,
  LockIcon,
  MailIcon,
  PhoneIcon,
  Icon,
} from '@gluestack-ui/themed';
import { TextField } from '@/components/textField';
import { useForm, Controller } from 'react-hook-form';
import { IdCard, User } from 'lucide-react-native';

type FormData = {
  email: string;
  password: string;
  confirmPassword: string;
  cpf: string;
  full_name: string;
  phone: string;
};

export default function SignUpScreen() {
  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      cpf: '',
      full_name: '',
      phone: '',
    },
  });

  const [loading, setLoading] = useState(false);
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [secureTextEntry2, setSecureTextEntry2] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [dialogType, setDialogType] = useState<'error' | 'success'>(
    'error',
  );
  const router = useRouter();

  const password = watch('password');

  const onSubmit = async (data: FormData) => {
    setLoading(true);

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          cpf: data.cpf,
          phone: data.phone,
        },
      },
    });

    if (error) {
      setDialogType('error');
      setDialogMessage(error.message);
      setShowDialog(true);
    } else {
      setDialogType('success');
      setDialogMessage('Verifique seu email para confirmar a conta');
      setShowDialog(true);
    }
    setLoading(false);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    if (dialogType === 'success') {
      router.push('/login');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
    <Box
      flex={1}
      justifyContent="center"
      padding="$5"
      bg="$background"
    >
      <VStack space="lg" flex={1}>
        <Box flex={1} justifyContent="center" alignItems="center">
          <Image
            flex={1}
            source={require('../assets/app_entrega_logo.png')}
            alt="Logo"
            resizeMode="contain"
            size="full"
          />
        </Box>

        <VStack
          space="lg"
          alignItems="center"
          width={'100%'}
          marginBottom={'$10'}
        >
          <Controller
            control={control}
            rules={{
              required: 'Nome é obrigatório',
              minLength: 5,
            }}
            render={({ field: { onChange, value } }) => (
              <TextField
                value={value}
                setValue={onChange}
                placeholder="Nome completo"
                LeftIcon={() => <Icon as={User} />}
                error={!!errors.full_name}
                errorMessage={errors.full_name?.message}
              />
            )}
            name="full_name"
          />

          <Controller
            control={control}
            rules={{
              required: 'Email é obrigatório',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Email inválido',
              },
            }}
            render={({ field: { onChange, value } }) => (
              <TextField
                value={value}
                setValue={onChange}
                placeholder="Email"
                LeftIcon={() => <MailIcon />}
                error={!!errors.email}
                errorMessage={errors.email?.message}
              />
            )}
            name="email"
          />

          <Controller
            control={control}
            rules={{
              required: 'CPF é obrigatório',
              minLength: 5,
            }}
            render={({ field: { onChange, value } }) => (
              <TextField
                value={value}
                setValue={onChange}
                placeholder="CPF"
                LeftIcon={() => <Icon as={IdCard} />}
                error={!!errors.cpf}
                errorMessage={errors.cpf?.message}
              />
            )}
            name="cpf"
          />

          <Controller
            control={control}
            rules={{
              required: 'Telefone é obrigatório',
              minLength: 5,
            }}
            render={({ field: { onChange, value } }) => (
              <TextField
                value={value}
                setValue={onChange}
                placeholder="Telefone"
                LeftIcon={() => <PhoneIcon />}
                error={!!errors.cpf}
                errorMessage={errors.cpf?.message}
              />
            )}
            name="phone"
          />

          <Controller
            control={control}
            rules={{
              required: 'Senha é obrigatória',
              minLength: {
                value: 8,
                message: 'Senha deve ter no mínimo 8 caracteres',
              },
              pattern: {
                value:
                  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                message:
                  'Senha deve conter maiúscula, minúscula, número e caractere especial',
              },
            }}
            render={({ field: { onChange, value } }) => (
              <TextField
                value={value}
                setValue={onChange}
                placeholder="Senha"
                secureTextEntry={secureTextEntry}
                RightIcon={() => (
                  <Pressable
                    onPress={() =>
                      setSecureTextEntry(!secureTextEntry)
                    }
                  >
                    {secureTextEntry ? <EyeIcon /> : <EyeOffIcon />}
                  </Pressable>
                )}
                LeftIcon={() => <LockIcon />}
                error={!!errors.password}
                errorMessage={errors.password?.message}
              />
            )}
            name="password"
          />

          <Controller
            control={control}
            rules={{
              required: 'Confirme sua senha',
              validate: (value) =>
                value === password || 'As senhas não coincidem',
            }}
            render={({ field: { onChange, value } }) => (
              <TextField
                value={value}
                setValue={onChange}
                placeholder="Confirmar Senha"
                secureTextEntry={secureTextEntry2}
                RightIcon={() => (
                  <Pressable
                    onPress={() =>
                      setSecureTextEntry2(!secureTextEntry2)
                    }
                  >
                    {secureTextEntry2 ? <EyeIcon /> : <EyeOffIcon />}
                  </Pressable>
                )}
                LeftIcon={() => <LockIcon />}
                error={!!errors.confirmPassword}
                errorMessage={errors.confirmPassword?.message}
              />
            )}
            name="confirmPassword"
          />

          <Button
            size="lg"
            width="100%"
            onPress={handleSubmit(onSubmit)}
            isDisabled={loading}
          >
            <ButtonText>
              {loading ? 'Criando...' : 'Criar Conta'}
            </ButtonText>
          </Button>

          <Pressable
            onPress={() => router.push('/login')}
            flexDirection="row"
            gap={'$0.5'}
          >
            <Text textAlign="center">Já tem conta?</Text>
            <Text color="$primary500" textDecorationLine="underline">
              Faça login
            </Text>
          </Pressable>
        </VStack>
      </VStack>

      <AlertDialog isOpen={showDialog} onClose={handleCloseDialog}>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading size="lg">
              {dialogType === 'error' ? 'Erro' : 'Sucesso'}
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody>
            <Text>{dialogMessage}</Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button onPress={handleCloseDialog}>
              <ButtonText>OK</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Box>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
