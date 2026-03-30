import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OrdersService } from '../api';

export default function BookingDetailsScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isExpress, setIsExpress] = useState(false);

    const cleanPrice = (val: any) => {
        if (val === null || val === undefined) return '0';
        if (typeof val === 'number') return val.toString();
        const cleaned = val.toString().replace(/[^\d.]/g, '');
        return cleaned || '0';
    };

    const getOrderAmount = (b: any) => {
        if (!b) return '0';
        const val = b.estimated_amount ?? b.final_amount ?? b.total ?? b.grand_total ?? b.amount ?? b.total_amount ?? b.payable_amount ?? b.bill_amount ?? b.net_amount ?? b.bill?.total ?? b.order?.total ?? b.totalAmount ?? b.grandTotal ?? b.order_total;
        if (val === null || val === undefined) return '0';
        return cleanPrice(val);
    };

    const getItemsCount = (order: any) => {
        if (!order) return 0;
        if (order.order_details && Array.isArray(order.order_details)) {
            return order.order_details.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || order.order_details.length;
        }
        if (order.items && Array.isArray(order.items)) return order.items.length;
        const val = order.items_count ?? order.total_items ?? order.total_quantity;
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

        const str = JSON.stringify(b).toLowerCase();
        if (str.includes('premium')) return 'Premium service';
        if (str.includes('shoe')) return 'Shoe &footwear service';
        if (str.includes('dry')) return 'Dry Cleaning';
        if (str.includes('wash') && str.includes('iron')) return 'Wash & Ironing';
        if (str.includes('wash')) return 'Wash';
        if (str.includes('iron')) return 'Ironing';
        return 'Laundry Order';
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

    useEffect(() => {
        const fetchDetails = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const data = await OrdersService.getOrderById(id);
                console.log('📌 Fetch details data:', JSON.stringify(data, null, 2));
                let orderObj = data.data || data;

                // Unwrap if it has its own data/attributes nested
                if (orderObj.data && typeof orderObj.data === 'object') orderObj = { ...orderObj, ...orderObj.data };
                if (orderObj.attributes && typeof orderObj.attributes === 'object') orderObj = { ...orderObj, ...orderObj.attributes };

                setOrder(orderObj);
                setIsExpress(orderObj.is_express || false);
            } catch (error) {
                console.error('Fetch order details error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    if (loading) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Loading Order...</Text>
                    <View style={{ width: 44 }} />
                </View>
                <ActivityIndicator size="large" color="#29b2fe" style={{ marginTop: 100 }} />
            </SafeAreaView>
        );
    }

    if (!order) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Order Not Found</Text>
                    <View style={{ width: 44 }} />
                </View>
                <Text style={{ textAlign: 'center', marginTop: 50, color: '#666' }}>Could not retrieve order details.</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Order Details</Text>
                    <Text style={styles.headerSubtitle}>Summary of your booking</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                <Text style={styles.bookingId}>Booking ID : {order.order_number || order.id}</Text>

                <View style={styles.serviceRow}>

                    <View>
                        <Text style={styles.serviceTitle}>
                            {order.service_name || order.service?.name || SERVICE_NAMES[Number(order.service_id)] || 'Laundry Order'}
                        </Text>

                        {/* ✅ ADD THIS LINE */}
                        <Text style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
                            {getItemsCount(order)} items
                        </Text>
                    </View>

                    <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>
                            {order.status || 'Pending'}
                        </Text>
                    </View>

                </View>

                {/* Pickup Details */}
                <Text style={styles.sectionHeader}>Pickup Details</Text>
                <View style={styles.addressCard}>
                    <Text style={styles.addressTitle}>Address</Text>
                    <Text style={styles.addressSub}>
                        {(() => {
                            const addr = order.location || order.address;
                            if (typeof addr === 'string') return addr;
                            if (addr && typeof addr === 'object') return addr.address || addr.name || 'Kozhikode';
                            return 'Kozhikode';
                        })()}
                    </Text>
                </View>
                <View style={styles.timeCard}>
                    <Text style={styles.timeText}>{order.pickup_date} | {order.pickup_time || 'Slot TBA'}</Text>
                    <Ionicons name="time-outline" size={20} color="#999" />
                </View>

                {/* Delivery Details */}
                <Text style={styles.sectionHeader}>Delivery Details</Text>
                <View style={styles.addressCard}>
                    <Text style={styles.addressTitle}>Mode</Text>
                    <Text style={styles.addressSub}>{order.delivery_type || 'Home Delivery'}</Text>
                </View>
                <View style={styles.timeCard}>
                    <Text style={styles.timeText}>{order.delivery_date} | {order.delivery_time || 'Slot TBA'}</Text>
                    <Ionicons name="time-outline" size={20} color="#999" />
                </View>

                {/* Order Itemsized List */}
                {order.order_details && order.order_details.length > 0 && (
                    <>
                        <Text style={styles.sectionHeader}>Order Items</Text>
                        <View style={styles.itemsCard}>
                            {order.order_details.map((item: any, idx: number) => (
                                <View key={idx} style={[styles.itemRow, idx !== order.order_details.length - 1 && styles.itemRowBorder]}>
                                    <View style={styles.itemMain}>
                                        <Text style={styles.itemName}>{item.item?.name || 'Item'}</Text>
                                        <Text style={styles.itemService}>{item.service?.name || 'Laundry'}</Text>
                                    </View>
                                    <View style={styles.itemRight}>
                                        <Text style={styles.itemQty}>x {item.quantity}</Text>
                                        <Text style={styles.itemPrice}>₹{item.total_price || (item.quantity * item.unit_price)}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </>
                )}

                {/* Payment Details */}
                <Text style={styles.sectionHeader}>Payment Details</Text>

                <View style={styles.paymentCard}>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Subtotal</Text>
                        <Text style={styles.detailValue}>
                            ₹{Number(order.estimated_amount || 0) - Number(order.delivery_charge || 0)}
                        </Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Delivery Charge</Text>
                        <Text style={styles.detailValue}>₹{order.delivery_charge || 0}</Text>
                    </View>

                    {Number(order.discount_amount || 0) > 0 && (
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Discount</Text>
                            <Text style={styles.discountValue}>-₹{order.discount_amount}</Text>
                        </View>
                    )}

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total Amount</Text>
                        <Text style={styles.totalValue}>
                            ₹{order.final_amount || order.estimated_amount || getOrderAmount(order)}
                        </Text>
                    </View>

                </View>
                {/* Payment Method */}
                <Text style={styles.sectionHeader}>Payment Method</Text>
                <View style={styles.methodCard}>
                    <Text style={styles.methodText}>{order.payment_method || 'Cash'}</Text>
                    <View style={styles.radioOuter}>
                        <View style={styles.radioInner} />
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.rescheduleButton}
                    onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        router.push({
                            pathname: '/reschedule',
                            params: { orderId: order.order_number || order.id, service: order.service_name }
                        } as any);
                    }}
                >
                    <Text style={styles.rescheduleButtonText}>Reschedule</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FAFCFF' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#fff' },
    backButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center' },
    headerTitleContainer: { alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: '800', color: '#1e88e5' },
    headerSubtitle: { fontSize: 12, color: '#ADB5BD', fontWeight: '500' },
    container: { padding: 20 },
    bookingId: { fontSize: 14, color: '#ADB5BD', fontWeight: '700', marginBottom: 20, textTransform: 'uppercase' },
    serviceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingBottom: 24, borderBottomWidth: 1.5, borderBottomColor: '#f8f9fa' },
    serviceTitle: { fontSize: 16, fontWeight: '800', color: '#444' },
    statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: '#eff8ff' },
    statusText: { fontSize: 11, color: '#29b2fe', fontWeight: '800', textTransform: 'uppercase' },
    sectionHeader: { fontSize: 13, color: '#ADB5BD', fontWeight: '700', textTransform: 'uppercase', marginBottom: 12, marginTop: 8 },
    addressCard: { padding: 20, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#f8f9fa', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.01, shadowRadius: 10, elevation: 1 },
    addressTitle: { fontSize: 15, fontWeight: '800', color: '#444', marginBottom: 4 },
    addressSub: { fontSize: 13, color: '#ADB5BD', fontWeight: '500' },
    timeCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#eff8ff', marginBottom: 20 },
    timeText: { fontSize: 13, color: '#444', fontWeight: '700' },
    expressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingHorizontal: 4 },
    expressLabel: { fontSize: 14, color: '#666', fontWeight: '600' },
    paymentCard: { marginBottom: 24, backgroundColor: '#fff', borderRadius: 24, padding: 20, borderWidth: 1.5, borderColor: '#f8f9fa' },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
    detailLabel: { fontSize: 14, color: '#ADB5BD', fontWeight: '600' },
    detailValue: { fontSize: 14, color: '#444', fontWeight: '800' },
    discountValue: { fontSize: 14, color: '#10b981', fontWeight: '800' },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 16, borderTopWidth: 1.5, borderTopColor: '#f8f9fa' },
    totalLabel: { fontSize: 16, fontWeight: '900', color: '#1e88e5' },
    totalValue: { fontSize: 18, fontWeight: '900', color: '#1e88e5' },
    methodCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderRadius: 20, backgroundColor: '#eff8ff', borderWidth: 1.5, borderColor: '#d1e9ff', marginBottom: 40 },
    methodText: { fontSize: 15, color: '#1e88e5', fontWeight: '800' },
    radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#29b2fe', justifyContent: 'center', alignItems: 'center' },
    radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#29b2fe' },
    itemsLabel: { fontSize: 12, color: '#29b2fe', fontWeight: '800' },
    itemsCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, borderWidth: 1.5, borderColor: '#f8f9fa', marginBottom: 20 },
    itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
    itemRowBorder: { borderBottomWidth: 1, borderBottomColor: '#f1f4f9' },
    itemMain: { flex: 1 },
    itemName: { fontSize: 14, fontWeight: '800', color: '#444', marginBottom: 2 },
    itemService: { fontSize: 11, color: '#ADB5BD', fontWeight: '600' },
    itemRight: { alignItems: 'flex-end', gap: 2 },
    itemQty: { fontSize: 12, color: '#666', fontWeight: '700' },
    itemPrice: { fontSize: 14, fontWeight: '800', color: '#29b2fe' },
    footer: { flexDirection: 'row', padding: 24, paddingBottom: 34, gap: 12, borderTopWidth: 1.5, borderTopColor: '#f8f9fa', backgroundColor: '#fff' },
    cancelButton: { flex: 1, height: 56, borderRadius: 16, borderWidth: 1.5, borderColor: '#fecaca', backgroundColor: '#fff5f5', justifyContent: 'center', alignItems: 'center' },
    cancelButtonText: { color: '#ef4444', fontSize: 15, fontWeight: '800' },
    rescheduleButton: { flex: 1.5, height: 56, borderRadius: 16, backgroundColor: '#29b2fe', justifyContent: 'center', alignItems: 'center', shadowColor: '#29b2fe', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
    rescheduleButtonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
