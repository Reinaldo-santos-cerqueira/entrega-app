import { Product } from '@/types/product';
import { supabase } from '@/utils/supabase';

const getProduct = async (): Promise<Product[]> => {
  const { data, error } = await supabase
    .from('product')
    .select('*')
    .order('id');
  if (error) {
    return [];
  }

  return data || [];
};

const getProductById = async (
  idProduct: number,
): Promise<Product | null> => {
  const { data, error } = await supabase
    .from('product')
    .select('*')
    .eq('id', idProduct)
    .single();

  if (error) {
    return null;
  }

  return data;
};

export { getProduct, getProductById };
