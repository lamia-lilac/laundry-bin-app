// services/cartStore.ts
export interface CartItem {
    id: string;
    label: string;
    price: number;
    qty: number;
    service_id?: number | string;
}

type CartSubscriber = (data: { items: CartItem[], total: number, count: number } | null) => void;

class CartStore {
    private currentItems: CartItem[] = [];
    private totalPrice: number = 0;
    private totalCount: number = 0;
    private subscribers: CartSubscriber[] = [];

    setCart(items: CartItem[], total: number, count: number) {
        this.currentItems = items;
        this.totalPrice = total;
        this.totalCount = count;
        this.notify();
    }

    getCart() {
        return {
            items: this.currentItems,
            total: this.totalPrice,
            count: this.totalCount
        };
    }

    private notify() {
        const data = this.getCart();
        this.subscribers.forEach(sub => sub(data));
    }

    subscribe(callback: CartSubscriber) {
        this.subscribers.push(callback);
        callback(this.getCart());
        return () => {
            this.subscribers = this.subscribers.filter(sub => sub !== callback);
        };
    }

    clear() {
        this.currentItems = [];
        this.totalPrice = 0;
        this.totalCount = 0;
        this.notify();
    }
}

export const cartStore = new CartStore();
