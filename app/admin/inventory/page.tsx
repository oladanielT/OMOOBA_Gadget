'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Save, Loader2 } from 'lucide-react'

export default function InventoryPage() {
  const [inventory, setInventory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [changes, setChanges] = useState<{ [key: string]: { quantity?: string, warehouseLocation?: string } }>({})

  useEffect(() => {
    fetchInventory()
  }, [])

  const fetchInventory = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/inventory')
      setInventory(data.data || [])
    } catch (error) {
      console.error('Failed to fetch inventory', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (id: string, field: string, value: string) => {
    setChanges(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value
      }
    }))
  }

  const handleSave = async () => {
    const updates = Object.entries(changes).map(([id, values]) => {
      const original = inventory.find(i => i.id === id)
      return {
        id,
        quantity: values.quantity !== undefined ? values.quantity : original.quantity,
        warehouseLocation: values.warehouseLocation !== undefined ? values.warehouseLocation : original.warehouseLocation
      }
    })

    if (updates.length === 0) return

    setSaving(true)
    try {
      await axios.put('http://localhost:5000/api/admin/inventory', { updates })
      setChanges({})
      alert('Inventory updated successfully!')
      fetchInventory()
    } catch (error) {
      console.error('Failed to update inventory', error)
      alert('Failed to update inventory')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory</h1>
          <p className="text-sm text-muted-foreground">Manage product stock levels and locations.</p>
        </div>
        <Button onClick={handleSave} disabled={saving || Object.keys(changes).length === 0}>
          {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="relative w-80">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search SKU or product..." className="pl-8" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Product</th>
                  <th className="h-10 px-4 font-medium">SKU</th>
                  <th className="h-10 px-4 font-medium">Quantity</th>
                  <th className="h-10 px-4 font-medium">Location</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} className="p-4 text-center text-muted-foreground">Loading inventory...</td></tr>
                ) : inventory.length === 0 ? (
                  <tr><td colSpan={4} className="p-4 text-center text-muted-foreground">No inventory items found.</td></tr>
                ) : inventory.map(inv => (
                  <tr key={inv.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 font-medium">{inv.product?.name}</td>
                    <td className="p-4 text-muted-foreground">{inv.product?.sku}</td>
                    <td className="p-4">
                      <Input 
                        type="number" 
                        value={changes[inv.id]?.quantity ?? inv.quantity} 
                        onChange={(e) => handleInputChange(inv.id, 'quantity', e.target.value)}
                        className="w-24" 
                      />
                    </td>
                    <td className="p-4">
                      <Input 
                        value={changes[inv.id]?.warehouseLocation ?? inv.warehouseLocation ?? ''} 
                        onChange={(e) => handleInputChange(inv.id, 'warehouseLocation', e.target.value)}
                        className="w-40" 
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
