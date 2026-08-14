'use server'

import { createClient } from '@/lib/supabase/server'
import { Lead } from '@/types/database'
import { revalidatePath } from 'next/cache'

export async function getLead(id: string) {
  const supabase = await createClient()

  const { data: lead, error } = await supabase
    .from('leads')
    .select(`
      *,
      stages (id, name, sort_order, is_open),
      branches (id, name),
      sales_owners (id, name)
    `)
    .eq('id', id)
    .single()

  if (error || !lead) {
    return null
  }

  const { data: activities } = await supabase
    .from('lead_activities')
    .select('*')
    .eq('lead_id', id)
    .order('created_at', { ascending: false })

  return { lead: lead as unknown as Lead, activities: activities || [] }
}

export async function updateLeadFollowUp(formData: FormData) {
  const supabase = await createClient()
  
  const lead_id = formData.get('lead_id') as string
  const next_follow_up = formData.get('next_follow_up') as string || null
  const stage_id = formData.get('stage_id') as string || null
  const note = formData.get('note') as string

  if (!lead_id) throw new Error('Lead ID missing')

  const updates: any = {}
  if (next_follow_up !== null) updates.next_follow_up = next_follow_up
  if (stage_id !== null) updates.stage_id = stage_id

  if (Object.keys(updates).length > 0) {
    const { error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', lead_id)
      
    if (error) {
      console.error(error)
      throw new Error('Failed to update lead')
    }
  }

  if (note) {
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('lead_activities').insert({
      lead_id,
      user_id: user?.id,
      activity_type: 'note',
      content: note
    })
  }

  revalidatePath(`/leads/${lead_id}`)
}

export async function getStages() {
  const supabase = await createClient()
  const { data } = await supabase.from('stages').select('*').order('sort_order', { ascending: true })
  return data || []
}
