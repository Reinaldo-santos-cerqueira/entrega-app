import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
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
} from '@gluestack-ui/themed';
import { supabase } from '@/utils/supabase';
import { TextField } from '@/components/textField';
import { useForm, Controller } from 'react-hook-form';

type FormData = {
  email: string;
  password: string;
};

export default function LoginScreen() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const [loading, setLoading] = useState(false);
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        router.replace('/(tabs)');
      }
    };

    checkSession();
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      setErrorMessage(error.message);
      setShowDialog(true);
    } else {
      router.replace('/(tabs)');
    }
    setLoading(false);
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
        <Box
          flex={1}
          justifyContent="center"
          flexDirection="row"
          alignItems="center"
        >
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

          <Button
            size="lg"
            width="100%"
            onPress={handleSubmit(onSubmit)}
            isDisabled={loading}
          >
            <ButtonText>
              {loading ? 'Entrando...' : 'Entrar'}
            </ButtonText>
          </Button>

          <Pressable
            onPress={() => router.push('/signup')}
            flexDirection="row"
            gap={'$0.5'}
          >
            <Text textAlign="center">Não tem conta?</Text>
            <Text color="$primary500" textDecorationLine="underline">
              Cadastre-se
            </Text>
          </Pressable>
        </VStack>
      </VStack>

      <AlertDialog
        isOpen={showDialog}
        onClose={() => setShowDialog(false)}
      >
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading size="lg">Erro</Heading>
          </AlertDialogHeader>
          <AlertDialogBody>
            <Text>{errorMessage}</Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button onPress={() => setShowDialog(false)}>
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
