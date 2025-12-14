import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PaymentState {
  hasPaid: boolean;
  paidAt: string | null;
  setPaid: () => void;
  resetPayment: () => void;
}

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set) => ({
      hasPaid: false,
      paidAt: null,
      setPaid: () => set({ 
        hasPaid: true, 
        paidAt: new Date().toISOString() 
      }),
      resetPayment: () => set({ 
        hasPaid: false, 
        paidAt: null 
      }),
    }),
    {
      name: 'resolv-payment',
    }
  )
);
