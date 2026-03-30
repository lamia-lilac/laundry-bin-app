import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OrdersService } from '../../api';

const STATUS_THEMES: Record<string, { bg: string, text: string }> = {
    info: { bg: '#eef8ff', text: '#29b2fe' },
    warning: { bg: '#fffcf0', text: '#f59e0b' },
    success: { bg: '#f0fff4', text: '#10b981' },
    error: { bg: '#fff5f5', text: '#ef4444' },
    default: { bg: '#f8f9fa', text: '#666' },
};

const mapStatus = (status: string): string => {
    const s = (status || '').toLowerCase();
    if (s.includes('delivered') || s.includes('completed') || s.includes('dropped')) return 'success';
    if (s.includes('assign') || s.includes('pickup') || s.includes('picked') || s.includes('process')) return 'warning';
    if (s.includes('schedule') || s.includes('new') || s.includes('pend')) return 'info';
    if (s.includes('cancel')) return 'error';
    return 'default';
};

const SERVICE_NAMES: Record<number, string> = {
    1: 'Dry Cleaning',
    2: 'Wash',
    3: 'Ironing',
    4: 'Wash & Ironing',
    5: 'Shoe Laundry',
    11: 'Premium Laundry',
    14: 'Household Cleaning'
};

const formatDate = (dateStr: string) => {
    if (!dateStr) return 'TBA';
    const date = dateStr.includes('T') ? dateStr.split('T')[0] : (dateStr.includes(' ') ? dateStr.split(' ')[0] : dateStr);
    return date;
};

const cleanPrice = (val: any) => {
    if (val === null || val === undefined) return '0';
    if (typeof val === 'number') return val.toString();
    const cleaned = val.toString().replace(/[^\d.]/g, '');
    return cleaned || '0';
};

const getOrderAmount = (b: any) => {
    if (!b) return '0';
    const val = b.final_amount ?? b.estimated_amount ?? b.total ?? b.amount;
    if (val === null || val === undefined) return '0';
    return cleanPrice(val);
};

const getOrderItemsCount = (b: any) => {
    if (!b) return 0;
    if (b.order_details && Array.isArray(b.order_details)) {
        return b.order_details.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || b.order_details.length;
    }
    if (b.items && Array.isArray(b.items)) return b.items.length;
    const val = b.items_count ?? b.total_items ?? b.total_quantity ?? b.quantity ?? b.item_count ?? b.qty;
    return val ? Number(val) : 0;
};

const getServiceName = (b: any) => {
    const sid = Number(b.service_id || b.order_service_id || b.service_type_id || b.category_id);
    if (sid === 11 || sid === 12 || sid === 13) return 'Premium Laundry';
    if (sid === 1) return 'Dry Cleaning';
    if (sid === 2) return 'Wash';
    if (sid === 3) return 'Ironing';
    if (sid === 4) return 'Wash & Ironing';
    if (sid === 5) return 'Shoe Laundry';
    if (sid === 14) return 'Household Cleaning';

    if (b.service_name) return b.service_name;
    if (b.service?.name) return b.service.name;
    if (b.category_name) return b.category_name;

    const str = JSON.stringify(b).toLowerCase();
    if (str.includes('premium')) return 'Premium Laundry';
    if (str.includes('shoe')) return 'Shoe Laundry';
    if (str.includes('dry')) return 'Dry Cleaning';
    if (str.includes('wash') && str.includes('iron')) return 'Wash & Ironing';
    if (str.includes('wash')) return 'Wash';
    if (str.includes('iron')) return 'Ironing';
    if (str.includes('household')) return 'Household Cleaning';

    return 'Laundry Order';
};

export default function BookingHistoryScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('demand');
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await OrdersService.getOrders();
            console.log('📌 Fetched Orders Data:', JSON.stringify(data, null, 2));
            const baseList = Array.isArray(data) ? data : (data.data || data.orders || []);

            // Unwrap nested attributes/data/order objects per item if present
            const orderList = baseList.map((o: any) => {
                let item = { ...o };
                // Handle nested structures
                const nested = o.attributes || o.data || o.order || o.booking || {};
                if (typeof nested === 'object') item = { ...item, ...nested };

                // If the id is missing but uid exists, use that
                if (!item.id && o.id) item.id = o.id;
                return item;
            });

            setOrders(orderList);
        } catch (error) {
            console.error('Fetch orders error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchOrders();
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const filteredOrders = orders.filter(o => {
        const s = (o.status || '').toLowerCase();
        const isDelivered = s.includes('delivered') || s.includes('completed');
        const isCancelled = s.includes('cancel');

        if (activeTab === 'demand') {
            // "Orders" Tab: Show everything (history included)
            return true;
        } else {
            // "Scheduled" Tab: Show active orders only (not delivered/cancelled)
            return !isDelivered && !isCancelled;
        }
    }).filter(o => {
        const term = searchQuery.toLowerCase();
        return (
            (o.service_name || o.order_number || o.id || '').toString().toLowerCase().includes(term) ||
            (SERVICE_NAMES[Number(o.service_id)] || '').toLowerCase().includes(term)
        );
    });

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={20} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Order History</Text>
                    <Text style={styles.headerSubtitle}>Your laundry records</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <View style={styles.tabsWrapper}>
                <View style={styles.tabsBackground}>
                    <TouchableOpacity
                        style={[styles.tabBtn, activeTab === 'demand' && styles.tabBtnActive]}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setActiveTab('demand');
                        }}
                    >
                        <Text style={[styles.tabText, activeTab === 'demand' && styles.tabTextActive]}>Orders</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tabBtn, activeTab === 'scheduled' && styles.tabBtnActive]}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setActiveTab('scheduled');
                        }}
                    >
                        <Text style={[styles.tabText, activeTab === 'scheduled' && styles.tabTextActive]}>Scheduled</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollBody}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#29b2fe" />
                }
            >
                <Animated.View entering={FadeInDown.delay(100)} style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color="#ADB5BD" />
                    <TextInput
                        placeholder="Search your orders..."
                        placeholderTextColor="#ADB5BD"
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </Animated.View>

                {loading ? (
                    <ActivityIndicator size="large" color="#29b2fe" style={{ marginTop: 50 }} />
                ) : filteredOrders.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={60} color="#eee" />
                        <Text style={styles.emptyText}>No orders found</Text>
                    </View>
                ) : filteredOrders.map((booking, index) => (
                    <Animated.View
                        key={booking.id}
                        entering={FadeInDown.delay(200 + index * 100)}
                        style={styles.orderCard}
                    >
                        <View style={styles.cardHeader}>
                            <View style={styles.serviceInfo}>
                                <Text style={styles.bookingIdCompact}>Order #{booking.order_number || booking.order_id || booking.id || 'N/A'}</Text>
                                <Text style={styles.serviceName}>
                                    {getServiceName(booking)}
                                </Text>
                                <Text style={styles.priceTag}>
                                    ₹{getOrderAmount(booking)}
                                </Text>
                            </View>
                            <View style={[styles.statusBadge, { backgroundColor: STATUS_THEMES[mapStatus(booking.status)].bg }]}>
                                <View style={[styles.statusDot, { backgroundColor: STATUS_THEMES[mapStatus(booking.status)].text }]} />
                                <Text style={[styles.statusLabel, { color: STATUS_THEMES[mapStatus(booking.status)].text }]}>
                                    {booking.status || 'Pending'}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.cardDivider} />

                        <View style={styles.detailsGrid}>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Pickup Date</Text>
                                <Text style={styles.detailValue}>{formatDate(booking.pickup_date)}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Expected Delivery</Text>
                                <Text style={styles.detailValue}>{formatDate(booking.delivery_date)}</Text>
                            </View>
                        </View>

                        <View style={styles.cardFooter}>
                            <View style={styles.itemsBadge}>
                                <Ionicons name="shirt-outline" size={14} color="#666" />
                                <Text style={styles.itemsLabel}>
                                    {getOrderItemsCount(booking)} Items
                                </Text>
                            </View>

                            <View style={styles.actionRow}>
                                {(booking.status === 'New' || booking.status === 'Pending' || booking.status === 'Order Placed') && (
                                    <TouchableOpacity
                                        style={styles.cancelBtn}
                                        onPress={() => {
                                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                            alert("Cancellation request sent for Order #" + (booking.order_number || booking.id));
                                        }}
                                    >
                                        <Text style={styles.cancelTxt}>Cancel</Text>
                                    </TouchableOpacity>
                                )}
                                <TouchableOpacity
                                    style={styles.detailsBtn}
                                    onPress={() => router.push(`/booking-details?id=${booking.id}` as any)}
                                >
                                    <Ionicons name="chevron-forward" size={18} color="#29b2fe" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </Animated.View>
                ))}

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FAFCFF' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#fff' },
    backBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center' },
    headerTitleContainer: { alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: '800', color: '#1e88e5' },
    headerSubtitle: { fontSize: 12, color: '#ADB5BD', fontWeight: '500' },
    tabsWrapper: { paddingHorizontal: 20, marginTop: 20, marginBottom: 24 },
    tabsBackground: { flexDirection: 'row', backgroundColor: '#f1f4f9', borderRadius: 20, padding: 6 },
    tabBtn: { flex: 1, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    tabBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    tabText: { fontSize: 13, color: '#ADB5BD', fontWeight: '700' },
    tabTextActive: { color: '#1e88e5' },
    scrollBody: { paddingHorizontal: 20, paddingBottom: 40 },
    searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 24, paddingHorizontal: 16, height: 56, marginBottom: 20, borderWidth: 1, borderColor: '#f5f5f5' },
    searchInput: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '600', color: '#212529' },
    orderCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#f5f5f5', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.02, shadowRadius: 10, elevation: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    serviceInfo: { flex: 1 },
    bookingIdCompact: { fontSize: 9, color: '#ADB5BD', fontWeight: '800', textTransform: 'uppercase', marginBottom: 2 },
    serviceName: { fontSize: 15, fontWeight: '900', color: '#444', marginBottom: 4 },
    priceTag: { fontSize: 18, fontWeight: '900', color: '#29b2fe' },
    billPending: { fontSize: 12, fontWeight: '600', color: '#ADB5BD' },
    statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
    statusDot: { width: 6, height: 6, borderRadius: 3 },
    statusLabel: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
    cardDivider: { height: 1.5, backgroundColor: '#f8f9fa', marginVertical: 16 },
    detailsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    detailItem: { gap: 4 },
    detailLabel: { fontSize: 11, color: '#ADB5BD', fontWeight: '700', textTransform: 'uppercase' },
    detailValue: { fontSize: 13, color: '#444', fontWeight: '700' },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    itemsBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#eff8ff', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
    itemsLabel: { fontSize: 12, color: '#29b2fe', fontWeight: '800' },
    actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    cancelBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#fecaca', backgroundColor: '#fff5f5' },
    cancelTxt: { fontSize: 12, color: '#ef4444', fontWeight: '800' },
    trackBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: '#1e88e5' },
    trackTxt: { fontSize: 12, color: '#fff', fontWeight: '800' },
    detailsBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center' },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 60,
        gap: 12,
    },
    emptyText: {
        fontSize: 16,
        color: '#ADB5BD',
        fontWeight: '600',
    },
});
