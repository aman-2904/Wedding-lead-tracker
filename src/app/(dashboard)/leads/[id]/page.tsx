import { getLead, updateLeadFollowUp, getStages } from './actions'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

function calculateAge(dateAdded: string) {
  const diffTime = Math.abs(new Date().getTime() - new Date(dateAdded).getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  return diffDays;
}

export default async function LeadDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const [data, stages] = await Promise.all([
    getLead(resolvedParams.id),
    getStages()
  ])
  
  if (!data) {
    notFound()
  }

  const { lead, activities } = data

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {lead.client_name}
          </h1>
          <p className="text-muted-foreground">Lead #{lead.lead_number}</p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-1">
          {lead.stages?.name || 'Unknown Stage'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Client Info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Client Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Phone:</span>
              <span className="font-medium">{lead.phone || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Wedding Dates:</span>
              <span className="font-medium">
                {lead.wedding_date && lead.wedding_end_date 
                  ? `${lead.wedding_date} to ${lead.wedding_end_date}` 
                  : lead.wedding_date || lead.wedding_end_date || '-'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Wedding City:</span>
              <span className="font-medium">{lead.wedding_city || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Guests:</span>
              <span className="font-medium">{lead.guests || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Budget:</span>
              <span className="font-medium">
                {lead.budget ? `₹${lead.budget.toLocaleString('en-IN')}` : '-'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Sales Info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Sales Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Owner:</span>
              <span className="font-medium">{lead.sales_owners?.name || 'Unassigned'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Branch:</span>
              <span className="font-medium">{lead.branches?.name || 'Unassigned'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date Added:</span>
              <span className="font-medium">{lead.date_added}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Age:</span>
              <span className="font-medium">{calculateAge(lead.date_added)} days</span>
            </div>
          </CardContent>
        </Card>

        {/* Venue Info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Venue & Requirements
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Hotel/Venue:</span>
              <span className="font-medium">{lead.hotel_venue || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tentative Date:</span>
              <span className="font-medium">{lead.tentative_date || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Rooms Required:</span>
              <span className="font-medium">{lead.rooms_required || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Food Preference:</span>
              <span className="font-medium">{lead.is_non_veg ? 'Non-Veg' : 'Veg Only'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Alcohol:</span>
              <span className="font-medium">{lead.alcohol_required ? 'Required' : 'Not Required'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Next Follow-up:</span>
              <span className="font-medium">{lead.next_follow_up || 'Not Set'}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Update Form */}
        <Card>
          <CardHeader>
            <CardTitle>Log Activity & Update</CardTitle>
            <CardDescription>Update the next follow-up date, stage, or log a note.</CardDescription>
          </CardHeader>
          <CardContent>
            <form key={lead.updated_at} action={updateLeadFollowUp} className="grid gap-4">
              <input type="hidden" name="lead_id" value={lead.id} />
              
              <div className="grid gap-2">
                <Label htmlFor="stage_id">Pipeline Stage</Label>
                <select 
                  id="stage_id" 
                  name="stage_id" 
                  defaultValue={lead.stage_id}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                >
                  {stages.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="next_follow_up">Next Follow-up Date</Label>
                <Input 
                  id="next_follow_up" 
                  name="next_follow_up" 
                  type="date" 
                  defaultValue={lead.next_follow_up || ''}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="note">Activity Note</Label>
                <textarea 
                  id="note" 
                  name="note"
                  placeholder="Had a call, sent email, etc..."
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                />
              </div>

              <Button type="submit" className="w-full mt-2">
                Save & Log Activity
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Activity Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Activity History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activities recorded yet.</p>
              ) : (
                activities.map((activity: any) => (
                  <div key={activity.id} className="flex gap-4 text-sm border-l-2 border-primary/20 pl-4 py-1 relative">
                    <div className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-primary" />
                    <div className="w-20 text-muted-foreground shrink-0 text-xs mt-0.5 flex flex-col">
                      <span>{new Date(activity.created_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short'
                      })}</span>
                      <span className="text-[10px] opacity-75">{new Date(activity.created_at).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit'
                      })}</span>
                    </div>
                    <div>
                      <span className="font-medium capitalize text-primary">{activity.activity_type}: </span>
                      <span className="text-muted-foreground">{activity.content}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
