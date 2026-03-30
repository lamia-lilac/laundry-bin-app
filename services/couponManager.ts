// services/couponManager.ts
type Subscriber = (code: string) => void;

class CouponManager {
    private selectedCoupon: string | null = null;
    private subscribers: Subscriber[] = [];

    setSelectedCoupon(code: string) {
        this.selectedCoupon = code;
        this.subscribers.forEach(sub => sub(code));
    }

    getSelectedCoupon() {
        return this.selectedCoupon;
    }

    subscribe(callback: Subscriber) {
        this.subscribers.push(callback);
        return () => {
            this.subscribers = this.subscribers.filter(sub => sub !== callback);
        };
    }

    clear() {
        this.selectedCoupon = null;
    }
}

export const couponManager = new CouponManager();
