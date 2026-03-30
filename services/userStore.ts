import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserData {
    name: string;
    phone: string;
    email?: string;
    profile_image?: string;
    avatar?: string;
}

type UserSubscriber = (user: UserData | null) => void;

class UserStore {
    private currentUser: UserData | null = null;
    private subscribers: UserSubscriber[] = [];

    constructor() {
        this.init();
    }

    private async init() {
        try {
            const data = await AsyncStorage.getItem('user_data');
            if (data) {
                this.currentUser = JSON.parse(data);
                this.notifySubscribers();
            }
        } catch (error) {
            console.error('UserStore init error:', error);
        }
    }

    async setUser(user: UserData | null) {
        this.currentUser = user;
        try {
            if (user) {
                await AsyncStorage.setItem('user_data', JSON.stringify(user));
            } else {
                await AsyncStorage.removeItem('user_data');
            }
        } catch (error) {
            console.error('UserStore save error:', error);
        }
        this.notifySubscribers();
    }

    private notifySubscribers() {
        this.subscribers.forEach(sub => sub(this.currentUser));
    }

    getUser() {
        return this.currentUser;
    }

    subscribe(callback: UserSubscriber) {
        this.subscribers.push(callback);
        // Initial call
        callback(this.currentUser);
        return () => {
            this.subscribers = this.subscribers.filter(sub => sub !== callback);
        };
    }

    async clear() {
        this.currentUser = null;
        await AsyncStorage.removeItem('user_data');
        this.notifySubscribers();
    }
}

export const userStore = new UserStore();
