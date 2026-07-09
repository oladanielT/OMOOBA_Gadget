'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Wrench, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatNaira } from '@/lib/products'

export default function RepairsPage() {
  const [repairs, setRepairs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [activeRepair, setActiveRepair] = useState<any>(null)
  
  const [updateData, setUpdateData] = useState({
    status: '',
    estimatedCost: '',
    assignedTechnician: ''
  })

  useEffect(() => {
    fetchRepairs()
  }, [])

  const fetchRepairs = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/repairs')
      setRepairs(data.data || [])
    } catch (error) {
      console.error('Failed to fetch repairs', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenUpdate = (repair: any) => {
    setActiveRepair(repair)
    setUpdateData({
      status: repair.status,
      estimatedCost: repair.estimatedCost || '',
      assignedTechnician: repair.assignedTechnician || ''
    })
    setOpen(true)
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeRepair) return
    try {
      await axios.put(`http://localhost:5000/api/admin/repairs/${activeRepair.id}`, {
        status: updateData.status,
        estimatedCost: updateData.estimatedCost ? Number(updateData.estimatedCost) : null,
        assignedTechnician: updateData.assignedTechnician
      })
      setOpen(false)
      fetchRepairs()
    } catch (error) {
      console.error('Failed to update repair', error)
      alert('Failed to update repair ticket')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUBMITTED': return 'bg-yellow-100 text-yellow-700'
      case 'DIAGNOSING': return 'bg-blue-100 text-blue-700'
      case 'REPAIRING': return 'bg-purple-100 text-purple-700'
      case 'COMPLETED': return 'bg-green-100 text-green-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Repair Centre</h1>
          <p className="text-sm text-muted-foreground">Manage customer device repair tickets.</p>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Repair Ticket {activeRepair?.ticketNumber}</DialogTitle>
          </DialogHeader>
          {activeRepair && (
            <form onSubmit={handleUpdate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  value={updateData.status}
                  onChange={e => setUpdateData({...updateData, status: e.target.value})}
                >
                  <option value="SUBMITTED">Submitted</option>
                  <option value="DIAGNOSING">Diagnosing</option>
                  <option value="REPAIRING">Repairing</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Estimated Cost (₦)</label>
                <Input 
                  type="number" 
                  value={updateData.estimatedCost} 
                  onChange={e => setUpdateData({...updateData, estimatedCost: e.target.value})}
                  placeholder="e.g. 15000"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Assigned Technician</label>
                <Input 
                  value={updateData.assignedTechnician} 
                  onChange={e => setUpdateData({...updateData, assignedTechnician: e.target.value})}
                  placeholder="e.g. John Doe"
                />
              </div>
              <Button type="submit" className="w-full">Save Changes</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="relative w-80">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search ticket number or customer..." className="pl-8" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Ticket</th>
                  <th className="h-10 px-4 font-medium">Customer</th>
                  <th className="h-10 px-4 font-medium">Device</th>
                  <th className="h-10 px-4 font-medium">Booking</th>
                  <th className="h-10 px-4 font-medium">Problem</th>
                  <th className="h-10 px-4 font-medium">Status</th>
                  <th className="h-10 px-4 font-medium">Est. Cost</th>
                  <th className="h-10 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="p-4 text-center text-muted-foreground">Loading repairs...</td></tr>
                ) : repairs.length === 0 ? (
                  <tr><td colSpan={8} className="p-4 text-center text-muted-foreground">No repair tickets found.</td></tr>
                ) : repairs.map(repair => (
                  <tr key={repair.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 font-bold">#{repair.ticketNumber}</td>
                    <td className="p-4">
                      {repair.customer?.firstName} {repair.customer?.lastName}
                      <p className="text-xs text-muted-foreground">{repair.customer?.email}</p>
                    </td>
                    <td className="p-4 font-medium">
                      {repair.deviceType && <p className="text-xs text-muted-foreground">{repair.deviceType}</p>}
                      {repair.deviceBrand} {repair.deviceModel}
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">
                      <p>{repair.issueCategory || '-'}</p>
                      <p>{repair.serviceMode === 'PICKUP' ? 'Pickup' : 'Drop-off'}</p>
                      {repair.preferredDate && <p>{new Date(repair.preferredDate).toLocaleDateString()} {repair.preferredTime}</p>}
                      {repair.images?.length > 0 && <p>{repair.images.length} photo(s)</p>}
                    </td>
                    <td className="p-4 text-muted-foreground max-w-[200px] truncate" title={repair.problemDescription}>
                      {repair.problemDescription}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(repair.status)}`}>
                        {repair.status}
                      </span>
                    </td>
                    <td className="p-4 font-medium">
                      {repair.estimatedCost ? formatNaira(repair.estimatedCost) : '-'}
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="outline" size="sm" onClick={() => handleOpenUpdate(repair)}>
                        <Wrench className="mr-2 size-3" /> Update
                      </Button>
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
