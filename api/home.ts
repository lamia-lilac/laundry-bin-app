// api/home.ts
import { fetchApi } from './base';


export const HomeService = {
    getBanners: async (): Promise<any[]> => {
        // If you have a banner endpoint, put it here
        return await fetchApi('/banners');
    },
    getFeaturedServices: async (): Promise<any[]> => {
        // Now using your LIVE Laravel endpoint!
        return await fetchApi('/services');
    },
    getPromos: async (): Promise<any[]> => {
        return await fetchApi('/promos');
    },
};

