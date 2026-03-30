import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PickedLocation {
    address: string;
    latitude: number;
    longitude: number;
    name?: string;
}

type LocationSubscriber = (loc: PickedLocation | null) => void;

class LocationStore {
    private pickedLocation: PickedLocation | null = null;
    private subscribers: LocationSubscriber[] = [];

    constructor() {
        this.init();
    }

    private async init() {
        try {
            const data = await AsyncStorage.getItem('picked_location');
            if (data) {
                this.pickedLocation = JSON.parse(data);
                this.notifySubscribers();
            }
        } catch (error) {
            console.error('LocationStore init error:', error);
        }
    }

    async setPickedLocation(loc: PickedLocation | null) {
        this.pickedLocation = loc;
        try {
            if (loc) {
                await AsyncStorage.setItem('picked_location', JSON.stringify(loc));
            } else {
                await AsyncStorage.removeItem('picked_location');
            }
        } catch (error) {
            console.error('LocationStore save error:', error);
        }
        this.notifySubscribers();
    }

    private notifySubscribers() {
        this.subscribers.forEach(sub => sub(this.pickedLocation));
    }

    getPickedLocation() {
        return this.pickedLocation;
    }

    subscribe(callback: LocationSubscriber) {
        this.subscribers.push(callback);
        // Initial call
        callback(this.pickedLocation);
        return () => {
            this.subscribers = this.subscribers.filter(sub => sub !== callback);
        };
    }

    async clear() {
        this.pickedLocation = null;
        await AsyncStorage.removeItem('picked_location');
        this.notifySubscribers();
    }
}

export const locationStore = new LocationStore();
