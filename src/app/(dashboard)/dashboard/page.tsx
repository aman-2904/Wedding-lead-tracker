import { getDashboardData } from './actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PipelineStageChart, PipelineValueChart, BranchPerformanceChart, OwnerPerformanceChart } from '@/components/dashboard/Charts'
import { Activity, IndianRupee, Users, Target, PhoneMissed, PhoneForwarded, Calendar, CalendarX } from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const data = await getDashboardData()

  if (!data) {
    return <div className="p-4 text-center">Failed to load dashboard data.</div>
  }

  const { kpis, stageChartData } = data

  const formatRupee = (val: number) => `₹${val.toLocaleString('en-IN')}`

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
      </div>

      {/* Primary KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Live Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpis.totalLiveLeads}</div>
            <p className="text-xs text-muted-foreground">Active in pipeline</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatRupee(kpis.pipelineValue)}</div>
            <p className="text-xs text-muted-foreground">Open potential value</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weddings Booked</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpis.weddingsBooked}</div>
            <p className="text-xs text-muted-foreground">
              {kpis.winRate}% win rate
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Booked Value</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatRupee(kpis.bookedValue)}</div>
            <p className="text-xs text-muted-foreground">
              Avg {formatRupee(kpis.avgBookedBudget)} per booking
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Action Today */}
      <h2 className="text-xl font-semibold tracking-tight mt-4">Action Today</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link href="/follow-ups" className="transition-transform hover:scale-[1.02]">
          <Card className="border-destructive/50 bg-destructive/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-destructive">Overdue</CardTitle>
              <PhoneMissed className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{kpis.overdueFollowUps}</div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/follow-ups" className="transition-transform hover:scale-[1.02]">
          <Card className="border-amber-500/50 bg-amber-500/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-amber-600">Due Today</CardTitle>
              <PhoneForwarded className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{kpis.dueTodayFollowUps}</div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/follow-ups" className="transition-transform hover:scale-[1.02]">
          <Card className="border-blue-500/50 bg-blue-500/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-600">Next 7 Days</CardTitle>
              <Calendar className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{kpis.next7DaysFollowUps}</div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/follow-ups" className="transition-transform hover:scale-[1.02]">
          <Card className="bg-muted/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">No Follow-up</CardTitle>
              <CalendarX className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpis.noFollowUpDate}</div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Charts */}
      <h2 className="text-xl font-semibold tracking-tight mt-4">Pipeline by Stage</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <PipelineStageChart data={stageChartData} />
        <PipelineValueChart data={stageChartData} />
      </div>

      {/* Team Performance */}
      <h2 className="text-xl font-semibold tracking-tight mt-4">Team & Branch Performance</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <BranchPerformanceChart data={data.branchChartData} />
        <OwnerPerformanceChart data={data.ownerChartData} />
      </div>

    </div>
  )
}
