export type Profile = {
  id: string
  full_name: string | null
  email: string | null
  role: 'admin' | 'branch_head' | 'sales_staff' | 'viewer'
  branch_id: string | null
  sales_owner_id: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type Branch = {
  id: string
  name: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export type SalesOwner = {
  id: string
  name: string
  branch_id: string | null
  user_id: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type Stage = {
  id: string
  name: string
  sort_order: number
  is_open: boolean
  created_at: string
}

export type Lead = {
  id: string
  lead_number: number
  date_added: string
  client_name: string
  phone: string | null
  wedding_date: string | null
  wedding_end_date: string | null
  tentative_date: string | null
  rooms_required: number | null
  is_non_veg: boolean | null
  alcohol_required: boolean | null
  wedding_city: string | null
  guests: number | null
  budget: number | null
  stage_id: string
  owner_id: string | null
  branch_id: string | null
  hotel_venue: string | null
  next_follow_up: string | null
  notes: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  // Joins
  stages?: Stage | null
  branches?: Branch | null
  sales_owners?: SalesOwner | null
}
