const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function syncProfiles() {
  console.log('Syncing profiles...')
  
  // Get all users
  const { data: authData, error: authError } = await supabase.auth.admin.listUsers()
  
  if (authError) {
    console.error('Error fetching users:', authError)
    return
  }
  
  const users = authData.users
  console.log(`Found ${users.length} users.`)
  
  for (const user of users) {
    // Check if profile exists
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
      
    if (!profile) {
      console.log(`Creating profile for ${user.email}...`)
      const { error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || user.email.split('@')[0],
          role: 'admin' // Make them admin so they can test everything
        })
        
      if (insertError) {
        console.error(`Failed to create profile for ${user.email}:`, insertError)
      } else {
        console.log(`Successfully created profile for ${user.email}`)
      }
    } else if (!profile.role || profile.role !== 'admin') {
      console.log(`Updating role to admin for ${user.email}...`)
      await supabase
        .from('profiles')
        .update({ role: 'admin' })
        .eq('id', user.id)
    } else {
      console.log(`Profile for ${user.email} is already synced.`)
    }
  }
  
  console.log('Sync complete!')
}

syncProfiles()
