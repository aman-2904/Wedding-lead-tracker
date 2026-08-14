import Link from 'next/link'
import { getFollowUps } from './actions'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Lead } from '@/types/database'

function FollowUpTable({ leads, emptyMessage }: { leads: Lead[], emptyMessage: string }) {
  if (leads.length === 0) {
    return <div className="p-4 text-center text-sm text-muted-foreground">{emptyMessage}</div>
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Client</TableHead>
          <TableHead>Stage</TableHead>
          <TableHead>Follow-up Date</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {leads.map((lead) => (
          <TableRow key={lead.id}>
            <TableCell className="font-medium">{lead.client_name}</TableCell>
            <TableCell>{lead.stages?.name}</TableCell>
            <TableCell>{lead.next_follow_up || 'None'}</TableCell>
            <TableCell>{lead.sales_owners?.name || 'Unassigned'}</TableCell>
            <TableCell className="text-right">
              <Link href={`/leads/${lead.id}`} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Open</Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export default async function FollowUpsPage() {
  const { overdue, today, upcoming, noDate } = await getFollowUps()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Follow-ups</h1>
      </div>

      <div className="grid gap-6">
        <div className="rounded-md border border-destructive/50 bg-card overflow-hidden">
          <div className="bg-destructive/10 px-4 py-2 border-b border-destructive/20 font-semibold text-destructive flex justify-between items-center">
            Overdue
            <Badge variant="destructive">{overdue.length}</Badge>
          </div>
          <FollowUpTable leads={overdue} emptyMessage="No overdue follow-ups." />
        </div>

        <div className="rounded-md border border-amber-500/50 bg-card overflow-hidden">
          <div className="bg-amber-500/10 px-4 py-2 border-b border-amber-500/20 font-semibold text-amber-600 flex justify-between items-center">
            Due Today
            <Badge className="bg-amber-500 hover:bg-amber-600">{today.length}</Badge>
          </div>
          <FollowUpTable leads={today} emptyMessage="No follow-ups due today." />
        </div>

        <div className="rounded-md border border-blue-500/50 bg-card overflow-hidden">
          <div className="bg-blue-500/10 px-4 py-2 border-b border-blue-500/20 font-semibold text-blue-600 flex justify-between items-center">
            Upcoming
            <Badge className="bg-blue-500 hover:bg-blue-600">{upcoming.length}</Badge>
          </div>
          <FollowUpTable leads={upcoming} emptyMessage="No upcoming follow-ups." />
        </div>

        <div className="rounded-md border bg-card overflow-hidden">
          <div className="bg-muted px-4 py-2 border-b font-semibold flex justify-between items-center">
            No Follow-up Date
            <Badge variant="secondary">{noDate.length}</Badge>
          </div>
          <FollowUpTable leads={noDate} emptyMessage="All open leads have a follow-up date." />
        </div>
      </div>
    </div>
  )
}
