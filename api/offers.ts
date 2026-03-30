// api/offers.ts
import { fetchApi } from './base';

export const OffersService = {
    getMemberships: async (): Promise<any[]> => {
        try {
            const data = await fetchApi('/offers/memberships');
            console.log('💎 Memberships API Data:', data);

            // Support both direct array and { data: [] } wrapper
            return Array.isArray(data) ? data : (data.data || []);
        } catch (error) {
            console.error('Fetch memberships error:', error);
            return [];
        }
    }
};
