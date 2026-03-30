// api/laundry.ts
import { fetchApi } from './base';

export const LaundryService = {
    // Get all top-level services, optionally filtered by section
    getCategories: async (section?: string) => {
        return await fetchApi(`/services${section ? `?section=${section}` : ''}`);
    },

    // Get a specific service (e.g. Laundry service with its internal categories/items)
    getServiceDetails: async (id: string | number) => {
        return await fetchApi(`/services/${id}`);
    },

    // Get items (optionally filtered by service_id, section, or gender)
    getItems: async (params: Record<string, any> = {}) => {
        const query = Object.keys(params)
            .filter(k => params[k] !== undefined && params[k] !== null)
            .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
            .join('&');
        return await fetchApi(`/items${query ? `?${query}` : ''}`);
    },

    // Specific convenience methods for individual service screens
    getPremiumItems: async () => {
        return await fetchApi('/items?section=premium');
    },

    getShoeCleaningItems: async () => {
        return await fetchApi('/items?section=shoes');
    },

    getHouseholdItems: async () => {
        return await fetchApi('/items?section=household');
    },
};

