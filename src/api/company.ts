import { supabase } from '@/utils/supabase';

export type Company = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  shipping_cost: number;
};

export async function getCompany(): Promise<Company | null> {
  const { data, error } = await supabase
    .from('company')
    .select('id, name, latitude, longitude, shipping_cost')
    .limit(1)
    .single();

  if (error) {
    console.error('Erro ao buscar company:', error);
    return null;
  }
  return data;
}
