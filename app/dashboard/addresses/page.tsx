'use client'

import { useEffect, useState } from 'react'
import { Plus, MapPin, Star, Trash2 } from 'lucide-react'
import { getAddresses, deleteAddress, setDefaultAddress, createAddress } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { toast } from '@/components/ui/toast'

const addressSchema = z.object({
  streetAddress: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().optional(),
  country: z.string().min(2, 'Country is required'),
  isDefault: z.boolean().default(false),
})

type AddressFormInput = z.input<typeof addressSchema>
type AddressFormValues = z.output<typeof addressSchema>

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const form = useForm<AddressFormInput, any, AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      streetAddress: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'Nigeria',
      isDefault: false,
    },
  })

  useEffect(() => {
    fetchAddresses()
  }, [])

  const fetchAddresses = async () => {
    try {
      const response = await getAddresses()
      if (response.success) {
        setAddresses(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch addresses', error)
      toast.error('Failed to load addresses')
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: AddressFormValues) => {
    try {
      const response = await createAddress(data)
      if (response.success) {
        toast.success('Address added successfully')
        setIsDialogOpen(false)
        form.reset()
        fetchAddresses()
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to add address')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return
    try {
      await deleteAddress(id)
      toast.success('Address deleted')
      fetchAddresses()
    } catch (error) {
      toast.error('Failed to delete address')
    }
  }

  const handleSetDefault = async (id: string) => {
    try {
      await setDefaultAddress(id)
      toast.success('Default address updated')
      fetchAddresses()
    } catch (error) {
      toast.error('Failed to set default address')
    }
  }

  if (isLoading) {
    return <div className="flex h-32 items-center justify-center">Loading addresses...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Address Book</h2>
          <p className="text-sm text-muted-foreground">
            Manage your delivery addresses
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Address
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Address</DialogTitle>
              <DialogDescription>
                Add a new delivery address to your account.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="streetAddress">Street Address</Label>
                <Input id="streetAddress" {...form.register('streetAddress')} />
                {form.formState.errors.streetAddress && (
                  <p className="text-sm text-destructive">{form.formState.errors.streetAddress.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" {...form.register('city')} />
                  {form.formState.errors.city && (
                    <p className="text-sm text-destructive">{form.formState.errors.city.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input id="state" {...form.register('state')} />
                  {form.formState.errors.state && (
                    <p className="text-sm text-destructive">{form.formState.errors.state.message}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input id="postalCode" {...form.register('postalCode')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" {...form.register('country')} />
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <input 
                  type="checkbox" 
                  id="isDefault" 
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  {...form.register('isDefault')} 
                />
                <Label htmlFor="isDefault">Set as default address</Label>
              </div>
              <div className="pt-4 flex justify-end">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? 'Saving...' : 'Save Address'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {addresses.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
          <MapPin className="h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No addresses found</h3>
          <p className="mb-4 text-sm text-muted-foreground">
            You haven't added any addresses yet. Add one to speed up your checkout.
          </p>
          <Button variant="outline" onClick={() => setIsDialogOpen(true)}>
            Add your first address
          </Button>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {addresses.map((address) => (
            <Card key={address.id} className={address.isDefault ? 'border-primary' : ''}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    {address.isDefault && <Star className="h-4 w-4 fill-primary text-primary" />}
                    {address.isDefault ? 'Default Address' : 'Address'}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 text-sm text-muted-foreground mb-4">
                  <p className="font-medium text-foreground">{address.streetAddress}</p>
                  <p>{address.city}, {address.state}</p>
                  {address.postalCode && <p>{address.postalCode}</p>}
                  <p>{address.country}</p>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  {!address.isDefault && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full text-xs"
                      onClick={() => handleSetDefault(address.id)}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => handleDelete(address.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
