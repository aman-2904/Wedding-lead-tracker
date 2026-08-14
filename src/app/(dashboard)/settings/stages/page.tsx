import { getSettingsData } from '../data-actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default async function StagesPage() {
  const { stages } = await getSettingsData()

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Manage Stages</CardTitle>
            <CardDescription>Configure the pipeline stages for leads.</CardDescription>
          </div>
          <Button>Add Stage</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Stage Name</TableHead>
                <TableHead>Pipeline Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stages.map(stage => (
                <TableRow key={stage.id}>
                  <TableCell>{stage.sort_order}</TableCell>
                  <TableCell className="font-medium">{stage.name}</TableCell>
                  <TableCell>{stage.is_open ? 'Open (Live)' : 'Closed'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">Edit</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
