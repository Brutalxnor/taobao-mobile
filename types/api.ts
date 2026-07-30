// Local copy of the backend's API DTO shapes (spec §11: "each frontend keeps its own copy").

export interface ProductPublic {
  id: string;
  internalSku: string;
  titleAr: string;
  descriptionAr: string | null;
  categoryId: string | null;
  priceSar: number;
  images: { id: string; url: string; isPrimary: boolean }[];
  variants: {
    id: string;
    color?: string;
    imageDescriptionAr?: string;
    size?: string;
    model?: string;
    priceSar: number;
    stock?: number;
  }[];
  moq: { enabled: boolean; quantity?: number };
  shipWeightG: number;
  status: "draft" | "active" | "hidden" | "out_of_stock";
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string | null;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  children: Category[];
}

export interface CartItemInput {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface QuoteItemResult {
  productId: string;
  variantId?: string;
  unitPriceSar: number;
  quantity: number;
  lineTotalSar: number;
  weightG: number;
}

export interface MoqViolation {
  productId: string;
  requiredQty: number;
  requestedQty: number;
}

export interface QuoteResult {
  items: QuoteItemResult[];
  subtotalSar: number;
  shippingSar: number;
  totalSar: number;
  totalWeightG: number;
  moqViolations: MoqViolation[];
  fxStale: boolean;
}

export type OrderStatus =
  | "pending"
  | "sent_to_whatsapp"
  | "confirmed"
  | "purchasing"
  | "shipped"
  | "completed"
  | "cancelled";

export interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  title_ar: string;
  unit_price_sar: number;
  quantity: number;
  weight_g: number;
  line_total_sar: number;
}

export interface OrderRow {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_phone: string;
  status: OrderStatus;
  total_weight_g: number;
  subtotal_sar: number;
  shipping_sar: number;
  total_sar: number;
  whatsapp_msg_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderDetail extends OrderRow {
  items: OrderItemRow[];
}

export interface CreateOrderResult {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  totalSar: number;
}

export type UserRole = "super_admin" | "admin" | "china_operator" | "customer";

export interface AuthProfile {
  id: string;
  email: string | null;
  fullName: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string | null;
  user: AuthProfile;
}

export interface AiSearchResponse {
  blocked: boolean;
  reason?: string;
  results: ProductPublic[];
  interpreted?: { category?: string; sizeMin?: string; priceMaxSar?: number };
}

export interface ApiListMeta {
  page: number;
  limit: number;
  total: number;
  fxStale?: boolean;
}

export interface ApiListResponse<T> {
  data: T[];
  meta: ApiListMeta;
}

export interface ApiItemResponse<T> {
  data: T;
  meta?: { fxStale?: boolean };
}
