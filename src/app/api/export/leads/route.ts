import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { format } from 'date-fns'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const from = searchParams.get('from')
  const to = searchParams.get('to')

  const supabase = await createClient()

  let query = supabase
    .from('leads')
    .select(`
      id, lead_number, date_added, client_name, phone, wedding_date, wedding_end_date, tentative_date, rooms_required, is_non_veg, alcohol_required, wedding_city, guests, budget,
      hotel_venue, next_follow_up, notes, created_at,
      stages:stage_id (name),
      branches:branch_id (name),
      sales_owners:owner_id (name)
    `)
    .order('created_at', { ascending: false })

  if (from) {
    query = query.gte('date_added', from)
  }
  if (to) {
    query = query.lte('date_added', to)
  }

  const { data, error } = await query

  if (error || !data) {
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
  }

  // Create CSV header
  const headers = [
    'Lead #', 'Date Added', 'Client Name', 'Phone', 'Wedding Start Date', 'Wedding End Date', 'Tentative Date', 'Rooms Required', 'Non-Veg', 'Alcohol', 'City', 'Guests', 'Budget',
    'Stage', 'Branch', 'Sales Owner', 'Hotel/Venue', 'Next Follow-up', 'Notes'
  ]

  // Create CSV rows
  const rows = data.map(lead => [
    lead.lead_number,
    lead.date_added,
    `"${lead.client_name?.replace(/"/g, '""') || ''}"`,
    `"${lead.phone || ''}"`,
    lead.wedding_date || '',
    lead.wedding_end_date || '',
    `"${lead.tentative_date || ''}"`,
    lead.rooms_required || '',
    lead.is_non_veg ? 'Yes' : 'No',
    lead.alcohol_required ? 'Yes' : 'No',
    `"${lead.wedding_city || ''}"`,
    lead.guests || '',
    lead.budget || '',
    `"${(lead.stages as any)?.name || ''}"`,
    `"${(lead.branches as any)?.name || ''}"`,
    `"${(lead.sales_owners as any)?.name || ''}"`,
    `"${lead.hotel_venue || ''}"`,
    lead.next_follow_up || '',
    `"${(lead.notes || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.join(','))
  ].join('\n')

  const timestamp = format(new Date(), 'yyyy-MM-dd-HHmm')
  
  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="leads_export_${timestamp}.csv"`
    }
  })
}
