import Link from 'next/link'
import { signup } from './action'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string, success?: string }>
}) {
  const resolvedParams = await searchParams;
  
  return (
    <div className="flex h-screen w-full items-center justify-center px-4 bg-muted/40">
      <Card className="mx-auto max-w-sm w-full">
        <CardHeader>
          <CardTitle className="text-2xl">Sign Up</CardTitle>
          <CardDescription>
            Create an account to start managing leads
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={signup}>
            <div className="grid gap-4">
              {resolvedParams?.message && (
                <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
                  {resolvedParams.message}
                </div>
              )}
              {resolvedParams?.success && (
                <div className="bg-primary/15 text-primary text-sm p-3 rounded-md">
                  {resolvedParams.success}
                </div>
              )}
              <div className="grid gap-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  type="text"
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" required />
              </div>
              <Button type="submit" className="w-full">
                Sign Up
              </Button>
              <div className="mt-4 text-center text-sm">
                Already have an account?{' '}
                <Link href="/login" className="underline">
                  Login
                </Link>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
