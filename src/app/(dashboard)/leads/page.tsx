import Link from 'next/link'
import { getLeads } from './actions'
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

function calculateAge(dateAdded: string) {
  const diffTime = Math.abs(new Date().getTime() - new Date(dateAdded).getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  return diffDays;
}

export default async function LeadsPage() {
  const leads = await getLeads()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
        <Link href="/leads/new" className={buttonVariants({ variant: 'default' })}>New Lead</Link>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">#</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Budget</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Age</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  No leads found.
                </TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell className="font-medium">
                    {lead.lead_number}
                  </TableCell>
                  <TableCell>{lead.client_name}</TableCell>
                  <TableCell>{lead.wedding_city || '-'}</TableCell>
                  <TableCell>
                    {lead.budget
                      ? new Intl.NumberFormat('en-IN', {
                          style: 'currency',
                          currency: 'INR',
                          maximumFractionDigits: 0,
                        }).format(lead.budget)
                      : '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{lead.stages?.name || 'Unknown'}</Badge>
                  </TableCell>
                  <TableCell>{lead.sales_owners?.name || '-'}</TableCell>
                  <TableCell>{calculateAge(lead.date_added)}d</TableCell>
                  <TableCell className="text-right">
                    <Link href={`/leads/${lead.id}`} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>View</Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
