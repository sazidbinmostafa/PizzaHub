import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import { stripe } from '../../../lib/stripe'
import { getSession } from '@/lib/core/server';

export async function POST() {
  const userSession = await getSession();
  
  try {
    const headersList = await headers()
    const origin = headersList.get('origin')

    // Checkout Sessions 
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: 'price_1UoW2qHd83NplzbO6NWD27uw',
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: userSession?.user.email,
      metadata: {
        userId: userSession?.user.id as string,
        
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      integration_identifier: 'PizzaHub_WEB_APP',
    });
    return NextResponse.redirect(session.url as string, 303)
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err))
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}