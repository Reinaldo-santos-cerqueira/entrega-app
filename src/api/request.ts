import { CartItem } from '@/hooks/useCartContext';
import { supabase } from '@/utils/supabase';
import { getProductById } from './products';
import {
  ICreateRequest,
  IRequest,
  RequestItem,
} from '@/types/product';

const createRequest = async (
  idUser: string,
  product: CartItem[],
  id_address: number,
  discount_amount: number = 0,
  promo_code_id?: number,
  freight: number = 0,
): Promise<ICreateRequest> => {
  const { data, error } = await supabase
    .from('request')
    .insert({
      id_user: idUser,
      id_address,
      discount_amount,
      freight,
    })
    .select('id');

  console.log(error);

  if (error) {
    return { message: error.message, code: error.code, error: true };
  }

  if (data && data.length > 0) {
    const productToSaveBd = product.map((item) => ({
      id_request: data[0].id,
      id_product: item.id,
      quantity: item.quantityCart,
    }));

    await supabase.from('request_item').insert(productToSaveBd);

    if (promo_code_id) {
      await supabase
        .from('promo_code_usage')
        .insert({ promo_code_id, user_id: idUser });

      await supabase.rpc('increment_promo_usage', {
        promo_id: promo_code_id,
      });
    }
  }

  return { error: false };
};

const getRequestItem = async (
  idRequest: number,
): Promise<RequestItem[]> => {
  const { data, error } = await supabase
    .from('request_item')
    .select('*')
    .eq('id_request', idRequest);

  if (error) {
    return [];
  }
  const requestWithItens: RequestItem[] = await Promise.all(
    data.map(async (item) => {
      const itemData = await getProductById(item.id_product);
      return {
        ...item,
        productData: itemData,
      };
    }),
  );
  return requestWithItens;
};

const getRequest = async (idUser: string): Promise<IRequest[]> => {
  const { data, error } = await supabase
    .from('request')
    .select('*')
    .eq('id_user', idUser)
    .order('created_at', { ascending: false });

  if (error) {
    return [];
  }
  const requestWithItens: IRequest[] = await Promise.all(
    data.map(async (item) => {
      const itemData = await getRequestItem(item.id);
      return {
        ...item,
        requestItem: itemData,
      };
    }),
  );

  return requestWithItens;
};

export { createRequest, getRequest };
