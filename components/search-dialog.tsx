'use client'

import * as React from 'react'
import { Search } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function SearchDialog() {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Search">
          <Search className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <div className="flex items-center border-b pb-4">
            <Search className="mr-2 size-5 text-muted-foreground" />
            <Input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands, categories..." 
              className="border-0 focus-visible:ring-0 px-0 shadow-none text-lg"
            />
          </div>
        </DialogHeader>
        <div className="p-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-4">Trending Searches</h3>
          <div className="flex flex-wrap gap-2">
            {['iPhone 15 Pro', 'MacBook Pro', 'Samsung S24', 'Student Laptops'].map(term => (
              <Button key={term} variant="secondary" size="sm" onClick={() => setQuery(term)}>
                {term}
              </Button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
