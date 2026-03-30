import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LaundryService } from '../api';
import { cartStore } from '../services/cartStore';

export default function HouseholdCleaningScreen() {
    const router = useRouter();
    const [quantities, setQuantities] = useState<Record<string, number>>({});
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [items, setItems] = useState<any[]>([]);
    const [allLoadedItems, setAllLoadedItems] = useState<Record<string, any>>({});
    const [packInfo, setPackInfo] = useState<any>(null);

    useEffect(() => {
        const fetchHouseholdItems = async () => {
            setLoading(true);
            try {
                const data = await LaundryService.getItems({ section: 'household' });
                console.log("HOUSEHOLD API RESPONSE:", JSON.stringify(data));

                if (data.pack_info) {
                    setPackInfo(data.pack_info);
                }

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
                console.error('Fetch household items error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHouseholdItems();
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

        Object.entries(quantities).forEach(([id, qty]) => {
            const item = allLoadedItems[id];
            if (item && qty > 0) {
                itemsCount += qty;
                priceCount += item.price * qty;
            }
        });
        return { itemsCount, priceCount };
    };

    const { itemsCount, priceCount } = calculateTotals();

    const handleContinueSpace = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        const selectedItems: any[] = [];
        Object.entries(quantities).forEach(([id, qty]) => {
            const item = allLoadedItems[id];
            if (item && qty > 0) {
                selectedItems.push({
                    id: item.id,
                    label: item.name,
                    price: item.price,
                    qty: qty,
                    service_id: 1
                });
            }
        });

        cartStore.setCart(selectedItems, priceCount, itemsCount);
        router.push('/pack-details');
    };

    const filteredItems = items.filter(it => it.name.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Household</Text>
                    <Text style={styles.headerSubtitle}></Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                {/* Premium Pack Promo */}
                {packInfo && (
                    <TouchableOpacity style={styles.packPromoEnhanced}>
                        <View style={styles.packGradient}>
                            <MaterialCommunityIcons name="star-circle" size={32} color="#FFD700" />
                            <View style={styles.packTextWrap}>
                                <Text style={styles.packTitle}>{packInfo.label || `Household Special Pack`}</Text>
                                <Text style={styles.packDesc}>{packInfo.note || `Save more with our bulk cleaning packs`}</Text>
                            </View>
                            <View style={styles.packPriceBox}>
                                <Text style={styles.packPrice}>₹{packInfo.price_per_pack}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                )}

                {/* Refined Search */}
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={18} color="#ADB5BD" />
                    <TextInput
                        placeholder="Search items (e.g. Curtains, Bedspread...)"
                        placeholderTextColor="#ADB5BD"
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                {/* Items List */}
                <View style={styles.itemList}>
                    {loading ? (
                        <ActivityIndicator size="large" color="#29b2fe" style={{ marginTop: 40 }} />
                    ) : filteredItems.map((item, index) => {
                        const qty = quantities[item.id] || 0;
                        return (
                            <Animated.View key={item.id} entering={FadeInDown.delay(index * 30).duration(400)} style={styles.itemRowEnhanced}>
                                <View style={styles.itemImageBox}>
                                    <MaterialCommunityIcons name="home-outline" size={24} color="#ADB5BD" />
                                </View>
                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemName}>{item.name}</Text>
                                    <Text style={styles.itemPrice}>₹{item.price}</Text>
                                </View>
                                <View style={[styles.counterBoxEnhanced, qty > 0 && styles.counterBoxActive]}>
                                    {qty > 0 && (
                                        <>
                                            <TouchableOpacity style={styles.counterBtn} onPress={() => handleDec(item.id)}>
                                                <Ionicons name="remove" size={18} color="#29b2fe" />
                                            </TouchableOpacity>
                                            <Text style={styles.counterValue}>{qty}</Text>
                                        </>
                                    )}
                                    <TouchableOpacity
                                        style={[styles.counterBtn, qty === 0 && styles.addBtnPrimary]}
                                        onPress={() => handleInc(item.id)}
                                    >
                                        <Ionicons name="add" size={18} color={qty === 0 ? "#fff" : "#29b2fe"} />
                                    </TouchableOpacity>
                                </View>
                            </Animated.View>
                        );
                    })}
                </View>

                <TouchableOpacity style={styles.clearBtn} onPress={() => setQuantities({})}>
                    <Text style={styles.clearBtnText}>Clear Selections</Text>
                </TouchableOpacity>
            </ScrollView>

            <View style={styles.bottomBarEnhanced}>
                <View style={styles.totalDisplay}>
                    <Text style={styles.totalLabel}>Subtotal</Text>
                    <View style={styles.priceRow}>
                        <Text style={styles.totalText}>₹{priceCount}</Text>
                        <View style={styles.dot} />
                        <Text style={styles.totalSubText}>{itemsCount} Items</Text>
                    </View>
                </View>
                <TouchableOpacity
                    style={[styles.continueBtnEnhanced, itemsCount === 0 && styles.btnDisabled]}
                    disabled={itemsCount === 0}
                    onPress={handleContinueSpace}
                >
                    <Text style={styles.continueText}>Review Pack</Text>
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
    container: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 120 },
    packPromoEnhanced: {
        backgroundColor: '#1e88e5',
        borderRadius: 24,
        overflow: 'hidden',
        marginBottom: 24,
        shadowColor: '#1e88e5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
    },
    packGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        gap: 12,
    },
    packTextWrap: { flex: 1 },
    packTitle: { fontSize: 15, fontWeight: '800', color: '#fff', marginBottom: 2 },
    packDesc: { fontSize: 11, color: '#f0faff', fontWeight: '500' },
    packPriceBox: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    packPrice: { fontSize: 16, fontWeight: '900', color: '#fff' },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f6f7',
        paddingHorizontal: 16,
        borderRadius: 16,
        height: 52,
        marginBottom: 24
    },
    searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: '#212529', fontWeight: '500' },
    itemList: { marginBottom: 20 },
    itemRowEnhanced: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#f5f5f5',
    },
    itemImageBox: {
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
    itemPrice: { fontSize: 14, color: '#29b2fe', fontWeight: '800' },
    counterBoxEnhanced: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 14,
        padding: 4,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    counterBoxActive: { backgroundColor: '#fff', borderColor: '#29b2fe' },
    counterBtn: { width: 34, height: 34, justifyContent: 'center', alignItems: 'center' },
    addBtnPrimary: { backgroundColor: '#29b2fe', borderRadius: 10 },
    counterValue: { fontSize: 14, fontWeight: '800', color: '#1e88e5', minWidth: 18, textAlign: 'center' },
    clearBtn: { alignItems: 'center', paddingVertical: 12 },
    clearBtnText: { fontSize: 14, color: '#ADB5BD', textDecorationLine: 'underline', fontWeight: '600' },
    bottomBarEnhanced: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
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
    totalDisplay: { flex: 1 },
    totalLabel: { fontSize: 10, color: '#ADB5BD', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    totalText: { fontSize: 22, fontWeight: '900', color: '#29b2fe' },
    dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#ADB5BD' },
    totalSubText: { fontSize: 13, color: '#666', fontWeight: '600' },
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
