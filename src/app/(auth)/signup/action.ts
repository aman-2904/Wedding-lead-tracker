'use server'

import { createClient } from '@/lib/supabase/server'
import { createClient as createSupabaseAdmin } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const full_name = formData.get('full_name') as string

  // Note: For a production B2B app, signup might require invitation, 
  // but we will implement open signup for now.
  const { data: authData, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
      }
    }
  })

  if (error) {
    return redirect('/signup?message=Could not create user')
  }

  // Create a profile automatically using the service role to bypass RLS
  const supabaseAdmin = createSupabaseAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  await supabaseAdmin.from('profiles').insert({
    id: authData.user?.id,
    email: email,
    full_name: full_name,
    role: 'admin' // By default make them admin for this MVP so they can test everything
  })

  // Usually Supabase handles email verification. If disabled, they might be logged in directly.
  return redirect('/signup?success=Account created! Please check your email to verify your account or login directly.')
}
