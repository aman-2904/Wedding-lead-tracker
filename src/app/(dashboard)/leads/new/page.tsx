import { getFormData, createLead } from './actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

export default async function NewLeadPage() {
  const { stages, branches, owners } = await getFormData()

  return (
    <div className="flex flex-col gap-4 max-w-2xl mx-auto w-full">
      <Card>
        <CardHeader>
          <CardTitle>Create New Lead</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createLead} className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="client_name">Client Name *</Label>
                <Input id="client_name" name="client_name" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="wedding_date">Wedding Start Date</Label>
                <Input id="wedding_date" name="wedding_date" type="date" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="wedding_end_date">Wedding End Date</Label>
                <Input id="wedding_end_date" name="wedding_end_date" type="date" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tentative_date">Tentative Date</Label>
                <Input id="tentative_date" name="tentative_date" placeholder="e.g. Winter 2026" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rooms_required">Rooms Required</Label>
                <Input id="rooms_required" name="rooms_required" type="number" min="0" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="wedding_city">Wedding City</Label>
                <Input id="wedding_city" name="wedding_city" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="guests">Guests</Label>
                <Input id="guests" name="guests" type="number" min="0" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="budget">Budget (₹)</Label>
                <Input id="budget" name="budget" type="number" min="0" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="stage_id">Stage *</Label>
                <select 
                  id="stage_id" 
                  name="stage_id" 
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                >
                  {stages.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="is_non_veg" name="is_non_veg" value="true" />
                <Label htmlFor="is_non_veg" className="font-normal text-sm">Non-Veg Food Required</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="alcohol_required" name="alcohol_required" value="true" />
                <Label htmlFor="alcohol_required" className="font-normal text-sm">Alcohol Required</Label>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="branch_id">Branch</Label>
                <select 
                  id="branch_id" 
                  name="branch_id"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                >
                  <option value="">None</option>
                  {branches.map(branch => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="owner_id">Sales Owner</Label>
                <select 
                  id="owner_id" 
                  name="owner_id"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                >
                  <option value="">None</option>
                  {owners.map(owner => (
                    <option key={owner.id} value={owner.id}>{owner.name}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <textarea 
                id="notes" 
                name="notes"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
              />
            </div>

            <Button type="submit" className="w-full mt-4">
              Create Lead
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
