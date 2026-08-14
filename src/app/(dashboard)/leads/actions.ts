'use server'

import { createClient } from '@/lib/supabase/server'
import { Lead } from '@/types/database'

export async function getLeads(): Promise<Lead[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('leads')
    .select(`
      *,
      stages (id, name, sort_order, is_open),
      branches (id, name),
      sales_owners (id, name)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching leads:', error)
    return []
  }

  return data as unknown as Lead[]
}
