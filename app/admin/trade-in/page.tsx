'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Repeat, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatNaira } from '@/lib/products'

export default function TradeInPage() {
  const [tradeIns, setTradeIns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [activeTradeIn, setActiveTradeIn] = useState<any>(null)
  
  const [updateData, setUpdateData] = useState({
    status: '',
    estimatedValue: ''
  })

  useEffect(() => {
    fetchTradeIns()
  }, [])

  const fetchTradeIns = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/trade-ins')
      setTradeIns(data.data || [])
    } catch (error) {
      console.error('Failed to fetch trade-ins', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenUpdate = (tradeIn: any) => {
    setActiveTradeIn(tradeIn)
    setUpdateData({
      status: tradeIn.status,
      estimatedValue: tradeIn.estimatedValue || ''
    })
    setOpen(true)
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeTradeIn) return
    try {
      await axios.put(`http://localhost:5000/api/admin/trade-ins/${activeTradeIn.id}`, {
        status: updateData.status,
        estimatedValue: updateData.estimatedValue ? Number(updateData.estimatedValue) : null
      })
      setOpen(false)
      fetchTradeIns()
    } catch (error) {
      console.error('Failed to update trade-in', error)
      alert('Failed to update trade-in ticket')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUBMITTED': return 'bg-yellow-100 text-yellow-700'
      case 'INSPECTING': return 'bg-blue-100 text-blue-700'
      case 'OFFER_MADE': return 'bg-purple-100 text-purple-700'
      case 'ACCEPTED': return 'bg-green-100 text-green-700'
      case 'REJECTED': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Trade-In Requests</h1>
          <p className="text-sm text-muted-foreground">Manage customer device trade-in valuations and offers.</p>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Evaluate Trade-In: {activeTradeIn?.deviceName}</DialogTitle>
          </DialogHeader>
          {activeTradeIn && (
            <form onSubmit={handleUpdate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  value={updateData.status}
                  onChange={e => setUpdateData({...updateData, status: e.target.value})}
                >
                  <option value="SUBMITTED">Submitted</option>
                  <option value="INSPECTING">Inspecting</option>
                  <option value="OFFER_MADE">Offer Made</option>
                  <option value="ACCEPTED">Offer Accepted</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Estimated Value (₦)</label>
                <Input 
                  type="number" 
                  value={updateData.estimatedValue} 
                  onChange={e => setUpdateData({...updateData, estimatedValue: e.target.value})}
                  placeholder="e.g. 250000"
                />
                <p className="text-xs text-muted-foreground">This is the amount offered to the customer for their device.</p>
              </div>
              <Button type="submit" className="w-full">Send Offer / Update</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="relative w-80">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search customer or device..." className="pl-8" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Date</th>
                  <th className="h-10 px-4 font-medium">Customer</th>
                  <th className="h-10 px-4 font-medium">Device Name</th>
                  <th className="h-10 px-4 font-medium">Condition</th>
                  <th className="h-10 px-4 font-medium">Status</th>
                  <th className="h-10 px-4 font-medium">Offer Value</th>
                  <th className="h-10 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">Loading trade-ins...</td></tr>
                ) : tradeIns.length === 0 ? (
                  <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">No trade-in requests found.</td></tr>
                ) : tradeIns.map(trade => (
                  <tr key={trade.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 text-muted-foreground">
                      {new Date(trade.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {trade.customer?.firstName} {trade.customer?.lastName}
                      <p className="text-xs text-muted-foreground">{trade.customer?.email}</p>
                    </td>
                    <td className="p-4 font-medium">
                      {trade.deviceName}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {trade.condition}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(trade.status)}`}>
                        {trade.status}
                      </span>
                    </td>
                    <td className="p-4 font-medium">
                      {trade.estimatedValue ? formatNaira(trade.estimatedValue) : 'Pending Offer'}
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="outline" size="sm" onClick={() => handleOpenUpdate(trade)}>
                        <Repeat className="mr-2 size-3" /> Evaluate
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
