import { fetchApi, fetchUrlEncoded } from './base';

export const AuthService = {
    // Sends OTP — requires username, name, and phone
    login: async (phone: string, name: string): Promise<any> => {
        const payload = { username: phone, name: name, phone: phone };
        console.log('🚀 Sending OTP request with:', payload);
        const response = await fetchUrlEncoded('/otp/send', payload);
        console.log('📩 OTP API Response:', JSON.stringify(response));
        return response;
    },

    verifyOtp: async (phone: string, otp: string): Promise<any> => {
        return await fetchUrlEncoded('/otp/verify', {
            username: phone,
            otp: otp,
        });
    },

    register: async (userData: Record<string, string>): Promise<any> => {
        return await fetchUrlEncoded('/register', userData);
    },

    getSavedLocations: async (): Promise<any> => {
        return await fetchApi('/customer/locations');
    },

    saveLocation: async (name: string, address: string, latitude?: number, longitude?: number): Promise<any> => {
        // Adding 'type' as the backend requires it
        const payload: any = { name, address, type: name };
        if (latitude) payload.latitude = latitude.toString();
        if (longitude) payload.longitude = longitude.toString();

        console.log('📦 Saving location with payload:', JSON.stringify(payload));
        const response = await fetchUrlEncoded('/customer/locations', payload);
        console.log('✅ Save Location Response:', JSON.stringify(response));
        return response;
    },

    updateLocation: async (id: string | number, name: string, address: string, latitude?: number, longitude?: number): Promise<any> => {
        const payload: any = { name, address, type: name };
        if (latitude) payload.latitude = latitude.toString();
        if (longitude) payload.longitude = longitude.toString();

        console.log(`📦 Updating location ${id} with payload:`, JSON.stringify(payload));
        const response = await fetchApi(`/customer/locations/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        });
        console.log('✅ Update Location Response:', JSON.stringify(response));
        return response;
    },

    deleteLocation: async (id: string | number): Promise<any> => {
        return await fetchApi(`/customer/locations/${id}`, { method: 'DELETE' });
    },

    updateProfileImage: async (imageUri: string): Promise<any> => {
        const formData: any = new FormData();
        const filename = imageUri.split('/').pop() || 'profile.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        console.log('🖼️ Preparing upload for:', filename, 'URI:', imageUri);

        formData.append('image', {
            uri: imageUri,
            name: filename,
            type,
        } as any);

        console.log('📤 Uploading profile image to /customer/profile-image');
        const { uploadFile } = require('./base');
        return await uploadFile('/customer/profile-image', formData);
    },

    updateProfile: async (name: string, email: string): Promise<any> => {
        return await fetchApi('/customer/profile/update', {
            method: 'POST',
            body: JSON.stringify({ name, email })
        });
    },

    deleteAccount: async (reason: string): Promise<any> => {
        return await fetchApi('/customer/delete-account', {
            method: 'DELETE',
            body: JSON.stringify({ reason })
        });
    }
};
