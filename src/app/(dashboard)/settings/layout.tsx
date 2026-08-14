import Link from 'next/link'
import { ReactNode } from 'react'

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <aside className="w-full md:w-64 shrink-0">
          <nav className="flex flex-col gap-2">
            <Link 
              href="/settings" 
              className="px-4 py-2 hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
            >
              Profile
            </Link>
            <Link 
              href="/settings/branches" 
              className="px-4 py-2 hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
            >
              Branches
            </Link>
            <Link 
              href="/settings/owners" 
              className="px-4 py-2 hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
            >
              Sales Owners
            </Link>
            <Link 
              href="/settings/stages" 
              className="px-4 py-2 hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
            >
              Stages
            </Link>
          </nav>
        </aside>
        
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  )
}
