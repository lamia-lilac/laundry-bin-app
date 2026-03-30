import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cartStore } from '../services/cartStore';

const PACK_ITEMS = [
    { title: 'Pillows', icon: 'pillow' },
    { title: 'Bed Covers', icon: 'bed-outline' },
    { title: 'Duvet Covers', icon: 'bed-double-outline' },
    { title: 'Table Mats', icon: 'table-furniture' },
    { title: 'Blanket', icon: 'layers-triple-outline' },
    { title: 'Pillow Cases', icon: 'pillow' },
    { title: 'Bedsheets', icon: 'layers-outline' },
    { title: 'Towel', icon: 'shower-head' },
    { title: 'Bathrobe', icon: 'hanger' },
];

export default function PackDetailsScreen() {
    const router = useRouter();
    const [packCount, setPackCount] = useState(1);

    const handleContinue = () => {
        const { items, total, count } = cartStore.getCart();
        const updatedItems = [...items];

        if (packCount > 0) {
            updatedItems.push({
                id: '999', // Numeric ID string for Pack Service
                label: `Pack (max 10 items) x ${packCount}`,
                price: 120,
                qty: packCount,
                service_id: 14
            });
        }

        const updatedTotal = total + (120 * packCount);
        const updatedCount = count + packCount;

        cartStore.setCart(updatedItems, updatedTotal, updatedCount);
        router.push({
            pathname: '/place-order',
            params: { source: 'household' }
        } as any);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Pack Details</Text>
                    <Text style={styles.headerSubtitle}>Household Cleaning</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                <Text style={styles.sectionTitle}>Items Suitable For Pack</Text>

                <View style={styles.grid}>
                    {PACK_ITEMS.map((item, index) => (
                        <View key={index} style={styles.gridItem}>
                            <View style={styles.iconWrapper}>
                                <MaterialCommunityIcons name={item.icon as any} size={28} color="#666" />
                            </View>
                            <Text style={styles.itemTitle}>{item.title}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.noticeContainer}>
                    <Text style={styles.noticeText}>
                        Maximum 10 Items Per Pack, If You Managed To Fit More Items In The Pack, Extra Items Will Be Charged ₹30
                    </Text>
                </View>

                {/* Pack Card with counter */}
                <View style={styles.packCard}>
                    <View style={styles.packIconWrapper}>
                        <MaterialCommunityIcons name="shopping-outline" size={24} color="#666" />
                    </View>
                    <View style={styles.packInfo}>
                        <Text style={styles.packTitle}>₹120 Per Pack</Text>
                        <Text style={styles.packSubtitle}>Max. 10 Items Per Pack</Text>
                    </View>
                    <View style={styles.counterBox}>
                        <TouchableOpacity
                            style={styles.counterBtn}
                            onPress={() => packCount > 1 && setPackCount(packCount - 1)}
                        >
                            <Ionicons name="remove" size={16} color="#29b2fe" />
                        </TouchableOpacity>
                        <Text style={styles.counterValue}>{packCount}</Text>
                        <TouchableOpacity
                            style={styles.counterBtn}
                            onPress={() => setPackCount(packCount + 1)}
                        >
                            <Ionicons name="add" size={16} color="#29b2fe" />
                        </TouchableOpacity>
                    </View>
                </View>

            </ScrollView>

            <View style={styles.bottomBar}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.continueButton}
                    onPress={handleContinue}
                >
                    <Text style={styles.continueText}>Continue</Text>
                </TouchableOpacity>
            </View>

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
        paddingBottom: 120,
    },
    sectionTitle: {
        fontSize: 16,
        color: '#1e88e5',
        fontWeight: '800',
        marginBottom: 20,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    gridItem: {
        width: '31%',
        aspectRatio: 1,
        backgroundColor: '#fff',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#f5f5f5',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        padding: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 5,
        elevation: 1,
    },
    iconWrapper: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#fcfdfe',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    itemTitle: {
        fontSize: 11,
        color: '#444',
        fontWeight: '700',
        textAlign: 'center',
    },
    noticeContainer: {
        marginBottom: 24,
        backgroundColor: '#f0f9ff',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e0f2fe',
    },
    noticeText: {
        fontSize: 12,
        color: '#29b2fe',
        lineHeight: 18,
        textAlign: 'center',
        fontWeight: '600',
    },
    packCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: '#29b2fe',
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    packIconWrapper: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#fcfdfe',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    packInfo: {
        flex: 1,
    },
    packTitle: {
        fontSize: 16,
        fontWeight: '900',
        color: '#1e88e5',
        marginBottom: 2,
    },
    packSubtitle: {
        fontSize: 12,
        color: '#ADB5BD',
        fontWeight: '600',
    },
    counterBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 14,
        padding: 4,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    counterBtn: {
        width: 34,
        height: 34,
        justifyContent: 'center',
        alignItems: 'center'
    },
    counterValue: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1e88e5',
        paddingHorizontal: 8,
    },
    bottomBar: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingBottom: 34,
        paddingTop: 16,
        gap: 12,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f5f5f5',
    },
    cancelButton: {
        flex: 1,
        height: 56,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
    cancelText: {
        fontSize: 15,
        color: '#666',
        fontWeight: '700',
    },
    continueButton: {
        flex: 2,
        height: 56,
        backgroundColor: '#29b2fe',
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    continueText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '800',
    },
});
