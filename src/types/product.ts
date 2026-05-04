export type Product = {
  id: number;
  title: string;
  price: number;
  describe: string;
  itens: string[];
  image: string;
  active: boolean;
  quantityStock: number;
};
export interface ICreateRequest {
  message?: string;
  code?: string;
  error: boolean;
}
export type RequestItem = {
  id: number;
  id_request: number;
  id_product: number;
  quantity: number;
  productData?: Product;
};

export type IRequest = {
  id: number;
  id_user: string;
  created_at: string;
  status: string;
  discount_amount: number;
  freight: number;
  requestItem?: RequestItem[];
};
