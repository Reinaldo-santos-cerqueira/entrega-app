import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { GluestackUIProvider } from '@gluestack-ui/themed';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { gluestackTheme } from '@/theme';
import AuthProvider from '@/providers/authProviders';

import '../global.css';
import { CartProvider } from '@/providers/cartProviders';

export default function RootLayout() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return (
    <SafeAreaProvider>
      <GluestackUIProvider
        config={gluestackTheme}
        colorMode={isDark ? 'dark' : 'light'}
      >
        <AuthProvider>
          <CartProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: {
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                },
              }}
            />
            <StatusBar style={isDark ? 'light' : 'dark'} />
          </CartProvider>
        </AuthProvider>
      </GluestackUIProvider>
    </SafeAreaProvider>
  );
}
