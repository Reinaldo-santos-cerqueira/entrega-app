import { Session } from '@supabase/supabase-js';
import { createContext, useContext } from 'react';
export interface Address {
  id: number;
  user_id: string;
  cep: string;
  street: string;
  number: string;
  city: string;
  state: string;
  complement: string;
  district: string;
}
interface UserProfile {
  address: Address[];
  cpf: string;
  created_at: string;
  email: string;
  full_name: string;
  id: string;
  phone: string;
  updated_at: string | null;
}

export type AuthData = {
  session?: Session | null;
  profile?: UserProfile | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  refreshProfile: () => Promise<void>;
};

export const AuthContext = createContext<AuthData>({
  session: undefined,
  profile: undefined,
  isLoading: true,
  isLoggedIn: false,
  refreshProfile: async () => {},
});

export const useAuthContext = () => useContext(AuthContext);
