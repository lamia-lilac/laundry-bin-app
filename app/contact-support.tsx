import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ContactSupportScreen() {
    const router = useRouter();
    const supportPhone = '+919778309903';

    const handleCall = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Linking.openURL(`tel:${supportPhone}`);
    };

    const handleWhatsApp = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const whatsappUrl = `whatsapp://send?phone=${supportPhone.replace('+', '')}`;
        const fallbackUrl = `https://wa.me/${supportPhone.replace('+', '')}`;

        try {
            const canOpen = await Linking.canOpenURL(whatsappUrl);
            Linking.openURL(canOpen ? whatsappUrl : fallbackUrl);
        } catch (err) {
            Linking.openURL(fallbackUrl);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#1a1a1a" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Contact & Support</Text>
                <View style={{ width: 44 }} />
            </View>

            <View style={styles.container}>
                <Animated.View entering={FadeInUp.delay(100)} style={styles.heroSection}>
                    <View style={styles.iconCircle}>
                        <Ionicons name="headset-outline" size={40} color="#29b2fe" />
                    </View>
                    <Text style={styles.heroTitle}>How can we help you?</Text>
                    <Text style={styles.heroSubtitle}>Our team is available to assist you with any questions or concerns.</Text>
                </Animated.View>

                <View style={styles.actionGrid}>
                    <Animated.View entering={FadeInDown.delay(300)}>
                        <TouchableOpacity style={styles.actionCard} onPress={handleWhatsApp}>
                            <View style={[styles.cardIconBox, { backgroundColor: '#e8f5e9' }]}>
                                <MaterialCommunityIcons name="whatsapp" size={32} color="#4caf50" />
                            </View>
                            <View style={styles.cardContent}>
                                <Text style={styles.cardTitle}>Chat on WhatsApp</Text>
                                <Text style={styles.cardSubtitle}>Get instant support via chat</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#ADB5BD" />
                        </TouchableOpacity>
                    </Animated.View>

                    <Animated.View entering={FadeInDown.delay(400)}>
                        <TouchableOpacity style={styles.actionCard} onPress={handleCall}>
                            <View style={[styles.cardIconBox, { backgroundColor: '#e3f2fd' }]}>
                                <Ionicons name="call" size={30} color="#2196f3" />
                            </View>
                            <View style={styles.cardContent}>
                                <Text style={styles.cardTitle}>Give us a Call</Text>
                                <Text style={styles.cardSubtitle}>Talk to our support executive</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#ADB5BD" />
                        </TouchableOpacity>
                    </Animated.View>

                    <Animated.View entering={FadeInDown.delay(500)}>
                        <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/report-issue' as any)}>
                            <View style={[styles.cardIconBox, { backgroundColor: '#fff3e0' }]}>
                                <Ionicons name="alert-circle" size={32} color="#ff9800" />
                            </View>
                            <View style={styles.cardContent}>
                                <Text style={styles.cardTitle}>Report an Issue</Text>
                                <Text style={styles.cardSubtitle}>Submit a ticket with order details</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#ADB5BD" />
                        </TouchableOpacity>
                    </Animated.View>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}></Text>
                    <Text style={styles.workingHours}>Working Hours: 8:00 AM - 10:00 PM</Text>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FAFCFF' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#fff' },
    backButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
    container: { flex: 1, padding: 24 },
    heroSection: { alignItems: 'center', marginBottom: 40, marginTop: 10 },
    iconCircle: { width: 80, height: 80, borderRadius: 30, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
    heroTitle: { fontSize: 22, fontWeight: '800', color: '#1a1a1a', marginBottom: 12 },
    heroSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 22, paddingHorizontal: 20 },
    actionGrid: { gap: 16 },
    actionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 24, padding: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
    cardIconBox: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
    cardContent: { flex: 1 },
    cardTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginBottom: 4 },
    cardSubtitle: { fontSize: 12, color: '#ADB5BD', fontWeight: '500' },
    footer: { marginTop: 'auto', alignItems: 'center', paddingBottom: 20 },
    footerText: { fontSize: 13, color: '#4caf50', fontWeight: '700', marginBottom: 4 },
    workingHours: { fontSize: 12, color: '#ADB5BD', fontWeight: '500' },
});
