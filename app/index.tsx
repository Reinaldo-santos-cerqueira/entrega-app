import { useAuthContext } from '@/hooks/useAuthContext';
import { Redirect } from 'expo-router';

export default function Index() {
  const { profile } = useAuthContext();
  return <Redirect href="/login" />;
}
