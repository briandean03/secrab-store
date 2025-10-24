// import { StripeElementStyle } from '@stripe/stripe-js';

export type Category =
  | 'Engine Parts'
  | 'Transmission'
  | 'Brakes'
  | 'Suspension'
  | 'Electrical'
  | 'Body Parts'
  | 'Interior'
  | 'Wheels & Tires'
  | 'Exhaust'
  | 'Cooling System';
export type Condition = 'New' | 'Used' | 'Refurbished';

export interface Part {
  category: any;
  condition: any;
  store: any;
  id: number;
  name: string;
  slug: string;
  permalink: string;
  date_created: string;
  date_created_gmt: string;
  date_modified: string;
  date_modified_gmt: string;
  type: string;
  status: string;
  featured: boolean;
  catalog_visibility: string;
  description: string;
  short_description?: string;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  date_on_sale_from: string | null;
  date_on_sale_from_gmt: string | null;
  date_on_sale_to: string | null;
  date_on_sale_to_gmt: string | null;
  price_html: string;
  on_sale: boolean;
  purchasable: boolean;
  total_sales: number;
  virtual: boolean;
  downloadable: boolean;
  downloads: any[];
  download_limit: number;
  download_expiry: number;
  external_url: string;
  button_text: string;
  tax_status: string;
  tax_class: string;
  manage_stock: boolean;
  stock_quantity: number | null;
  stock_status: string;
  backorders: string;
  backorders_allowed: boolean;
  backordered: boolean;
  sold_individually: boolean;
  weight: string;
  dimensions: {
    length: string;
    width: string;
    height: string;
  };
  shipping_required: boolean;
  shipping_taxable: boolean;
  shipping_class: string;
  shipping_class_id: number;
  reviews_allowed: boolean;
  average_rating: string;
  rating_count: number;
  related_ids: number[];
  upsell_ids: number[];
  cross_sell_ids: number[];
  parent_id: number;
  purchase_note: string;
  categories: CategoryType[];
  tags: any[];
  attributes: any[];
  default_attributes: any[];
  variations: any[];
  grouped_products: any[];
  menu_order: number;
  meta_data?: Array<{
    id?: number;
    key: string;
    value: any;
  }>;
  // change by: Brian - Enhanced Part interface with additional fields for fuzzy search
  brand?: string;
  model?: string;
  startYear: number | string;
  endYear: number | string;
  engine?: string;
  mnfId?: string;
  productDescription?: string;
  fuelType?: string;
  transmission?: string;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  email: string;
  country: string;
  isInternational: boolean;
  city: string;
  countryCode: string;
  addressLine1: string;
  addressLine2?: string;
  area: string;
  building: string;
  landMark?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface ShippingRate {
  id: string;
  service: string;
  price: number;
  estimatedDays: string;
  provider: string;
}

export interface StripeConfig {
  publishableKey: string;
  appearance: {
    theme: string;
    variables: {
      colorPrimary: string;
      colorBackground: string;
      colorText: string;
      colorDanger: string;
      fontFamily: string;
      spacingUnit: string;
      borderRadius: string;
    };
  };
}


export interface CategoryType {
  value: number;
  label: string;
}