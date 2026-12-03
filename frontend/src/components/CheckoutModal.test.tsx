import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as api from '../lib/api';
import { useCartStore } from '../store/useCartStore';
import { AuthUser, OrderRecord, PayosCheckoutResponse, ProcessPaymentResponse } from '../types';
import { CheckoutModal } from './CheckoutModal';

jest.mock('../lib/api', () => {
  const actual = jest.requireActual('../lib/api');
  return {
    ...actual,
    createOrder: jest.fn(),
    processPayment: jest.fn(),
    createPayosPayment: jest.fn(),
    syncPayosPayment: jest.fn(),
    validateVoucherCode: jest.fn(),
  };
});

jest.mock('qrcode', () => ({
  toDataURL: jest.fn().mockResolvedValue('data:image/png;base64,MOCKQR'),
}));

describe('CheckoutModal', () => {
  const user: AuthUser = {
    id: 'user-1',
    email: 'customer@brewlite.vn',
    fullName: 'Nguyễn Minh Khách',
    phone: '0901234567',
    role: 'CUSTOMER',
    loyaltyPoints: 10,
    createdAt: '2026-11-01T00:00:00.000Z',
  };

  const pendingOrder: OrderRecord = {
    id: 'order-1',
    orderNumber: '#551234',
    userId: 'user-1',
    customerName: 'Nguyễn Minh Khách',
    customerPhone: '0901234567',
    note: null,
    status: 'PENDING',
    paymentStatus: 'UNPAID',
    paymentMethod: 'CARD',
    totalAmount: 76000,
    discountAmount: 0,
    finalAmount: 76000,
    items: [
      {
        id: 'item-1',
        orderId: 'order-1',
        productId: 'prod-1',
        productName: 'Americano Đá Tươi Mát',
        sizeName: 'Nhỏ (S)',
        unitPrice: 38000,
        quantity: 2,
        subtotal: 76000,
        toppings: [],
        createdAt: '2026-11-09T10:00:00.000Z',
      },
    ],
    createdAt: '2026-11-09T10:00:00.000Z',
    updatedAt: '2026-11-09T10:00:00.000Z',
  };

  const payosSession: PayosCheckoutResponse = {
    orderId: 'order-1',
    orderCode: 551234001,
    amount: 76000,
    description: 'BREWLITE 551234',
    qrCode: '00020101021238570010A000000727',
    checkoutUrl: 'https://pay.payos.vn/web/551234001',
    accountName: 'NGUYEN TAN PHAT',
    accountNumber: '0001715061549',
    bin: '970422',
  };

  beforeEach(() => {
    localStorage.clear();
    useCartStore.getState().clearCart();
    useCartStore.getState().addItem({
      productId: 'prod-1',
      productName: 'Americano Đá Tươi Mát',
      productImage: 'https://images.unsplash.com/photo-1551030173-122aabc4489c',
      basePrice: 38000,
      selectedSize: { id: 'size-s', name: 'Nhỏ (S)', code: 'S', extraPrice: 0 },
      selectedToppings: [],
      quantity: 2,
      unitPrice: 38000,
      totalPrice: 76000,
    });
    jest.clearAllMocks();
  });

  it('creates order, processes mock CARD payment with Idempotency-Key, clears cart, and invokes onPaymentSuccess', async () => {
    const onClose = jest.fn();
    const onPaymentSuccess = jest.fn();
    const paidResponse: ProcessPaymentResponse = {
      success: true,
      idempotentReplay: false,
      message: 'Thanh toán thành công',
      payment: {
        id: 'pay-1',
        orderId: 'order-1',
        idempotencyKey: 'key-1',
        amount: 76000,
        method: 'CARD',
        status: 'PAID',
        transactionId: 'TXN-1001',
        paidAt: '2026-11-09T10:01:00.000Z',
        createdAt: '2026-11-09T10:01:00.000Z',
      },
      order: {
        ...pendingOrder,
        status: 'PAID',
        paymentStatus: 'PAID',
      },
      loyaltyPointsEarned: 7,
      loyaltyPointsBalance: 17,
    };

    (api.createOrder as jest.Mock).mockResolvedValueOnce(pendingOrder);
    (api.processPayment as jest.Mock).mockResolvedValueOnce(paidResponse);

    render(
      <CheckoutModal
        isOpen={true}
        user={user}
        accessToken="jwt-token"
        onClose={onClose}
        onPaymentSuccess={onPaymentSuccess}
      />
    );

    expect(screen.getByText(/Americano Đá Tươi Mát/i)).toBeInTheDocument();
    expect(screen.getByText(/Ví điện tử/i)).toBeInTheDocument();
    expect(screen.getByText(/Thẻ ngân hàng/i)).toBeInTheDocument();
    expect(screen.getByText(/Chuyển khoản nhanh VietQR/i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Thẻ ngân hàng/i));
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận trả/i }));

    await waitFor(() => {
      expect(api.createOrder).toHaveBeenCalledWith(
        'jwt-token',
        expect.objectContaining({
          paymentMethod: 'CARD',
          items: [
            expect.objectContaining({
              productId: 'prod-1',
              sizeId: 'size-s',
              sizeCode: 'S',
              quantity: 2,
            }),
          ],
        })
      );
    });

    await waitFor(() => {
      expect(api.processPayment).toHaveBeenCalledWith(
        'jwt-token',
        expect.objectContaining({
          orderId: 'order-1',
          method: 'CARD',
          idempotencyKey: expect.any(String),
          simulateFailure: false,
        })
      );
    });

    expect(onPaymentSuccess).toHaveBeenCalledWith(paidResponse);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('preserves cart and allows retry when simulated mock payment fails (PAYMENT_FAILED)', async () => {
    const onClose = jest.fn();
    const onPaymentSuccess = jest.fn();
    const onPaymentFailed = jest.fn();

    const failedOrder: OrderRecord = {
      ...pendingOrder,
      paymentMethod: 'WALLET',
      status: 'PAYMENT_FAILED',
      paymentStatus: 'FAILED',
    };

    const failedResponse: ProcessPaymentResponse = {
      success: false,
      idempotentReplay: false,
      message: 'Thanh toán không thành công, đơn hàng được đánh dấu PAYMENT_FAILED',
      payment: {
        id: 'pay-fail',
        orderId: 'order-1',
        idempotencyKey: 'key-fail',
        amount: 76000,
        method: 'WALLET',
        status: 'FAILED',
        transactionId: null,
        paidAt: null,
        createdAt: '2026-11-09T10:01:00.000Z',
      },
      order: failedOrder,
      loyaltyPointsEarned: 0,
      loyaltyPointsBalance: 10,
    };

    (api.createOrder as jest.Mock).mockResolvedValueOnce(pendingOrder);
    (api.processPayment as jest.Mock).mockResolvedValueOnce(failedResponse);

    render(
      <CheckoutModal
        isOpen={true}
        user={user}
        accessToken="jwt-token"
        onClose={onClose}
        onPaymentSuccess={onPaymentSuccess}
        onPaymentFailed={onPaymentFailed}
      />
    );

    fireEvent.click(screen.getByLabelText(/Mô phỏng thanh toán thất bại/i));
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận trả/i }));

    await waitFor(() => {
      expect(onPaymentFailed).toHaveBeenCalledWith(failedOrder);
    });

    expect(onPaymentSuccess).not.toHaveBeenCalled();
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(screen.getByRole('button', { name: /Thử thanh toán lại/i })).toBeInTheDocument();
  });

  it('creates order with PAYOS_VIETQR, generates QR, syncs payment, clears cart, and invokes onPaymentSuccess', async () => {
    const onClose = jest.fn();
    const onPaymentSuccess = jest.fn();
    const payosOrder: OrderRecord = {
      ...pendingOrder,
      paymentMethod: 'PAYOS_VIETQR',
    };
    const paidResponse: ProcessPaymentResponse = {
      success: true,
      idempotentReplay: false,
      message: 'Thanh toán thành công',
      payment: {
        id: 'pay-1',
        orderId: 'order-1',
        idempotencyKey: 'key-1',
        amount: 76000,
        method: 'PAYOS_VIETQR',
        status: 'PAID',
        transactionId: '551234001',
        paidAt: '2026-11-09T10:01:00.000Z',
        createdAt: '2026-11-09T10:01:00.000Z',
      },
      order: {
        ...payosOrder,
        status: 'PAID',
        paymentStatus: 'PAID',
      },
      loyaltyPointsEarned: 7,
      loyaltyPointsBalance: 17,
    };

    (api.createOrder as jest.Mock).mockResolvedValueOnce(payosOrder);
    (api.createPayosPayment as jest.Mock).mockResolvedValueOnce(payosSession);
    (api.syncPayosPayment as jest.Mock).mockResolvedValueOnce({
      paid: true,
      payosStatus: 'PAID',
      paymentResult: paidResponse,
    });

    render(
      <CheckoutModal
        isOpen={true}
        user={user}
        accessToken="jwt-token"
        onClose={onClose}
        onPaymentSuccess={onPaymentSuccess}
      />
    );

    fireEvent.click(screen.getByLabelText(/Chuyển khoản nhanh VietQR/i));
    fireEvent.click(screen.getByRole('button', { name: /Tạo mã QR thanh toán/i }));

    await waitFor(() => {
      expect(api.createOrder).toHaveBeenCalledWith(
        'jwt-token',
        expect.objectContaining({
          paymentMethod: 'PAYOS_VIETQR',
        })
      );
    });

    await waitFor(() => {
      expect(api.createPayosPayment).toHaveBeenCalledWith(
        'jwt-token',
        expect.objectContaining({
          orderId: 'order-1',
          idempotencyKey: expect.any(String),
        })
      );
    });

    expect(await screen.findByText(/NGUYEN TAN PHAT/i)).toBeInTheDocument();

    await waitFor(
      () => {
        expect(onPaymentSuccess).toHaveBeenCalledWith(paidResponse);
      },
      { timeout: 4500 }
    );
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('retries existing PAYOS_VIETQR order from history without recreating order or clearing cart', async () => {
    const onClose = jest.fn();
    const onPaymentSuccess = jest.fn();
    const retryOrder: OrderRecord = {
      ...pendingOrder,
      id: 'history-order-99',
      orderNumber: '#889900',
      paymentMethod: 'PAYOS_VIETQR',
      status: 'PAYMENT_FAILED',
      paymentStatus: 'FAILED',
    };

    const paidResponse: ProcessPaymentResponse = {
      success: true,
      idempotentReplay: false,
      message: 'Thanh toán thành công',
      payment: {
        id: 'pay-99',
        orderId: 'history-order-99',
        idempotencyKey: 'retry-key',
        amount: 76000,
        method: 'PAYOS_VIETQR',
        status: 'PAID',
        transactionId: '889900001',
        paidAt: '2026-11-09T10:05:00.000Z',
        createdAt: '2026-11-09T10:05:00.000Z',
      },
      order: {
        ...retryOrder,
        status: 'PAID',
        paymentStatus: 'PAID',
      },
      loyaltyPointsEarned: 7,
      loyaltyPointsBalance: 17,
    };

    (api.createPayosPayment as jest.Mock).mockResolvedValueOnce({
      ...payosSession,
      orderId: 'history-order-99',
    });
    (api.syncPayosPayment as jest.Mock).mockResolvedValueOnce({
      paid: true,
      payosStatus: 'PAID',
      paymentResult: paidResponse,
    });

    render(
      <CheckoutModal
        isOpen={true}
        user={user}
        accessToken="jwt-token"
        retryOrder={retryOrder}
        onClose={onClose}
        onPaymentSuccess={onPaymentSuccess}
      />
    );

    expect(screen.getByText(/Thanh toán đơn #889900/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Thử thanh toán lại/i }));

    expect(await screen.findByText(/NGUYEN TAN PHAT/i)).toBeInTheDocument();

    await waitFor(
      () => {
        expect(onPaymentSuccess).toHaveBeenCalledWith(paidResponse);
      },
      { timeout: 4500 }
    );
    expect(api.createOrder).not.toHaveBeenCalled();
    expect(useCartStore.getState().items).toHaveLength(1);
  });
});
