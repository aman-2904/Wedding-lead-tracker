import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Download } from 'lucide-react'

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Reports & Exports</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Leads Export (CSV)</CardTitle>
            <CardDescription>
              Export a list of leads based on when they were added to the system.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action="/api/export/leads" method="GET" className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="from">From Date</Label>
                  <Input type="date" id="from" name="from" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="to">To Date</Label>
                  <Input type="date" id="to" name="to" />
                </div>
              </div>
              <Button type="submit" className="w-full sm:w-auto mt-2">
                <Download className="mr-2 h-4 w-4" />
                Download CSV
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
