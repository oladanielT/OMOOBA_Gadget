'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, ShieldAlert, Ban, Trash2, CheckCircle } from 'lucide-react'

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/users')
      setUsers(data.data || [])
    } catch (error) {
      console.error('Failed to fetch users', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRole = async (id: string, role: string) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${id}/role`, { role })
      fetchUsers()
    } catch (error) {
      console.error('Failed to update role', error)
    }
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${id}/status`, { status })
      fetchUsers()
    } catch (error) {
      console.error('Failed to update status', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this user?')) return
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${id}`)
      fetchUsers()
    } catch (error) {
      console.error('Failed to delete user', error)
    }
  }

  const ROLES = [
    'CUSTOMER', 'SUPER_ADMIN', 'ADMIN', 'INVENTORY_MANAGER', 
    'SALES_MANAGER', 'REPAIR_MANAGER', 'CUSTOMER_SUPPORT', 'MARKETING_MANAGER'
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users & Roles</h1>
          <p className="text-sm text-muted-foreground">Manage your staff and customer accounts.</p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="relative w-80">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search users by name or email..." className="pl-8" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Name</th>
                  <th className="h-10 px-4 font-medium">Email</th>
                  <th className="h-10 px-4 font-medium">Role</th>
                  <th className="h-10 px-4 font-medium">Status</th>
                  <th className="h-10 px-4 font-medium">Joined</th>
                  <th className="h-10 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">Loading users...</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">No users found.</td></tr>
                ) : users.map(user => (
                  <tr key={user.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 font-medium">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {user.email}
                    </td>
                    <td className="p-4">
                      <select 
                        className="h-8 w-40 rounded-md border border-input bg-background px-2 text-xs"
                        value={user.role}
                        onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                      >
                        {ROLES.map(role => (
                          <option key={role} value={role}>{role.replace('_', ' ')}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        user.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground text-xs">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right space-x-2 flex justify-end">
                      {user.status === 'ACTIVE' ? (
                        <Button variant="ghost" size="icon" className="text-red-600" onClick={() => handleUpdateStatus(user.id, 'SUSPENDED')} title="Suspend">
                          <Ban className="size-4" />
                        </Button>
                      ) : (
                        <Button variant="ghost" size="icon" className="text-green-600" onClick={() => handleUpdateStatus(user.id, 'ACTIVE')} title="Activate">
                          <CheckCircle className="size-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => handleDelete(user.id)} title="Delete">
                        <Trash2 className="size-4" />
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
