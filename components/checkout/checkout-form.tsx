'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { formatNaira } from '@/lib/products'
import { createOrder, verifyPayment } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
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

  const deliveryFee = 2500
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

  async function onSubmit(data: CheckoutValues) {
    setIsProcessing(true)
    
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        alert('Please log in to complete your checkout')
        router.push('/login')
        return
      }

      // Create an order in the database
      const orderPayload = {
        deliveryAddress: `${data.address}, ${data.city}, ${data.state}`,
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
          setIsSuccess(true)
          setTimeout(() => {
            router.push('/dashboard')
          }, 3000)
        },
        onCancel: () => {
          console.log('Payment cancelled')
          setIsProcessing(false)
        }
      })
      
    } catch (error: any) {
      console.error('Checkout failed', error)
      alert(error.response?.data?.message || error.message || 'Checkout failed')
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

            {/* Shipping Info */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Delivery Address</h2>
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
