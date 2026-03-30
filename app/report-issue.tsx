import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OrdersService } from '../api';
import { fetchApi } from '../api/base';

const ISSUE_OPTIONS = [
    'Wrong Pick Up Point',
    'Entered Wrong Location',
    'Found Another Booking Option',
    'Need More Time',
    'Booking Request To Cancel',
    'Other'
];

export default function ReportIssueScreen() {
    const router = useRouter();
    const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
    const [description, setDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [orders, setOrders] = useState<any[]>([]);
    const [selectedOrderId, setSelectedOrderId] = useState<string | number | null>(null);
    const [loadingOrders, setLoadingOrders] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await OrdersService.getOrders();
                // Support various response formats (direct array or {data: []})
                const orderList = Array.isArray(response) ? response : (response.data || []);
                setOrders(orderList);
                if (orderList.length > 0) {
                    setSelectedOrderId(orderList[0].id);
                }
            } catch (error) {
                console.error('Fetch orders for report error:', error);
            } finally {
                setLoadingOrders(false);
            }
        };
        fetchOrders();
    }, []);

    const handleConfirm = async () => {
        if (!selectedOrderId) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert('No Order Found', 'You must have an active order to report an issue using this screen.');
            return;
        }

        if (!selectedIssue) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert('Selection Required', 'Please select an issue type to continue.');
            return;
        }

        setIsSubmitting(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        try {
            const response = await fetchApi('/customer/report-issue', {
                method: 'POST',
                body: JSON.stringify({
                    order_id: selectedOrderId,
                    reason: selectedIssue, // Changed from 'issue' to 'reason'
                    description: description
                })
            });

            if (response.success || response.status === 'success' || response.status === 200) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                Alert.alert('Success', 'Your issue has been reported. Our team will contact you shortly.');
                router.back();
            } else {
                Alert.alert('Error', response.message || 'Something went wrong while reporting.');
            }
        } catch (error: any) {
            console.error('Report issue error:', error);
            // Error toast is already handled in base.ts
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#1a1a1a" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Report An Issue</Text>
                <View style={{ width: 44 }} />
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>

                    {/* Order Selection */}
                    <Animated.View entering={FadeInDown.delay(100)} style={styles.section}>
                        <Text style={styles.sectionLabel}>Select Your Order</Text>
                        {loadingOrders ? (
                            <ActivityIndicator color="#29b2fe" style={{ alignSelf: 'flex-start', marginVertical: 10 }} />
                        ) : orders.length === 0 ? (
                            <View style={styles.noOrderBox}>
                                <Ionicons name="alert-circle" size={18} color="#e53935" />
                                <Text style={styles.noOrderSub}>No active orders found to report an issue for.</Text>
                            </View>
                        ) : (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.orderScroller}>
                                {orders.map(order => (
                                    <TouchableOpacity
                                        key={order.id}
                                        style={[styles.orderChip, selectedOrderId === order.id && styles.orderChipActive]}
                                        onPress={() => {
                                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                            setSelectedOrderId(order.id);
                                        }}
                                    >
                                        <Text style={[styles.orderChipId, selectedOrderId === order.id && styles.textWhite]}>#{order.id || order.order_id}</Text>
                                        <Text style={[styles.orderChipDate, selectedOrderId === order.id && styles.textWhite]}>{order.date || order.created_at?.split(' ')[0] || 'Recent'}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        )}
                    </Animated.View>

                    <Animated.View entering={FadeInDown.delay(200)} style={styles.section}>
                        <Text style={styles.sectionLabel}>Select An Issue</Text>
                        <View style={styles.optionsList}>
                            {ISSUE_OPTIONS.map((item, idx) => (
                                <TouchableOpacity
                                    key={idx}
                                    style={styles.optionRow}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setSelectedIssue(item);
                                    }}
                                >
                                    <View style={[styles.radioOuter, selectedIssue === item && styles.radioActive]}>
                                        {selectedIssue === item && <View style={styles.radioInner} />}
                                    </View>
                                    <Text style={[styles.optionLabel, selectedIssue === item && styles.optionLabelActive]}>{item}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </Animated.View>

                    <Animated.View entering={FadeInDown.delay(300)} style={styles.inputArea}>
                        <TextInput
                            placeholder="Type Your Issues"
                            placeholderTextColor="#ADB5BD"
                            multiline
                            numberOfLines={5}
                            style={styles.textArea}
                            value={description}
                            onChangeText={setDescription}
                            textAlignVertical="top"
                        />
                    </Animated.View>
                </ScrollView>

                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.confirmBtn, (!selectedIssue || !selectedOrderId) && styles.btnDisabled]}
                        onPress={handleConfirm}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.confirmBtnText}>Confirm</Text>}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f8f9fa' },
    backButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
    container: { padding: 24 },
    section: { marginBottom: 32 },
    sectionLabel: { fontSize: 16, fontWeight: '600', color: '#444', marginBottom: 16 },
    optionsList: { gap: 4 },
    optionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 14 },
    radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#eee', justifyContent: 'center', alignItems: 'center' },
    radioActive: { borderColor: '#29b2fe' },
    radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#29b2fe' },
    optionLabel: { fontSize: 14, color: '#444', fontWeight: '500' },
    optionLabelActive: { color: '#1a1a1a', fontWeight: '600' },
    orderScroller: { flexDirection: 'row', paddingBottom: 10 },
    orderChip: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, backgroundColor: '#f8f9fa', marginRight: 12, borderWidth: 1.5, borderColor: '#f0f0f0', alignItems: 'center' },
    orderChipActive: { backgroundColor: '#29b2fe', borderColor: '#29b2fe' },
    orderChipId: { fontSize: 14, fontWeight: '800', color: '#1a1a1a', marginBottom: 2 },
    orderChipDate: { fontSize: 10, color: '#ADB5BD', fontWeight: '600' },
    textWhite: { color: '#fff' },
    noOrderBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff5f5', padding: 14, borderRadius: 16 },
    noOrderSub: { fontSize: 13, color: '#e53935', fontWeight: '600', flex: 1 },
    inputArea: { marginTop: 10 },
    textArea: { backgroundColor: '#f8f9fa', borderRadius: 20, padding: 20, minHeight: 140, fontSize: 14, color: '#1a1a1a', fontWeight: '500', borderWidth: 1, borderColor: '#f0f0f0' },
    footer: { padding: 24, paddingBottom: 34 },
    confirmBtn: { backgroundColor: '#29b2fe', height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', shadowColor: '#29b2fe', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
    btnDisabled: { opacity: 0.6 },
    confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
