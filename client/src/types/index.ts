// Shapes of the API's JSON responses (server/models).

export type Role = 'user' | 'admin';

export interface Image {
  public_id: string;
  url: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: Image;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  _id: string;
  user: string;
  name: string;
  rating: number;
  comment: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  ratings: number;
  images: Image[];
  category: string;
  stock: number;
  numOfReviews: number;
  reviews?: Review[];
  user: string;
  createdAt: string;
  updatedAt: string;
}

export type ProductSort = 'newest' | 'price_asc' | 'price_desc' | 'rating';

export interface ProductQuery {
  keyword?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  maxStock?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

export interface ProductsPage {
  products: Product[];
  productCount: number;
  filteredProductsCount: number;
  resultsPerPage: number;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images: Image[];
}

export interface CartItem {
  _id?: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface Cart {
  _id: string | null;
  user: string;
  products: CartItem[];
  totalPrice: number;
}

export interface ShippingInfo {
  address: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  phoneNo: string;
}

export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered';

export interface OrderItem {
  _id?: string;
  product: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  _id: string;
  shippingInfo: Omit<ShippingInfo, 'pinCode' | 'phoneNo'> & { pinCode: number; phoneNo: number };
  orderItems: OrderItem[];
  user: string | Pick<User, '_id' | 'name' | 'email'>;
  paymentInfo: {
    /** Missing on orders from before Razorpay (their id starts with COD- or DEMO-CARD-). */
    method?: PaymentMethod;
    /** COD reference, the Razorpay order id until paid, then the Razorpay payment id. */
    id: string;
    status: PaymentStatus | (string & {});
    razorpayOrderId?: string;
  };
  paidAt?: string;
  itemsPrice: number;
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
  orderStatus: string;
  deliveredAt?: string;
  createdAt: string;
}

export type PaymentMethod = 'cod' | 'razorpay';

/** "Pending": cash on delivery, collected on delivery. "Awaiting payment": unpaid online order. */
export type PaymentStatus = 'Pending' | 'Awaiting payment' | 'Paid';

/** What the API returns for opening Razorpay Checkout. Amount is in paise. */
export interface RazorpayCheckout {
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
}

/** An order plus, for an unpaid online order, what Checkout needs to take the payment. */
export interface OrderWithPayment {
  order: Order;
  payment?: RazorpayCheckout;
}

export interface PaymentConfig {
  razorpay: { enabled: boolean };
}
