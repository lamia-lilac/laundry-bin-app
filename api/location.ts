// api/location.ts
import { fetchApi } from './base';

export const LocationService = {
    checkGeofencing: async (latitude: number, longitude: number): Promise<any> => {
        // Sending multiple variations of param names just in case the backend expects different keys
        const payload = {
            latitude,
            longitude,
            lat: latitude,
            lon: longitude,
            lng: longitude
        };

        try {
            const result = await fetchApi('/location/check', {
                method: 'POST',
                body: JSON.stringify(payload),
                silent: true,
            });
            console.log('📍 Geofencing API Response:', { payload, result });
            return result;
        } catch (error) {
            console.log('📍 Geofencing API Error caught in service:', error);
            throw error; // Re-throw so the UI component can show the specific error message
        }
    },
};
