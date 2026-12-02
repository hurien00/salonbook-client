import { api } from '@/lib/api';
import type { Transaction } from '@/types';

export type PaymentReceipt = {
  sessionId: string;
  transactionId: string;
  amount: number;
  currency: string;
  customerEmail?: string;
  paymentDate?: string;
  serviceName?: string;
  appointmentDate?: string;
  timeSlot?: string;
  paymentStatus?: string;
};

export type CheckoutVerifyResponse = {
  success: boolean;
  message?: string;
  alreadyVerified?: boolean;
  /** True while the verified Stripe webhook is still finalizing the transaction. */
  pending?: boolean;
  data?: Transaction;
  receipt?: PaymentReceipt;
};

export async function checkoutVerify(sessionId: string): Promise<CheckoutVerifyResponse> {
  return api.post<CheckoutVerifyResponse>('/transactions/checkout-verify', { sessionId });
}
