import { getProfile, updateProfile } from './actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

export default async function SettingsPage() {
  const profile = await getProfile()

  if (!profile) {
    return <div>Could not load profile.</div>
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>My Profile</CardTitle>
          <CardDescription>
            Update your personal information.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateProfile} className="grid gap-4 max-w-sm">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={profile.email || ''} disabled />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input id="full_name" name="full_name" defaultValue={profile.full_name || ''} />
            </div>
            
            <Button type="submit" className="w-full">
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Access & Role</CardTitle>
          <CardDescription>
            Your current permissions in the system.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex justify-between items-center py-2 border-b">
            <span className="font-medium text-muted-foreground">Role</span>
            <Badge variant="secondary" className="capitalize">{profile.role.replace('_', ' ')}</Badge>
          </div>
          <div className="flex justify-between items-center py-2 border-b">
            <span className="font-medium text-muted-foreground">Branch</span>
            <span>{profile.branches?.name || 'All Branches'}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b">
            <span className="font-medium text-muted-foreground">Sales Owner Alias</span>
            <span>{profile.sales_owners?.name || 'N/A'}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
