export type UserRole = "ADMIN" | "CUSTOMER" | "SELLER";

export type ProductSize = {
  product_size_id?: number;
  size_name: string;
  stock: number;
};

export type Product = {
  product_id: number;
  product_code: string;
  product_name: string;
  image_url: string;
  stock: number;
  price: number;
  offer_price?: number | null;
  description: string;
  sizes?: ProductSize[];
  category_id: number;
  critical_stock?: number;
};

export type Category = {
  category_id: number;
  category_name: string;
};

// Lo que la API devuelve de un usuario
export type User = {
  user_id: number;
  full_name: string;
  email: string;
  role: UserRole;
  account_status: "ACTIVE" | "INACTIVE";
  address: string | null;
  region: string | null;
  commune: string | null;
};

export type PublicUser = User;
export type NewUserPayload = Omit<User, "user_id" | "account_status"> & {
  password: string;
};
export type RegisterData = Omit<NewUserPayload, "role">;

export type ProductForm = {
  product_code: string;
  product_name: string;
  price: number;
  offer_price?: number | null;
  stock: number;
  description: string;
  sizes: ProductSize[];
  critical_stock: number;
  image_url: string;
  category_id: number;
};

// Fila del listado de usuarios del admin
export type UserRow = {
  user_id: number;
  full_name: string;
  email: string;
  role: string;
  account_status: string;
};

export type NewProduct = Omit<Product, "product_id">;
export type CartProduct = Product & {
  amount: number;
  selected_size?: string;
  product_size_id?: number;
};

// Órdenes
export type OrderStatus = "PENDING" | "PAID" | "CANCELLED" | "FAILED";

export type OrderItem = {
  product_id: number;
  product_size_id?: number | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
};

export type PaymentMethod = "MERCADOPAGO";

export type OrderSummary = {
  order_id: number;
  status: OrderStatus;
  payment_method?: PaymentMethod;
  total: number;
  created_at: string;
  customer_name: string;
  customer_email: string;
  address?: string;
  region?: string;
  commune?: string;
};

export type Order = OrderSummary & {
  address: string;
  region: string;
  commune: string;
  notes: string | null;
  items: OrderItem[];
};

export type CreateOrderPayload = {
  customer_name: string;
  customer_email: string;
  address: string;
  region: string;
  commune: string;
  notes: string;
  items: {
    product_id: number;
    product_size_id?: number;
    product_name?: string;
    quantity: number;
  }[];
};