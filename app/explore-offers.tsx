import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { OffersService } from '../api';


export default function ExploreOffersScreen() {
    const router = useRouter();
    const [offers, setOffers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMemberships = async () => {
            try {
                const data = await OffersService.getMemberships();
                setOffers(data);
            } catch (error) {
                console.error('Fetch offers error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchMemberships();
    }, []);

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Membership Plans</Text>
                    <Text style={styles.headerSubtitle}>Elite benefits for you</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
                {loading ? (
                    <View style={styles.loaderArea}>
                        <ActivityIndicator size="large" color="#29b2fe" />
                        <Text style={styles.loaderTxt}>Loading elite plans...</Text>
                    </View>
                ) : (
                    offers.map((offer, index) => (
                        <Animated.View key={offer.id} entering={FadeInDown.delay(index * 100)}>
                            <View style={styles.planCard}>
                                <View style={styles.planHeader}>
                                    <View style={styles.planIconBox}>
                                        <Ionicons name="diamond" size={24} color="#FFD700" />
                                    </View>
                                    <View style={styles.planInfo}>
                                        <Text style={styles.planName}>{offer.duration_months} Months Elite</Text>
                                        <Text style={styles.planPrice}>₹{parseInt(offer.value)}</Text>
                                    </View>
                                </View>

                                <View style={styles.planDivider} />

                                <View style={styles.benefitsRow}>
                                    <Ionicons name="checkmark-circle" size={18} color="#48bb78" />
                                    <Text style={styles.benefitTxt}>{offer.description}</Text>
                                </View>
                                <View style={styles.benefitsRow}>
                                    <Ionicons name="checkmark-circle" size={18} color="#48bb78" />
                                    <Text style={styles.benefitTxt}>Priority scheduling & support</Text>
                                </View>
                            </View>
                        </Animated.View>
                    ))
                )}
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
    scrollBody: { padding: 24, paddingBottom: 120 },
    loaderArea: { marginTop: 100, alignItems: 'center', gap: 12 },
    loaderTxt: { color: '#ADB5BD', fontSize: 14, fontWeight: '500' },
    planCard: { backgroundColor: '#fff', borderRadius: 28, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: '#f5f5f5', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.02, shadowRadius: 10, elevation: 1 },
    planCardActive: { borderColor: '#29b2fe', backgroundColor: '#fcfdfe', shadowOpacity: 0.05 },
    planHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    planIconBox: { width: 52, height: 52, borderRadius: 18, backgroundColor: '#fffcf0', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#fff8e1' },
    planInfo: { flex: 1, marginLeft: 16 },
    planName: { fontSize: 14, fontWeight: '700', color: '#ADB5BD', textTransform: 'uppercase', marginBottom: 2 },
    planPrice: { fontSize: 26, fontWeight: '900', color: '#1e88e5' },
    customRadio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#eee', justifyContent: 'center', alignItems: 'center' },
    radioActive: { borderColor: '#29b2fe' },
    radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#29b2fe' },
    planDivider: { height: 1.5, backgroundColor: '#f8f9fa', marginBottom: 20 },
    benefitsRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
    benefitTxt: { fontSize: 14, color: '#666', fontWeight: '500' },
    footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 24, paddingBottom: 34, borderTopWidth: 1, borderTopColor: '#f5f5f5' },
    payBtn: { backgroundColor: '#29b2fe', height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, shadowColor: '#29b2fe', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
    disabledBtn: { opacity: 0.3 },
    payBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
