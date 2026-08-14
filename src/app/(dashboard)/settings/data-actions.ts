'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getSettingsData() {
  const supabase = await createClient()

  const [stagesRes, branchesRes, ownersRes] = await Promise.all([
    supabase.from('stages').select('*').order('sort_order', { ascending: true }),
    supabase.from('branches').select('*').order('created_at', { ascending: false }),
    supabase.from('sales_owners').select('*, branches(name)').order('created_at', { ascending: false })
  ])

  return {
    stages: stagesRes.data || [],
    branches: branchesRes.data || [],
    owners: ownersRes.data || []
  }
}
