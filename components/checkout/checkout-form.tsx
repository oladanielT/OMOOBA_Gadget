'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { formatNaira } from '@/lib/products'
import { createOrder, verifyPayment, getAddresses } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { toast } from '@/components/ui/toast'
import Script from 'next/script'

const checkoutSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid phone number is required'),
  address: z.string().min(10, 'Full address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
})

type CheckoutValues = z.infer<typeof checkoutSchema>

export function CheckoutForm() {
  const router = useRouter()
  const { detailed, subtotal, clear } = useCart()
  const [isProcessing, setIsProcessing] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [savedAddresses, setSavedAddresses] = useState<any[]>([])
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true)
  const [deliveryMethod, setDeliveryMethod] = useState('HOME_DELIVERY')

  let deliveryFee = 2500
  if (deliveryMethod === 'STORE_PICKUP') deliveryFee = 0
  else if (deliveryMethod === 'EXPRESS_DELIVERY') deliveryFee = 5000
  else if (deliveryMethod === 'INSURED_DELIVERY') deliveryFee = 10000

  const tax = subtotal * 0.075
  const total = subtotal + deliveryFee + tax

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
    },
  })

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) return

        const addressesRes = await getAddresses()
        if (addressesRes?.success && addressesRes.data.length > 0) {
          setSavedAddresses(addressesRes.data)
          const defaultAddress = addressesRes.data.find((a: any) => a.isDefault) || addressesRes.data[0]
          
          // Pre-fill form with default address
          form.setValue('address', defaultAddress.streetAddress)
          form.setValue('city', defaultAddress.city)
          form.setValue('state', defaultAddress.state)
          
          // Also get user info from localStorage if available
          const userStr = localStorage.getItem('user')
          if (userStr) {
            try {
              const user = JSON.parse(userStr)
              if (user.firstName) form.setValue('firstName', user.firstName)
              if (user.lastName) form.setValue('lastName', user.lastName)
              if (user.email) form.setValue('email', user.email)
              if (user.phone) form.setValue('phone', user.phone)
            } catch (e) {}
          }
        }
      } catch (error) {
        console.error('Failed to fetch user data', error)
      } finally {
        setIsLoadingAddresses(false)
      }
    }
    fetchUserData()
  }, [form])

  async function onSubmit(data: CheckoutValues) {
    setIsProcessing(true)
    
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please log in to complete your checkout.')
        setIsProcessing(false)
        router.push('/login')
        return
      }

      // Create an order in the database
      const orderPayload = {
        deliveryAddress: `${data.address}, ${data.city}, ${data.state}`,
        deliveryMethod,
        items: detailed.map(({ item, product }) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: product.price
        }))
      }

      const orderResponse = await createOrder(orderPayload)

      if (!orderResponse.success) {
        throw new Error(orderResponse.message || 'Failed to create order')
      }

      if (!(window as any).PaystackPop) {
        throw new Error('Payment service is still loading. Please try again.')
      }

      // Initialize Paystack Checkout
      const paystack = new (window as any).PaystackPop()
      paystack.newTransaction({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || 'pk_test_placeholder',
        email: data.email,
        amount: total * 100, // Amount is in kobo
        ref: orderResponse.data.orderNumber,
        onSuccess: async (transaction: any) => {
          await verifyPayment(transaction.reference || orderResponse.data.orderNumber)
          clear()
          toast.success('Payment successful. Your order is being processed.')
          setIsSuccess(true)
          setTimeout(() => {
            router.push('/dashboard')
          }, 3000)
        },
        onCancel: () => {
          toast.info('Payment was cancelled. Your order is still pending.')
          setIsProcessing(false)
        }
      })
      
    } catch (error: any) {
      console.error('Checkout failed', error)
      const message =
        error.response?.data?.message ||
        (error.message === 'Network Error'
          ? 'Checkout server is unavailable. Please try again in a moment.'
          : error.message) ||
        'Checkout failed'

      toast.error(message)
      setIsProcessing(false)
    }
  }

  if (detailed.length === 0 && !isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="font-serif text-2xl font-semibold">Your bag is empty</h2>
        <p className="mt-2 text-muted-foreground">Add some items before checking out.</p>
        <Button className="mt-6" onClick={() => router.push('/shop')}>
          Return to Shop
        </Button>
      </div>
    )
  }

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-full bg-green-100 p-4">
          <CheckCircle2 className="size-10 text-green-600" />
        </div>
        <h2 className="mt-6 font-serif text-3xl font-semibold">Payment Successful!</h2>
        <p className="mt-2 text-muted-foreground">
          Thank you for your order. We've sent a confirmation email.
        </p>
        <p className="mt-4 text-sm text-muted-foreground">Redirecting to homepage...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 lg:px-8">
      <Script src="https://js.paystack.co/v2/inline.js" strategy="lazyOnload" />
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Secure Checkout</h1>
      
      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        {/* Left column: Form */}
        <div className="lg:col-span-7 xl:col-span-8">
          <form id="checkout-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Contact Info */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Contact Information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First name</Label>
                  <Input id="firstName" {...form.register('firstName')} />
                  {form.formState.errors.firstName && (
                    <p className="text-xs text-destructive">{form.formState.errors.firstName.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input id="lastName" {...form.register('lastName')} />
                  {form.formState.errors.lastName && (
                    <p className="text-xs text-destructive">{form.formState.errors.lastName.message}</p>
                  )}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="email">Email address</Label>
                  <Input id="email" type="email" {...form.register('email')} />
                  {form.formState.errors.email && (
                    <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="phone">Phone number</Label>
                  <Input id="phone" type="tel" {...form.register('phone')} />
                  {form.formState.errors.phone && (
                    <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Delivery Method */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Delivery Method</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { id: 'STORE_PICKUP', label: 'Store Pickup', fee: 0, desc: 'Pick up at our Lagos store' },
                  { id: 'HOME_DELIVERY', label: 'Home Delivery', fee: 2500, desc: 'Standard 3-5 days delivery' },
                  { id: 'EXPRESS_DELIVERY', label: 'Express Delivery', fee: 5000, desc: 'Next-day delivery' },
                  { id: 'INSURED_DELIVERY', label: 'Insured Delivery', fee: 10000, desc: 'Fully insured priority shipping' }
                ].map(method => (
                  <div
                    key={method.id}
                    onClick={() => setDeliveryMethod(method.id)}
                    className={`cursor-pointer rounded-lg border p-4 transition-colors hover:border-primary ${
                      deliveryMethod === method.id ? 'border-primary bg-primary/5' : 'bg-card'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm">{method.label}</p>
                      {deliveryMethod === method.id && (
                        <CheckCircle2 className="size-4 text-primary" />
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{method.desc}</p>
                    <p className="mt-2 font-medium text-sm tabular-nums">
                      {method.fee === 0 ? 'Free' : formatNaira(method.fee)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Shipping Info */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Delivery Address</h2>
              </div>
              
              {savedAddresses.length > 0 && (
                <div className="mb-6 space-y-3">
                  <Label>Saved Addresses</Label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {savedAddresses.map((addr) => (
                      <div 
                        key={addr.id}
                        onClick={() => {
                          form.setValue('address', addr.streetAddress)
                          form.setValue('city', addr.city)
                          form.setValue('state', addr.state)
                        }}
                        className={`cursor-pointer rounded-lg border p-4 transition-colors hover:border-primary ${
                          form.watch('address') === addr.streetAddress ? 'border-primary bg-primary/5' : 'bg-card'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm">{addr.isDefault ? 'Default Address' : 'Address'}</p>
                          {form.watch('address') === addr.streetAddress && (
                            <CheckCircle2 className="size-4 text-primary" />
                          )}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{addr.streetAddress}</p>
                        <p className="text-sm text-muted-foreground">{addr.city}, {addr.state}</p>
                      </div>
                    ))}
                  </div>
                  <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center">
                      <Separator />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">Or enter new address</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="address">Street address</Label>
                  <Input id="address" {...form.register('address')} />
                  {form.formState.errors.address && (
                    <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" {...form.register('city')} />
                  {form.formState.errors.city && (
                    <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input id="state" {...form.register('state')} />
                  {form.formState.errors.state && (
                    <p className="text-xs text-destructive">{form.formState.errors.state.message}</p>
                  )}
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Right column: Summary */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="sticky top-24 rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Order Summary</h2>
            
            <div className="mt-6 flow-root">
              <ul className="-my-4 divide-y">
                {detailed.map(({ item, product }) => (
                  <li key={`${item.productId}-${item.color}`} className="flex items-center gap-4 py-4">
                    <div className="size-16 shrink-0 overflow-hidden rounded-md border bg-muted">
                      <img src={product.image} alt={product.name} className="size-full object-contain p-1" />
                    </div>
                    <div className="flex flex-1 flex-col justify-center gap-1 text-sm">
                      <span className="font-medium line-clamp-1">{product.name}</span>
                      <span className="text-muted-foreground">{item.color} x {item.quantity}</span>
                    </div>
                    <div className="text-sm font-medium tabular-nums">
                      {formatNaira(product.price * item.quantity)}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-3 border-t pt-6 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium tabular-nums">{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery fee</span>
                <span className="font-medium tabular-nums">{formatNaira(deliveryFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">VAT (7.5%)</span>
                <span className="font-medium tabular-nums">{formatNaira(tax)}</span>
              </div>
              <Separator className="my-3" />
              <div className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatNaira(total)}</span>
              </div>
            </div>

            <Button
              type="submit"
              form="checkout-form"
              size="lg"
              className="mt-8 w-full"
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : `Pay ${formatNaira(total)}`}
              {!isProcessing && <CreditCard className="ml-2 size-4" />}
            </Button>
            
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4" />
              <span>Payments processed securely by Paystack</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
