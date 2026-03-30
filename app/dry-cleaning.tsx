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

const GENDER_CATEGORIES = [
    { id: 'men', title: 'Men' },
    { id: 'women', title: 'Women' },
    { id: 'kids', title: 'Kids' },
];

export default function DryCleaningScreen() {
    const router = useRouter();
    const [selectedGender, setSelectedGender] = useState('men');
    const [searchQuery, setSearchQuery] = useState('');
    const [quantities, setQuantities] = useState<Record<string, number>>({});
    const [items, setItems] = useState<any[]>([]);
    const [allLoadedItems, setAllLoadedItems] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchDryItems = async () => {
            setLoading(true);
            try {
                // Fetch items specifically for this service and selected gender
                const data = await LaundryService.getItems({
                    service_id: 1,
                    gender: selectedGender
                });
                console.log(`DRY API RESPONSE (${selectedGender}):`, JSON.stringify(data));

                let fetchedItems: any[] = [];
                if (data.groups && Array.isArray(data.groups)) {
                    fetchedItems = data.groups.flatMap((g: any) => g.items || []);
                } else {
                    fetchedItems = Array.isArray(data) ? data : (data.data || data.items || []);
                }

                setItems(fetchedItems);

                const newCache = { ...allLoadedItems };
                fetchedItems.forEach((it: any) => {
                    it.price = parseFloat(it.price || it.base_price || 0);
                    newCache[it.id] = it;
                });
                setAllLoadedItems(newCache);
            } catch (error) {
                console.error('Fetch dry items error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDryItems();
    }, [selectedGender]);

    const filteredItems = items.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        // Since we fetch by gender, the local matchesGender is a secondary safety check
        const matchesGender = !item.category || item.category === "" || (item.category || '').toLowerCase() === selectedGender.toLowerCase();
        return matchesSearch && matchesGender;
    });

    const handleInc = (itemId: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setQuantities(prev => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
    };

    const handleDec = (itemId: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setQuantities(prev => {
            const current = prev[itemId] || 0;
            if (current <= 0) return prev;
            return { ...prev, [itemId]: current - 1 };
        });
    };

    const getQty = (itemId: string) => quantities[itemId] || 0;

    const clearItems = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setQuantities({});
    };

    let totalItems = 0;
    let totalPrice = 0;

    Object.keys(quantities).forEach(itemId => {
        const qty = quantities[itemId];
        if (qty > 0) {
            const item = allLoadedItems[itemId];
            if (item) {
                totalItems += qty;
                totalPrice += item.price * qty;
            }
        }
    });

    const handleContinue = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        const selectedItems: any[] = [];
        Object.keys(quantities).forEach(itemId => {
            const qty = quantities[itemId];
            if (qty > 0) {
                const item = allLoadedItems[itemId];
                if (item) {
                    selectedItems.push({
                        id: item.id,
                        label: item.name,
                        price: item.price,
                        qty: qty,
                        service_id: 1
                    });
                }
            }
        });
        cartStore.setCart(selectedItems, totalPrice, totalItems);
        router.push('/special-instructions-dry');
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Dry Cleaning</Text>
                    <Text style={styles.headerSubtitle}>Premium Care</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.filterSection}>
                {/* Search Bar */}
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={18} color="#ADB5BD" style={{ marginRight: 8 }} />
                    <TextInput
                        placeholder="Search items to dry clean..."
                        placeholderTextColor="#ADB5BD"
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                {/* Gender Tabs */}
                <View style={styles.genderContainer}>
                    {GENDER_CATEGORIES.map(gender => {
                        const isActive = selectedGender === gender.id;
                        return (
                            <TouchableOpacity
                                key={gender.id}
                                style={[styles.genderTab, isActive && styles.genderTabActive]}
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    setSelectedGender(gender.id);
                                }}
                            >
                                <Text style={[styles.genderText, isActive && styles.genderTextActive]}>
                                    {gender.title}
                                </Text>
                                {isActive && <Animated.View entering={FadeInDown} style={styles.genderIndicator} />}
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.itemsList}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#29b2fe" />
                        <Text style={styles.loadingText}>Loading curated items...</Text>
                    </View>
                ) : filteredItems.length > 0 ? (
                    filteredItems.map((item, index) => {
                        const qty = getQty(item.id);
                        return (
                            <Animated.View key={item.id} entering={FadeInDown.delay(index * 30).duration(400)} style={styles.itemCardEnhanced}>
                                <View style={styles.itemIconBox}>
                                    <MaterialCommunityIcons name="coat-rack" size={24} color="#ADB5BD" />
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
                        <Text style={styles.emptyText}>No items found</Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles.bottomBarEnhanced}>
                <View style={styles.totalsContainer}>
                    <Text style={styles.totalLabel}>Total Price</Text>
                    <View style={styles.priceRow}>
                        <Text style={styles.totalPrice}>₹{totalPrice}</Text>
                        <View style={styles.dot} />
                        <Text style={styles.totalItemsCount}>{totalItems} Items</Text>
                    </View>
                </View>
                <TouchableOpacity
                    style={[styles.continueBtnEnhanced, totalItems === 0 && styles.btnDisabled]}
                    disabled={totalItems === 0}
                    onPress={handleContinue}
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
    searchInput: { flex: 1, fontSize: 14, color: '#1a1a1a', fontWeight: '500' },
    genderContainer: { flexDirection: 'row', gap: 24, paddingLeft: 4 },
    genderTab: { alignItems: 'center', paddingVertical: 12, position: 'relative' },
    genderTabActive: {},
    genderText: { fontSize: 14, color: '#ADB5BD', fontWeight: '700' },
    genderTextActive: { color: '#1e88e5' },
    genderIndicator: {
        position: 'absolute',
        bottom: 0,
        width: 20,
        height: 3,
        borderRadius: 2,
        backgroundColor: '#29b2fe',
    },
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
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 5,
        elevation: 1,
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
    itemPrice: { fontSize: 14, color: '#29b2fe', fontWeight: '800' },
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
