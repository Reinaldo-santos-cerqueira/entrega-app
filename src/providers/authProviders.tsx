import { AuthContext } from '@/hooks/useAuthContext';
import { supabase } from '@/utils/supabase';
import type { Session } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PropsWithChildren, useEffect, useState } from 'react';

export default function AuthProvider({
  children,
}: PropsWithChildren) {
  const [session, setSession] = useState<
    Session | undefined | null
  >();
  const [profile, setProfile] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchSession = async () => {
      setIsLoading(true);

      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        console.error('Error fetching session:', error);
      }

      setSession(session);

      if (session?.access_token) {
        await AsyncStorage.setItem(
          'access_token',
          session.access_token,
        );
      }

      setIsLoading(false);
    };

    fetchSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);

      if (session?.access_token) {
        await AsyncStorage.setItem(
          'access_token',
          session.access_token,
        );
      } else {
        await AsyncStorage.removeItem('access_token');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setProfile(null);
      return;
    }

    let cancelled = false;

    const fetchProfile = async () => {
      setIsLoading(true);

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      const { data: dataAddress } = await supabase
        .from('address')
        .select('*')
        .eq('user_id', session.user.id);

      if (!cancelled) {
        setProfile(data ? { ...data, address: dataAddress ?? [] } : null);
        setIsLoading(false);
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id]);

  const refreshProfile = async () => {
    if (session) {
      setIsLoading(true);
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      const { data: dataAddress } = await supabase
        .from('address')
        .select('*')
        .eq('user_id', session.user.id);

      setProfile({ ...data, address: dataAddress });
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        profile,
        isLoggedIn: session != undefined,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
