export type Role = 'admin' | 'employee'

export interface Profile {
  id: string
  full_name: string
  email: string | null
  role: Role
  active: boolean
  created_at: string
}

export interface Category {
  id: string
  name: string
}

export interface Product {
  id: string
  category_id: string | null
  name: string
  flavor: string
  image_url: string | null
  purchase_price: number
  selling_price: number
  stock: number
  low_stock_at: number
  active: boolean
  created_at: string
}

/** What an employee is allowed to see about a product. */
export interface ShopProduct {
  id: string
  name: string
  flavor: string
  image_url: string | null
  selling_price: number
  category: string | null
  in_stock: boolean
}

export interface Sale {
  id: string
  product_id: string
  product_name: string
  employee_id: string | null
  quantity: number
  unit_price: number
  unit_cost: number
  created_at: string
}

export interface MySale {
  id: string
  product_name: string
  quantity: number
  unit_price: number
  created_at: string
  can_cancel: boolean
}

export interface Purchase {
  id: string
  product_id: string
  quantity: number
  unit_cost: number
  note: string | null
  created_at: string
}

export interface Stats {
  spent: number
  units_bought: number
  revenue: number
  cost_of_sold: number
  profit: number
  units_sold: number
  sales_count: number
  stock_units: number
  stock_value_cost: number
  stock_value_retail: number
  low_stock: number
  top_products: { name: string; units: number; revenue: number; profit: number }[]
  by_employee: { name: string; units: number; revenue: number }[]
}
