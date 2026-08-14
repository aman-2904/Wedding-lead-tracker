'use server'

import { createClient } from '@/lib/supabase/server'
import { Lead } from '@/types/database'

export async function getFollowUps() {
  const supabase = await createClient()

  // Fetch all open leads
  const { data: leads, error } = await supabase
    .from('leads')
    .select(`
      *,
      stages!inner (id, name, is_open),
      branches (id, name),
      sales_owners (id, name)
    `)
    .eq('stages.is_open', true)

  if (error || !leads) {
    console.error('Error fetching follow-ups:', error)
    return { overdue: [], today: [], upcoming: [], noDate: [] }
  }

  const todayStr = new Date().toISOString().split('T')[0]
  const todayDate = new Date(todayStr)
  
  const overdue: Lead[] = []
  const today: Lead[] = []
  const upcoming: Lead[] = []
  const noDate: Lead[] = []

  leads.forEach((lead: any) => {
    if (!lead.next_follow_up) {
      noDate.push(lead)
    } else {
      const followUpStr = lead.next_follow_up
      if (followUpStr < todayStr) {
        overdue.push(lead)
      } else if (followUpStr === todayStr) {
        today.push(lead)
      } else {
        upcoming.push(lead)
      }
    }
  })

  // Sort upcoming ascending
  upcoming.sort((a, b) => new Date(a.next_follow_up!).getTime() - new Date(b.next_follow_up!).getTime())
  
  // Sort overdue descending (most overdue first? or oldest first)
  overdue.sort((a, b) => new Date(a.next_follow_up!).getTime() - new Date(b.next_follow_up!).getTime())

  return { overdue, today, upcoming, noDate }
}
