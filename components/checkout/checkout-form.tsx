'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Banknote, CheckCircle2, CreditCard, ShieldCheck, Store } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { formatNaira } from '@/lib/products'
import { createOrder, verifyPayment, getAddresses, getDeliveryMethods, getPaymentMethods, type DeliveryMethod, type PaymentMethod } from '@/lib/api'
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
  const [deliveryMethods, setDeliveryMethods] = useState<DeliveryMethod[]>([])
  const [deliveryMethod, setDeliveryMethod] = useState('')
  const [isLoadingDeliveryMethods, setIsLoadingDeliveryMethods] = useState(true)
  const [deliveryMethodsError, setDeliveryMethodsError] = useState<string | null>(null)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [paymentMethod, setPaymentMethod] = useState('')
  const [isLoadingPaymentMethods, setIsLoadingPaymentMethods] = useState(true)
  const [paymentMethodsError, setPaymentMethodsError] = useState<string | null>(null)
  const [completedOrder, setCompletedOrder] = useState<{ orderNumber: string; title: string; message: string; instructions?: string | null } | null>(null)

  const selectedDeliveryMethod = deliveryMethods.find((method) => method.code === deliveryMethod)
  const selectedPaymentMethod = paymentMethods.find((method) => method.code === paymentMethod)
  const storePickupAvailable = deliveryMethods.some((method) => method.code === 'STORE_PICKUP')
  const deliveryFee = selectedDeliveryMethod?.fee || 0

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

  useEffect(() => {
    let cancelled = false

    async function loadDeliveryMethods() {
      try {
        const methods = await getDeliveryMethods()
        if (cancelled) return

        setDeliveryMethodsError(null)
        setDeliveryMethods(methods)
        const preferredMethod = methods.find((method) => method.code === 'HOME_DELIVERY') || methods[0]
        setDeliveryMethod(preferredMethod?.code || '')
      } catch (error) {
        console.error('Failed to load delivery methods', error)
        if (!cancelled) {
          setDeliveryMethodsError('Could not connect to the delivery service. Please try again after the server connection is restored.')
          toast.error('Delivery methods are temporarily unavailable.')
        }
      } finally {
        if (!cancelled) setIsLoadingDeliveryMethods(false)
      }
    }

    loadDeliveryMethods()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadPaymentMethods() {
      try {
        const methods = await getPaymentMethods()
        if (cancelled) return

        setPaymentMethodsError(null)
        setPaymentMethods(methods)
        setPaymentMethod((methods.find((method) => method.code === 'PAYSTACK') || methods[0])?.code || '')
      } catch (error) {
        console.error('Failed to load payment methods', error)
        if (!cancelled) setPaymentMethodsError('Could not load payment options. Please try again after the server connection is restored.')
      } finally {
        if (!cancelled) setIsLoadingPaymentMethods(false)
      }
    }

    loadPaymentMethods()
    return () => { cancelled = true }
  }, [])

  async function onSubmit(data: CheckoutValues) {
    setIsProcessing(true)
    
    try {
      if (!selectedDeliveryMethod) {
        throw new Error('Please select an available delivery method')
      }
      if (!selectedPaymentMethod) {
        throw new Error('Please select an available payment method')
      }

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
        paymentMethod,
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

      if (!selectedPaymentMethod.requiresOnlinePayment) {
        clear()
        const isPickupPayment = selectedPaymentMethod.code === 'PAY_ON_PICKUP'
        setCompletedOrder({
          orderNumber: orderResponse.data.orderNumber,
          title: isPickupPayment ? 'Order reserved!' : 'Order placed!',
          message: isPickupPayment
            ? 'Your items are reserved and payment is due when you collect them.'
            : 'Your order is awaiting bank-transfer confirmation.',
          instructions: selectedPaymentMethod.instructions,
        })
        setIsSuccess(true)
        toast.success(isPickupPayment ? 'Order reserved for pickup.' : 'Order created. Complete your bank transfer to continue.')
        return
      }

      if (!(window as any).PaystackPop) throw new Error('Payment service is still loading. Please try again.')

      // Initialize Paystack Checkout
      const paystack = new (window as any).PaystackPop()
      paystack.newTransaction({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || 'pk_test_placeholder',
        email: data.email,
        amount: Number(orderResponse.data.total) * 100, // Use the backend-authoritative total.
        ref: orderResponse.data.orderNumber,
        onSuccess: async (transaction: any) => {
          await verifyPayment(transaction.reference || orderResponse.data.orderNumber)
          clear()
          toast.success('Payment successful. Your order is being processed.')
          setCompletedOrder({
            orderNumber: orderResponse.data.orderNumber,
            title: 'Payment successful!',
            message: 'Thank you for your order. Your payment has been confirmed.',
          })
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
        <h2 className="mt-6 font-serif text-3xl font-semibold">{completedOrder?.title || 'Order placed!'}</h2>
        <p className="mt-2 text-muted-foreground">
          {completedOrder?.message || 'Thank you for your order.'}
        </p>
        {completedOrder?.orderNumber && <p className="mt-4 text-sm font-medium">Order number: {completedOrder.orderNumber}</p>}
        {completedOrder?.instructions && <p className="mt-4 max-w-xl rounded-lg bg-muted p-4 text-sm text-muted-foreground">{completedOrder.instructions}</p>}
        <Button className="mt-6" onClick={() => router.push('/dashboard/orders')}>View my orders</Button>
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
              {isLoadingDeliveryMethods ? (
                <p className="rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
                  Loading available delivery methods...
                </p>
              ) : deliveryMethodsError ? (
                <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  {deliveryMethodsError}
                </p>
              ) : deliveryMethods.length === 0 ? (
                <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  No delivery method is currently available. Please contact support before checking out.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {deliveryMethods.map(method => (
                  <div
                    key={method.code}
                    onClick={() => setDeliveryMethod(method.code)}
                    className={`cursor-pointer rounded-lg border p-4 transition-colors hover:border-primary ${
                      deliveryMethod === method.code ? 'border-primary bg-primary/5' : 'bg-card'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm">{method.name}</p>
                      {deliveryMethod === method.code && (
                        <CheckCircle2 className="size-4 text-primary" />
                      )}
                    </div>
                    {method.description && <p className="mt-1 text-sm text-muted-foreground">{method.description}</p>}
                    {method.estimatedDelivery && <p className="mt-1 text-xs text-muted-foreground">{method.estimatedDelivery}</p>}
                    <p className="mt-2 font-medium text-sm tabular-nums">
                      {method.fee === 0 ? 'Free' : formatNaira(method.fee)}
                    </p>
                  </div>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            {/* Payment Method */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Payment Method</h2>
              {isLoadingPaymentMethods ? (
                <p className="rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">Loading payment options...</p>
              ) : paymentMethodsError ? (
                <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{paymentMethodsError}</p>
              ) : paymentMethods.length === 0 ? (
                <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">No payment method is currently available.</p>
              ) : (
                <div className="grid gap-4">
                  {paymentMethods.map((method) => {
                    const Icon = method.code === 'PAYSTACK' ? CreditCard : method.code === 'PAY_ON_PICKUP' ? Store : Banknote
                    const disabled = method.code === 'PAY_ON_PICKUP' && !storePickupAvailable
                    return (
                      <button
                        key={method.code}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          setPaymentMethod(method.code)
                          if (method.code === 'PAY_ON_PICKUP') setDeliveryMethod('STORE_PICKUP')
                        }}
                        className={`flex w-full items-start gap-4 rounded-lg border p-4 text-left transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50 ${paymentMethod === method.code ? 'border-primary bg-primary/5' : 'bg-card'}`}
                      >
                        <Icon className="mt-0.5 size-5 shrink-0 text-primary" />
                        <span className="flex-1">
                          <span className="block text-sm font-medium">{method.name}</span>
                          {method.description && <span className="mt-1 block text-sm text-muted-foreground">{method.description}</span>}
                          {disabled && <span className="mt-1 block text-xs text-destructive">Store Pickup must be active to use this option.</span>}
                        </span>
                        {paymentMethod === method.code && <CheckCircle2 className="size-4 shrink-0 text-primary" />}
                      </button>
                    )
                  })}
                </div>
              )}
              {selectedPaymentMethod?.instructions && (
                <p className="rounded-lg bg-muted p-3 text-xs leading-5 text-muted-foreground">{selectedPaymentMethod.instructions}</p>
              )}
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
              disabled={isProcessing || isLoadingDeliveryMethods || isLoadingPaymentMethods || !selectedDeliveryMethod || !selectedPaymentMethod}
            >
              {isProcessing ? 'Processing...' : selectedPaymentMethod?.code === 'PAY_ON_PICKUP' ? 'Reserve order' : selectedPaymentMethod?.requiresOnlinePayment ? `Pay ${formatNaira(total)}` : `Place order - ${formatNaira(total)}`}
              {!isProcessing && <CreditCard className="ml-2 size-4" />}
            </Button>
            
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4" />
              <span>{selectedPaymentMethod?.requiresOnlinePayment ? 'Online payments processed securely by Paystack' : 'Your order will remain pending until payment is confirmed'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
