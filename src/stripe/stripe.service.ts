import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
    private stripe: Stripe;

    constructor(private configService: ConfigService) {
        this.stripe = new Stripe(this.configService.get('STRIPE_SECRET_KEY') || '', {
            apiVersion: '2025-12-15.clover' as any,
        });
    }

    get client() {
        return this.stripe;
    }

    async createPaymentIntent(amount: number, currency: string): Promise<Stripe.PaymentIntent> {
        return this.stripe.paymentIntents.create({
            amount,
            currency,
        });
    }

    constructEventFromPayload(signature: string, payload: Buffer): Stripe.Event {
        const webhookSecret = this.configService.getOrThrow('STRIPE_WEBHOOK_SECRET');
        return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    }
}
