'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function getFormData() {
  const supabase = await createClient()

  const [stagesRes, branchesRes, ownersRes] = await Promise.all([
    supabase.from('stages').select('id, name, sort_order').order('sort_order', { ascending: true }),
    supabase.from('branches').select('id, name').eq('is_active', true),
    supabase.from('sales_owners').select('id, name, branch_id').eq('is_active', true)
  ])

  return {
    stages: stagesRes.data || [],
    branches: branchesRes.data || [],
    owners: ownersRes.data || []
  }
}

export async function createLead(formData: FormData): Promise<void> {
  const supabase = await createClient()

  const client_name = formData.get('client_name') as string
  const phone = formData.get('phone') as string
  const wedding_date = formData.get('wedding_date') as string || null
  const wedding_end_date = formData.get('wedding_end_date') as string || null
  const tentative_date = formData.get('tentative_date') as string || null
  const rooms_required = formData.get('rooms_required') ? parseInt(formData.get('rooms_required') as string) : null
  const is_non_veg = formData.get('is_non_veg') === 'true'
  const alcohol_required = formData.get('alcohol_required') === 'true'
  const wedding_city = formData.get('wedding_city') as string
  const guests = formData.get('guests') ? parseInt(formData.get('guests') as string) : null
  const budget = formData.get('budget') ? parseFloat(formData.get('budget') as string) : null
  const stage_id = formData.get('stage_id') as string
  const branch_id = formData.get('branch_id') as string || null
  const owner_id = formData.get('owner_id') as string || null
  const notes = formData.get('notes') as string
  
  const { data: { user } } = await supabase.auth.getUser()

  const { data, error } = await supabase.from('leads').insert({
    client_name,
    phone,
    wedding_date,
    wedding_end_date,
    tentative_date,
    rooms_required,
    is_non_veg,
    alcohol_required,
    wedding_city,
    guests,
    budget,
    stage_id,
    branch_id,
    owner_id,
    notes,
    created_by: user?.id
  }).select().single()

  if (error) {
    console.error('Error creating lead:', error)
    throw new Error('Failed to create lead')
  }

  // Create an initial activity
  if (data) {
    await supabase.from('lead_activities').insert({
      lead_id: data.id,
      user_id: user?.id,
      activity_type: 'note',
      content: 'Lead created.'
    })
  }

  redirect(`/leads/${data.id}`)
}
