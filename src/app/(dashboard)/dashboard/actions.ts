'use server'

import { createClient } from '@/lib/supabase/server'

export async function getDashboardData() {
  const supabase = await createClient()

  // Fetch leads and their relationships
  const { data: leads, error } = await supabase
    .from('leads')
    .select(`
      *,
      stages (id, name, sort_order, is_open),
      branches (id, name),
      sales_owners (id, name)
    `)

  if (error || !leads) {
    console.error('Error fetching dashboard data:', error)
    return null
  }

  // Define Metrics
  let totalLiveLeads = 0
  let pipelineValue = 0
  let weddingsBooked = 0
  let bookedValue = 0
  let lostLeads = 0

  const todayStr = new Date().toISOString().split('T')[0]
  let overdueFollowUps = 0
  let dueTodayFollowUps = 0
  let next7DaysFollowUps = 0
  let noFollowUpDate = 0

  const pipelineByStage: Record<string, { leads: number, value: number, sort_order: number }> = {}
  const branchPerformance: Record<string, { liveLeads: number, openValue: number, booked: number, bookedValue: number }> = {}
  const ownerPerformance: Record<string, { liveLeads: number, openValue: number, booked: number, overdue: number }> = {}

  leads.forEach((lead: any) => {
    const stage = lead.stages?.name || 'Unknown'
    const stageOpen = lead.stages?.is_open
    const sortOrder = lead.stages?.sort_order || 99
    const branch = lead.branches?.name || 'Unassigned'
    const owner = lead.sales_owners?.name || 'Unassigned'
    const budget = lead.budget || 0

    // Init tracking objects
    if (!pipelineByStage[stage]) pipelineByStage[stage] = { leads: 0, value: 0, sort_order: sortOrder }
    if (!branchPerformance[branch]) branchPerformance[branch] = { liveLeads: 0, openValue: 0, booked: 0, bookedValue: 0 }
    if (!ownerPerformance[owner]) ownerPerformance[owner] = { liveLeads: 0, openValue: 0, booked: 0, overdue: 0 }

    pipelineByStage[stage].leads += 1

    if (stageOpen) {
      totalLiveLeads += 1
      pipelineValue += budget
      pipelineByStage[stage].value += budget
      branchPerformance[branch].liveLeads += 1
      branchPerformance[branch].openValue += budget
      ownerPerformance[owner].liveLeads += 1
      ownerPerformance[owner].openValue += budget

      // Follow up logic (only for open leads)
      if (!lead.next_follow_up) {
        noFollowUpDate += 1
      } else {
        const followUp = lead.next_follow_up
        if (followUp < todayStr) {
          overdueFollowUps += 1
          ownerPerformance[owner].overdue += 1
        } else if (followUp === todayStr) {
          dueTodayFollowUps += 1
        } else {
          const diffDays = Math.ceil((new Date(followUp).getTime() - new Date(todayStr).getTime()) / (1000 * 3600 * 24))
          if (diffDays <= 7) next7DaysFollowUps += 1
        }
      }
    } else {
      if (stage === 'Booked') {
        weddingsBooked += 1
        bookedValue += budget
        pipelineByStage[stage].value += budget
        branchPerformance[branch].booked += 1
        branchPerformance[branch].bookedValue += budget
        ownerPerformance[owner].booked += 1
      } else if (stage === 'Lost') {
        lostLeads += 1
      }
    }
  })

  const winRate = weddingsBooked + lostLeads > 0 
    ? ((weddingsBooked / (weddingsBooked + lostLeads)) * 100).toFixed(1) 
    : 0

  const avgBookedBudget = weddingsBooked > 0 ? (bookedValue / weddingsBooked) : 0

  // Format data for Recharts
  const stageChartData = Object.keys(pipelineByStage)
    .sort((a, b) => pipelineByStage[a].sort_order - pipelineByStage[b].sort_order)
    .map(stage => ({
      name: stage,
      Leads: pipelineByStage[stage].leads,
      Value: pipelineByStage[stage].value
    }))

  const branchChartData = Object.keys(branchPerformance).map(branch => ({
    name: branch,
    ...branchPerformance[branch]
  }))

  const ownerChartData = Object.keys(ownerPerformance).map(owner => ({
    name: owner,
    ...ownerPerformance[owner]
  }))

  return {
    kpis: {
      totalLiveLeads,
      pipelineValue,
      weddingsBooked,
      bookedValue,
      winRate,
      avgBookedBudget,
      overdueFollowUps,
      dueTodayFollowUps,
      next7DaysFollowUps,
      noFollowUpDate
    },
    stageChartData,
    branchChartData,
    ownerChartData
  }
}
