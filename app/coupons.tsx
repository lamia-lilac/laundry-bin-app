import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OrdersService } from '../api';
import { cartStore } from '../services/cartStore';
import { couponManager } from '../services/couponManager';

const SERVICE_ID_MAP: Record<string, number> = {
    'dry': 1,
    'wash': 2,
    'iron': 3,
    'wash_iron': 4,
    'shoe': 5,
    'premium': 11,
    'household': 1
};

export default function CouponsScreen() {
    const router = useRouter();
    const { source } = useLocalSearchParams();
    const [coupons, setCoupons] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCoupons = async () => {
            try {
                const cart = cartStore.getCart();
                const subtotal = cart.total || 0;
                const sid = Number(SERVICE_ID_MAP[source as string] || 1);

                const data = await OrdersService.getCoupons(subtotal, sid);
                setCoupons(data);
            } catch (error) {
                console.error("Failed to fetch coupons", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCoupons();
    }, [source]);
    return (
        <SafeAreaView style={styles.safeArea}>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Available Coupons</Text>
                    <Text style={styles.headerSubtitle}>Save on your services</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                {loading ? (
                    <ActivityIndicator size="large" color="#29b2fe" style={{ marginTop: 50 }} />
                ) : (
                    coupons.map((coupon, index) => (
                        <TouchableOpacity
                            key={`${coupon.id}-${index}`}
                            style={styles.couponCard}
                            onPress={() => {
                                couponManager.setSelectedCoupon(coupon.code);
                                router.back();
                            }}
                            activeOpacity={0.7}
                        >
                            {/* Left Discount Section */}
                            <View style={styles.discountSide}>
                                <Text style={styles.discountText}>{coupon.discount || 'OFF'}</Text>
                            </View>

                            {/* Right Content Section */}
                            <View style={styles.contentSide}>
                                <Text style={styles.couponCode}>{coupon.code}</Text>
                                <Text style={styles.couponDesc}>{coupon.description}</Text>
                            </View>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FAFCFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#f8f9fa',
        justifyContent: 'center',
        alignItems: 'center'
    },
    headerTitleContainer: { alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: '800', color: '#1e88e5' },
    headerSubtitle: { fontSize: 12, color: '#ADB5BD', fontWeight: '500' },
    container: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 40,
    },
    couponCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#f5f5f5',
        height: 90,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.02,
        shadowRadius: 10,
        elevation: 2,
    },
    discountSide: {
        width: 60,
        backgroundColor: '#29b2fe',
        justifyContent: 'center',
        alignItems: 'center',
    },
    discountText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '900',
        width: 100,
        textAlign: 'center',
        transform: [{ rotate: '-90deg' }],
    },
    contentSide: {
        flex: 1,
        paddingHorizontal: 20,
        justifyContent: 'center',
    },
    couponCode: {
        fontSize: 18,
        fontWeight: '900',
        color: '#1e88e5',
        marginBottom: 4,
    },
    couponDesc: {
        fontSize: 12,
        color: '#666',
        lineHeight: 16,
        fontWeight: '500',
    },
});
