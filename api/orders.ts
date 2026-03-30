// api/orders.ts
import { fetchApi } from './base';

export const OrdersService = {
    createOrder: async (orderData: any): Promise<any> => {
        return await fetchApi('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData),
        });
    },
    getOrders: async (search?: string, filter?: string): Promise<any> => {
        let query = '';
        if (search) query += `?search=${search}`;
        if (filter) query += `${query ? '&' : '?'}filter=${filter}`;
        return await fetchApi(`/customer/orders${query}`);
    },
    getOrderById: async (id: string): Promise<any> => {
        return await fetchApi(`/orders/${id}`);
    },
    cashOnCollection: async (orderId: string): Promise<any> => {
        return await fetchApi('/payment/cash-on-collection', {
            method: 'POST',
            body: JSON.stringify({ order_id: orderId }),
        });
    },
    getCoupons: async (subtotal?: number, serviceId?: number): Promise<any[]> => {
        try {
            let query = '';
            if (subtotal) query += `?subtotal=${subtotal}`;
            if (serviceId) query += `${query ? '&' : '?'}service_id=${serviceId}`;

            const data = await fetchApi(`/checkout/coupons${query}`);
            console.log('🎟️ Coupons API Data:', data);

            // Support both direct array and nested wrappers Like { data: [] } or { coupons: [] }
            const coupons = Array.isArray(data) ? data : (data.data || data.coupons || []);

            // If API returns empty, provide some default ones for testing
            if (coupons.length === 0) {
                return [
                    { id: '1', code: 'WELCOME10', discount: '10%', description: 'Flat 10% off for new users' },
                    { id: '2', code: 'SAVE50', discount: '₹50', description: 'Save ₹50 on orders above ₹500' },
                    { id: '3', code: 'WASHFREE', discount: 'FREE', description: 'Get free pickup and delivery' }
                ];
            }
            return coupons;
        } catch (error) {
            console.warn('Fallback to default coupons', error);
            return [
                { id: '1', code: 'WELCOME10', discount: '10%', description: 'Flat 10% off for new users' },
                { id: '2', code: 'SAVE50', discount: '₹50', description: 'Save ₹50 on orders above ₹500' }
            ];
        }
    },
    // Added the new real Apply Coupon endpoint from the user
    applyCoupon: async (couponCode: string, amount?: number, serviceId?: number, items?: any[]): Promise<any> => {
        return await fetchApi('/checkout/validate-coupon', {
            method: 'POST',
            body: JSON.stringify({
                code: couponCode,
                subtotal: amount || 0, // Changed from amount to subtotal
                service_id: serviceId || 1,
                items: items || [] // Added items for deep validation
            }),
        });
    },
    getCheckoutConfig: async (locationId: number = 1): Promise<any> => {
        return await fetchApi(`/checkout/config?location_id=${locationId}`);
    },

    // Razorpay Integration Helpers
    createPaymentOrder: async (amount: number, currency: string = 'INR'): Promise<any> => {
        return await fetchApi('/checkout/create-payment-order', {
            method: 'POST',
            body: JSON.stringify({ amount, currency }),
        });
    },

    verifyPayment: async (paymentDetails: any): Promise<any> => {
        return await fetchApi('/checkout/verify-payment', {
            method: 'POST',
            body: JSON.stringify(paymentDetails),
        });
    },
    getSlots: async (locationId: number = 1, date?: string, type?: string): Promise<any> => {
        let query = `?location_id=${locationId}`;
        if (date) query += `&date=${date}`;
        if (type) query += `&type=${type}`;
        return await fetchApi(`/checkout/slots${query}`);
    },
    getInstructions: async (): Promise<any[]> => {
        try {
            const data = await fetchApi('/checkout/instructions');
            return Array.isArray(data) ? data : (data.data || data.instructions || []);
        } catch (error) {
            console.error('Failed to fetch instructions', error);
            return [];
        }
    },
};
