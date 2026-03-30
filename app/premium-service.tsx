import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LaundryService } from '../api';
import { cartStore } from '../services/cartStore';

const { width } = Dimensions.get('window');

export default function PremiumServiceScreen() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [quantities, setQuantities] = useState<Record<string, number>>({});
    const [items, setItems] = useState<any[]>([]);
    const [allLoadedItems, setAllLoadedItems] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchPremiumItems = async () => {
            setLoading(true);
            try {
                // Fetch premium items without gender categories
                const data = await LaundryService.getItems({ section: 'premium' });
                console.log("PREMIUM API RESPONSE:", JSON.stringify(data));

                let fetchedItems: any[] = [];
                if (data.groups && Array.isArray(data.groups)) {
                    fetchedItems = data.groups.flatMap((g: any) => g.items || []);
                } else {
                    fetchedItems = Array.isArray(data) ? data : (data.data || data.items || []);
                }

                setItems(fetchedItems);

                const newCache = { ...allLoadedItems };
                fetchedItems.forEach((it: any) => {
                    newCache[it.id] = it;
                });
                setAllLoadedItems(newCache);
            } catch (error) {
                console.error('Fetch premium items error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPremiumItems();
    }, []);

    const handleInc = (id: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setQuantities(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    };

    const handleDec = (id: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setQuantities(prev => {
            const current = prev[id] || 0;
            if (current <= 0) return prev;
            return { ...prev, [id]: current - 1 };
        });
    };

    const calculateTotals = () => {
        let itemsCount = 0;
        let priceCount = 0;
        Object.keys(quantities).forEach(id => {
            const qty = quantities[id];
            const item = allLoadedItems[id];
            if (item && qty > 0) {
                itemsCount += qty;
                priceCount += item.price * qty;
            }
        });
        return { itemsCount, priceCount };
    };

    const { itemsCount, priceCount } = calculateTotals();

    const handleContinuePremium = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        const selectedItems: any[] = [];
        Object.keys(quantities).forEach(id => {
            const qty = quantities[id];
            const item = allLoadedItems[id];
            if (item && qty > 0) {
                selectedItems.push({
                    id: item.id,
                    label: item.name,
                    price: item.price,
                    qty: qty,
                    service_id: 11
                });
            }
        });
        cartStore.setCart(selectedItems, priceCount, itemsCount);
        router.push('/special-instructions-premium');
    };

    const filteredItems = items.filter(it => it.name.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Premium</Text>
                    <Text style={styles.headerSubtitle}>Luxury Care</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.filterSection}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={18} color="#ADB5BD" style={{ marginRight: 8 }} />
                    <TextInput
                        placeholder="Search luxury items..."
                        placeholderTextColor="#ADB5BD"
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.itemsList}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#FFD700" />
                        <Text style={styles.loadingText}>Fetching luxury catalog...</Text>
                    </View>
                ) : filteredItems.length > 0 ? (
                    filteredItems.map((item, index) => {
                        const qty = quantities[item.id] || 0;
                        return (
                            <Animated.View key={item.id} entering={FadeInDown.delay(index * 30).duration(400)} style={styles.itemCardEnhanced}>
                                <View style={styles.itemIconBox}>
                                    <MaterialCommunityIcons name="star-outline" size={24} color="#FFD700" />
                                </View>
                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemName}>{item.name}</Text>
                                    <Text style={styles.itemPrice}>₹{item.price}</Text>
                                </View>
                                <View style={[styles.quantityControls, qty > 0 && styles.qtyControlsActive]}>
                                    {qty > 0 && (
                                        <>
                                            <TouchableOpacity style={styles.qtyBtn} onPress={() => handleDec(item.id)}>
                                                <Ionicons name="remove" size={18} color="#29b2fe" />
                                            </TouchableOpacity>
                                            <Text style={styles.qtyText}>{qty}</Text>
                                        </>
                                    )}
                                    <TouchableOpacity
                                        style={[styles.qtyBtn, qty === 0 && styles.addBtnPrimary]}
                                        onPress={() => handleInc(item.id)}
                                    >
                                        <Ionicons name="add" size={18} color={qty === 0 ? "#fff" : "#29b2fe"} />
                                    </TouchableOpacity>
                                </View>
                            </Animated.View>
                        );
                    })
                ) : (
                    <View style={styles.emptyState}>
                        <Ionicons name="basket-outline" size={64} color="#f0f0f0" />
                        <Text style={styles.emptyText}>No premium items found</Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles.bottomBarEnhanced}>
                <View style={styles.totalsContainer}>
                    <Text style={styles.totalLabel}>Estimate Total</Text>
                    <View style={styles.priceRow}>
                        <Text style={styles.totalPrice}>₹{priceCount}</Text>
                        <View style={styles.dot} />
                        <Text style={styles.totalItemsCount}>{itemsCount} Items</Text>
                    </View>
                </View>
                <TouchableOpacity
                    style={[styles.continueBtnEnhanced, itemsCount === 0 && styles.btnDisabled]}
                    disabled={itemsCount === 0}
                    onPress={handleContinuePremium}
                >
                    <Text style={styles.continueText}>Review Order</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FAFCFF' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff'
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
    filterSection: {
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: '#f8f9fa',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f6f7',
        paddingHorizontal: 14,
        borderRadius: 16,
        height: 50,
        marginBottom: 16,
    },
    searchInput: { flex: 1, fontSize: 14, color: '#212529', fontWeight: '500' },
    itemsList: { padding: 20, paddingBottom: 120 },
    loadingContainer: { alignItems: 'center', marginTop: 60 },
    loadingText: { marginTop: 12, color: '#ADB5BD', fontSize: 14, fontWeight: '500' },
    itemCardEnhanced: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 20,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#f5f5f5',
    },
    itemIconBox: {
        width: 48,
        height: 48,
        backgroundColor: '#fcfdfe',
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    itemInfo: { flex: 1 },
    itemName: { fontSize: 15, fontWeight: '700', color: '#1e88e5', marginBottom: 2 },
    itemPrice: { fontSize: 14, color: '#FFD700', fontWeight: '800' },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 14,
        padding: 4,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    qtyControlsActive: { backgroundColor: '#fff', borderColor: '#29b2fe' },
    qtyBtn: { width: 34, height: 34, justifyContent: 'center', alignItems: 'center' },
    addBtnPrimary: { backgroundColor: '#29b2fe', borderRadius: 10 },
    qtyText: { marginHorizontal: 10, fontSize: 14, fontWeight: '800', color: '#1e88e5', minWidth: 18, textAlign: 'center' },
    emptyState: { alignItems: 'center', marginTop: 80, gap: 12 },
    emptyText: { color: '#ADB5BD', fontSize: 14, fontWeight: '500' },
    bottomBarEnhanced: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 34,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f5f5f5',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 10,
    },
    totalsContainer: { flex: 1 },
    totalLabel: { fontSize: 10, color: '#ADB5BD', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    totalPrice: { fontSize: 22, fontWeight: '900', color: '#29b2fe' },
    dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#ADB5BD' },
    totalItemsCount: { fontSize: 13, color: '#666', fontWeight: '600' },
    continueBtnEnhanced: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#29b2fe',
        paddingHorizontal: 24,
        height: 54,
        borderRadius: 18,
        gap: 10,
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    btnDisabled: { opacity: 0.5, backgroundColor: '#ADB5BD', shadowOpacity: 0 },
    continueText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
