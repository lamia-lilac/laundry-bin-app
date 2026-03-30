import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LaundryService } from '../api';
import { cartStore } from '../services/cartStore';

const { width } = Dimensions.get('window');

const MAIN_CATEGORIES = [
    { id: 'wash', title: 'Washing', icon: require('../assets/images/_x30_7_Washing.png') },
    { id: 'iron', title: 'Ironing', icon: require('../assets/images/fi_1857963.png') },
    { id: 'wash_iron', title: 'Wash & Iron', icon: require('../assets/images/fi_11078118.png') },
];

const GENDER_CATEGORIES = [
    { id: 'men', title: "Men's" },
    { id: 'women', title: "Women's" },
    { id: 'kids', title: 'Kids' },
];

export default function LaundryItemsScreen() {
    const router = useRouter();
    const [selectedMainCat, setSelectedMainCat] = useState('wash');
    const [selectedGender, setSelectedGender] = useState('men');
    const [searchQuery, setSearchQuery] = useState('');
    const [allLoadedItems, setAllLoadedItems] = useState<Record<string, any>>({});
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [quantities, setQuantities] = useState<Record<string, number>>({});

    useEffect(() => {
        fetchItems();
    }, [selectedMainCat, selectedGender]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const serviceIdMap: any = { 'wash': 2, 'iron': 3, 'wash_iron': 4 };
            const data = await LaundryService.getItems({
                service_id: serviceIdMap[selectedMainCat],
                gender: selectedGender
            });

            let fetchedItems: any[] = [];
            if (data.groups && Array.isArray(data.groups)) {
                fetchedItems = data.groups.flatMap((g: any) => g.items || []);
            } else {
                fetchedItems = Array.isArray(data) ? data : (data.data || data.items || []);
            }

            setItems(fetchedItems);

            const newCache = { ...allLoadedItems };
            fetchedItems.forEach((item: any) => {
                newCache[item.id] = { ...item, service_id: serviceIdMap[selectedMainCat] };
            });
            setAllLoadedItems(newCache);
        } catch (error) {
            console.error('Fetch items error:', error);
        } finally {
            setLoading(false);
        }
    };

    const clearItems = () => {
        setQuantities({});
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    };

    const filteredItems = items.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        const genderMatch = (item.category || '').toLowerCase() === selectedGender.toLowerCase();
        return matchesSearch && genderMatch;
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

    const calculateTotals = () => {
        let itemsCount = 0;
        let priceCount = 0;

        Object.entries(quantities).forEach(([id, qty]) => {
            const item = allLoadedItems[id];
            if (item && qty > 0) {
                itemsCount += qty;
                priceCount += (item.price || item.base_price || 0) * qty;
            }
        });
        return { itemsCount, priceCount };
    };

    const { itemsCount, priceCount } = calculateTotals();

    const handleContinue = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        const selectedItems: any[] = [];
        Object.entries(quantities).forEach(([id, qty]) => {
            const item = allLoadedItems[id];
            if (item && qty > 0) {
                selectedItems.push({
                    id: item.id,
                    label: item.name,
                    price: item.price || item.base_price || 0,
                    qty: qty,
                    service_id: item.service_id
                });
            }
        });

        cartStore.setCart(selectedItems, priceCount, itemsCount);
        router.push({
            pathname: '/special-instructions',
            params: { source: selectedMainCat }
        });
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <Image
                source={require('../assets/images/onboarding-bg.png')}
                style={styles.headerBackgroundIllustration}
                resizeMode="contain"
            />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={20} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Laundry Service</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.mainCatsContainer}>
                    {MAIN_CATEGORIES.map(cat => {
                        const isActive = selectedMainCat === cat.id;
                        return (
                            <TouchableOpacity
                                key={cat.id}
                                style={[styles.mainCatCard, isActive && styles.mainCatCardActive]}
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                    setSelectedMainCat(cat.id);
                                }}
                            >
                                <View style={[styles.iconContainer, isActive && styles.iconContainerActive]}>
                                    <Image
                                        source={cat.icon}
                                        style={[styles.catIcon, isActive && { tintColor: '#fff' }]}
                                    />
                                </View>
                                <Text style={[styles.mainCatTitle, isActive && styles.mainCatTitleActive]}>{cat.title}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <View style={styles.contentSheet}>
                    <View style={styles.genderPillsContainer}>
                        {GENDER_CATEGORIES.map(gen => {
                            const isActive = selectedGender === gen.id;
                            return (
                                <TouchableOpacity
                                    key={gen.id}
                                    style={[styles.genderPill, isActive && styles.genderPillActive]}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setSelectedGender(gen.id);
                                    }}
                                >
                                    <Text style={[styles.genderPillText, isActive && styles.genderPillTextActive]}>{gen.title}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <View style={styles.searchContainer}>
                        <Ionicons name="search-outline" size={20} color="#ADB5BD" style={styles.searchIcon} />
                        <TextInput
                            placeholder="Search Your Items"
                            placeholderTextColor="#ADB5BD"
                            style={styles.searchInput}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>

                    <View style={styles.itemsList}>
                        {loading ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="small" color="#29b2fe" />
                            </View>
                        ) : filteredItems.length > 0 ? (
                            filteredItems.map((item, index) => {
                                const qty = quantities[item.id] || 0;
                                return (
                                    <View key={item.id} style={styles.itemRow}>
                                        <View style={styles.itemInfo}>
                                            <Text style={styles.itemName}>{item.name}</Text>
                                            <Text style={styles.itemPrice}>₹{item.price || item.base_price}</Text>
                                        </View>

                                        <View style={styles.quantityControls}>
                                            {qty > 0 ? (
                                                <View style={styles.qtyActiveContainer}>
                                                    <TouchableOpacity style={styles.qtyBtnMinus} onPress={() => handleDec(item.id)}>
                                                        <Ionicons name="remove" size={18} color="#29b2fe" />
                                                    </TouchableOpacity>
                                                    <Text style={styles.qtyText}>{qty}</Text>
                                                    <TouchableOpacity style={styles.qtyBtnPlus} onPress={() => handleInc(item.id)}>
                                                        <Ionicons name="add" size={18} color="#fff" />
                                                    </TouchableOpacity>
                                                </View>
                                            ) : (
                                                <TouchableOpacity style={styles.qtyBtnPlus} onPress={() => handleInc(item.id)}>
                                                    <Ionicons name="add" size={18} color="#fff" />
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </View>
                                );
                            })
                        ) : (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No items found</Text>
                            </View>
                        )}
                    </View>

                    {Object.keys(quantities).length > 0 && (
                        <TouchableOpacity style={styles.clearItemsBtn} onPress={clearItems}>
                            <Text style={styles.clearItemsText}>Clear Items</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>

            {itemsCount > 0 && (
                <Animated.View entering={FadeInUp} style={styles.bottomBar}>
                    <TouchableOpacity style={styles.continueBtn} onPress={handleContinue}>
                        <View style={styles.continueBtnContent}>
                            <View>
                                <Text style={styles.continueLabel}>{itemsCount} Items Added</Text>
                                <Text style={styles.continuePrice}>₹{priceCount}</Text>
                            </View>
                            <View style={styles.continueAction}>
                                <Text style={styles.continueActionText}>View Cart</Text>
                                <Ionicons name="chevron-forward" size={18} color="#fff" />
                            </View>
                        </View>
                    </TouchableOpacity>
                </Animated.View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#f5f9ff' },
    headerBackgroundIllustration: {
        position: 'absolute',
        top: -50,
        right: -50,
        width: 250,
        height: 250,
        opacity: 0.05,
        tintColor: '#29b2fe',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
    scrollContent: { paddingBottom: 100 },
    mainCatsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 20,
        gap: 12,
    },
    mainCatCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    mainCatCardActive: {
        backgroundColor: '#29b2fe',
    },
    iconContainer: {
        width: 54,
        height: 54,
        borderRadius: 12,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    iconContainerActive: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderColor: 'transparent',
    },
    catIcon: {
        width: 28,
        height: 28,
        resizeMode: 'contain',
        tintColor: '#333',
    },
    mainCatTitle: { fontSize: 13, fontWeight: '600', color: '#666' },
    mainCatTitleActive: { color: '#fff' },
    contentSheet: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 35,
        borderTopRightRadius: 35,
        paddingTop: 30,
        paddingHorizontal: 20,
        flex: 1,
        minHeight: 500,
    },
    genderPillsContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    genderPill: {
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: '#eee',
    },
    genderPillActive: {
        backgroundColor: '#29b2fe',
        borderColor: '#29b2fe',
    },
    genderPillText: { fontSize: 14, fontWeight: '600', color: '#888' },
    genderPillTextActive: { color: '#fff' },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f6f7',
        borderRadius: 20,
        paddingHorizontal: 16,
        height: 54,
        marginBottom: 24,
    },
    searchIcon: { marginRight: 12 },
    searchInput: { flex: 1, fontSize: 15, color: '#333', fontWeight: '500' },
    itemsList: { marginBottom: 20 },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f8f9fa',
    },
    itemInfo: { flex: 1 },
    itemName: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 4 },
    itemPrice: { fontSize: 14, color: '#ADB5BD', fontWeight: '600' },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    qtyActiveContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    qtyBtnMinus: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#eff8ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyBtnPlus: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#29b2fe',
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyText: { fontSize: 16, fontWeight: '800', color: '#333', minWidth: 10, textAlign: 'center' },
    clearItemsBtn: {
        alignSelf: 'center',
        paddingVertical: 10,
        marginBottom: 40,
    },
    clearItemsText: { color: '#29b2fe', fontWeight: '700', fontSize: 14 },
    loadingContainer: { padding: 40, alignItems: 'center' },
    emptyState: { padding: 40, alignItems: 'center' },
    emptyText: { color: '#ADB5BD', fontSize: 14 },
    bottomBar: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
    },
    continueBtn: {
        backgroundColor: '#29b2fe',
        borderRadius: 24,
        padding: 16,
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    continueBtnContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    continueLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '600' },
    continuePrice: { color: '#fff', fontSize: 20, fontWeight: '800' },
    continueAction: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 14,
        gap: 4,
    },
    continueActionText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
