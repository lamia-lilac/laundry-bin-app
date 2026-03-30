import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OrdersService } from '../api/orders';

const FALLBACK_DATES = [
    { id: '1', label: '24 Mar', full: '24 Mar 2026', sub: 'Today' },
    { id: '2', label: '25 Mar', full: '25 Mar 2026', sub: 'Tomorrow' },
    { id: '3', label: '26 Mar', full: '26 Mar 2026', sub: 'Wed' },
    { id: '4', label: '27 Mar', full: '27 Mar 2026', sub: 'Thu' },
];

const FALLBACK_SLOTS = [
    { id: '1', time: '10:00 am - 11:00 am', slot: '10:00 am - 11:00 am', sub: 'Between' },
    { id: '2', time: '11:00 am - 12:00 am', slot: '11:00 am - 12:00 am', sub: 'Between' },
    { id: '3', time: '12:00 am - 01:00 pm', slot: '12:00 am - 01:00 pm', sub: 'Between' },
    { id: '4', time: '01:00 pm - 02:00 pm', slot: '01:00 pm - 02:00 pm', sub: 'Between' },
];

export default function RescheduleScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { orderId, service } = params;

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [dates, setDates] = useState<any[]>(FALLBACK_DATES);
    const [pickupSlots, setPickupSlots] = useState<any[]>(FALLBACK_SLOTS);
    const [deliverySlots, setDeliverySlots] = useState<any[]>(FALLBACK_SLOTS);

    const [selectedPickupDate, setSelectedPickupDate] = useState<string | null>('1');
    const [selectedPickupSlot, setSelectedPickupSlot] = useState<string | null>('1');
    const [selectedDeliveryDate, setSelectedDeliveryDate] = useState<string | null>('2');
    const [selectedDeliverySlot, setSelectedDeliverySlot] = useState<string | null>('1');

    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            setLoading(true);
            const config = await OrdersService.getCheckoutConfig();

            // Map the API response fields correctly
            const availableDates = (config.date_slots && config.date_slots.length > 0) ? config.date_slots : FALLBACK_DATES;
            const pickupSlotsData = (config.pickup_slots && config.pickup_slots.length > 0) ? config.pickup_slots :
                ((config.time_slots && config.time_slots.length > 0) ? config.time_slots : FALLBACK_SLOTS);
            const deliverySlotsData = (config.delivery_slots && config.delivery_slots.length > 0) ? config.delivery_slots :
                ((config.time_slots && config.time_slots.length > 0) ? config.time_slots : FALLBACK_SLOTS);

            setDates(availableDates);
            setPickupSlots(pickupSlotsData);
            setDeliverySlots(deliverySlotsData);

            if (availableDates.length > 0) {
                const pDate = String(availableDates[0].id || availableDates[0].date || '1');
                const dDate = String(availableDates[Math.min(2, availableDates.length - 1)].id || availableDates[Math.min(2, availableDates.length - 1)].date || '2');
                setSelectedPickupDate(pDate);
                setSelectedDeliveryDate(dDate);
            }

            if (pickupSlotsData.length > 0) {
                setSelectedPickupSlot(String(pickupSlotsData[0].id));
            }

            if (deliverySlotsData.length > 0) {
                setSelectedDeliverySlot(String(deliverySlotsData[0].id));
            }
        } catch (error) {
            console.error('Config Fetch Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReschedule = async () => {
        if (!selectedPickupSlot || !selectedDeliverySlot) {
            alert('Please select both pickup and delivery slots');
            return;
        }

        try {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setSubmitting(true);

            // In a real app, you'd call a PATCH /orders/{id}/reschedule endpoint
            // For now, we simulate success
            setTimeout(() => {
                setSubmitting(false);
                alert('Order rescheduled successfully!');
                router.back();
            }, 1500);
        } catch (error: any) {
            alert(error.message || 'Something went wrong');
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#29b2fe" />
                <Text style={styles.loaderText}>Fetching Available Slots...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Reschedule Order</Text>
                    <Text style={styles.headerSubtitle}>Pick a new time</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                <Animated.View entering={FadeInDown.duration(500)}>
                    <Text style={styles.orderLabel}>Rescheduling {service || 'Order'} #{orderId}</Text>

                    {/* Pickup Date Selection */}
                    <Text style={styles.sectionTitle}>Select New Pickup Date</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateList}>
                        {dates.map((item) => {
                            const dateId = item.id || item.date;
                            const isSelected = selectedPickupDate === dateId;
                            return (
                                <TouchableOpacity
                                    key={dateId}
                                    style={[styles.dateCard, isSelected && styles.activeCard]}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setSelectedPickupDate(dateId);
                                    }}
                                >
                                    <Text style={[styles.dateDay, isSelected && styles.activeText]}>{item.sub || item.day}</Text>
                                    <Text style={[styles.dateNum, isSelected && styles.activeText]}>{item.label || item.date_formatted}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    {/* Time Slot Selection */}
                    <Text style={styles.sectionTitle}>Select Pickup Time</Text>
                    <View style={styles.slotGrid}>
                        {pickupSlots.map((slot) => {
                            const slotId = String(slot.id);
                            const isSelected = selectedPickupSlot === slotId;
                            return (
                                <TouchableOpacity
                                    key={slotId}
                                    style={[styles.slotCard, isSelected && styles.activeCard]}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setSelectedPickupSlot(slotId);
                                    }}
                                >
                                    <Text style={[styles.slotText, isSelected && styles.activeText]}>{slot.time || slot.slot}</Text>
                                    <Text style={[styles.slotSub, isSelected && styles.activeSubText]}>{slot.sub || 'Available'}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <View style={styles.divider} />

                    {/* Delivery Section */}
                    <Text style={styles.sectionTitle}>Select New Delivery Date</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateList}>
                        {dates.map((item) => {
                            const dateId = item.id || item.date;
                            const isSelected = selectedDeliveryDate === dateId;
                            return (
                                <TouchableOpacity
                                    key={dateId}
                                    style={[styles.dateCard, isSelected && styles.activeCard]}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setSelectedDeliveryDate(dateId);
                                    }}
                                >
                                    <Text style={[styles.dateDay, isSelected && styles.activeText]}>{item.sub || item.day}</Text>
                                    <Text style={[styles.dateNum, isSelected && styles.activeText]}>{item.label || item.date_formatted}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    <Text style={styles.sectionTitle}>Select Delivery Time</Text>
                    <View style={styles.slotGrid}>
                        {deliverySlots.map((slot) => {
                            const slotId = String(slot.id);
                            const isSelected = selectedDeliverySlot === slotId;
                            return (
                                <TouchableOpacity
                                    key={slotId}
                                    style={[styles.slotCard, isSelected && styles.activeCard]}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setSelectedDeliverySlot(slotId);
                                    }}
                                >
                                    <Text style={[styles.slotText, isSelected && styles.activeText]}>{slot.time || slot.slot}</Text>
                                    <Text style={[styles.slotSub, isSelected && styles.activeSubText]}>{slot.sub || 'Available'}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </Animated.View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.confirmButton, submitting && { opacity: 0.7 }]}
                    onPress={handleReschedule}
                    disabled={submitting}
                >
                    <Text style={styles.confirmButtonText}>
                        {submitting ? 'Updating...' : 'Confirm Reschedule'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FAFCFF' },
    loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
    loaderText: { marginTop: 12, color: '#ADB5BD', fontSize: 14, fontWeight: '600' },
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
    container: { padding: 20, paddingBottom: 40 },
    orderLabel: { fontSize: 14, color: '#ADB5BD', marginBottom: 20, fontWeight: '700', textTransform: 'uppercase' },
    sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1e88e5', marginBottom: 16, marginTop: 10 },
    dateList: { marginBottom: 20 },
    dateCard: {
        width: 80,
        height: 90,
        backgroundColor: '#fff',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 1.5,
        borderColor: '#f5f5f5',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 5,
        elevation: 1,
    },
    activeCard: { backgroundColor: '#29b2fe', borderColor: '#29b2fe', shadowOpacity: 0.1 },
    dateDay: { fontSize: 12, color: '#ADB5BD', fontWeight: '600', marginBottom: 4 },
    dateNum: { fontSize: 16, fontWeight: '800', color: '#212529' },
    activeText: { color: '#fff' },
    slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
    slotCard: {
        flex: 1,
        minWidth: '46%',
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderRadius: 18,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#f5f5f5',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 5,
        elevation: 1,
    },
    slotText: { fontSize: 13, fontWeight: '800', color: '#444', marginBottom: 2 },
    slotSub: { fontSize: 10, color: '#ADB5BD', fontWeight: '600' },
    activeSubText: { color: 'rgba(255,255,255,0.8)' },
    divider: { height: 1.5, backgroundColor: '#f8f9fa', marginVertical: 24 },
    footer: {
        paddingHorizontal: 20,
        paddingBottom: 34,
        paddingTop: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f5f5f5',
    },
    confirmButton: {
        backgroundColor: '#29b2fe',
        height: 60,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },
    confirmButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
