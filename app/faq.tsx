import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchApi } from '../api/base';

// Fallback FAQ data if API fails
const STATIC_FAQS = [
    {
        id: 1,
        question: 'How Much Will It Cost?',
        answer: 'Our pricing depends on the type and quantity of items. Visit the Price List for a full breakdown of our charges.',
    },
    {
        id: 2,
        question: 'How Do I Get The Laundry Bag?',
        answer: 'When you place your first order, our delivery partner will bring a laundry bag to your doorstep. You can reuse it for all future orders.',
    },
    {
        id: 3,
        question: 'Do I Need To Wait For The Driver?',
        answer: 'No, you don\'t need to wait. You can leave the laundry bag at your door. Our driver will pick it up and update the status in the app.',
    },
    {
        id: 4,
        question: 'How Long Does It Take?',
        answer: 'Standard delivery takes 2–3 business days. We also offer express delivery (24 hours) for an additional charge.',
    },
    {
        id: 5,
        question: 'Is My Laundry Safe?',
        answer: 'Absolutely! We handle every item with care. Each order is tagged and tracked individually to ensure nothing gets mixed up.',
    },
];

export default function FAQScreen() {
    const router = useRouter();
    const [faqs, setFaqs] = useState(STATIC_FAQS);
    const [loading, setLoading] = useState(true);
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    useEffect(() => {
        loadFaqs();
    }, []);

    const loadFaqs = async () => {
        try {
            const data = await fetchApi('/faq');
            if (Array.isArray(data) && data.length > 0) {
                setFaqs(data);
            }
        } catch {
            // Use static fallback silently
        } finally {
            setLoading(false);
        }
    };

    const toggleFaq = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    const openWhatsApp = async () => {
        const whatsappUrl = 'whatsapp://send?phone=919778309903';
        const fallbackUrl = 'https://wa.me/919778309903';
        const canOpen = await Linking.canOpenURL(whatsappUrl);
        Linking.openURL(canOpen ? whatsappUrl : fallbackUrl);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Help & FAQ</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>

                {/* How It Works Banner */}
                <TouchableOpacity style={styles.videoBanner} activeOpacity={0.9}>
                    <View style={styles.videoBannerOverlay}>
                        <View style={styles.playButton}>
                            <Ionicons name="play" size={22} color="#fff" />
                        </View>
                        <View>
                            <Text style={styles.bannerTitle}>How It Works</Text>
                            <Text style={styles.bannerSubtitle}>Discover How Easy It Is To Do Your Laundry</Text>
                        </View>
                    </View>
                </TouchableOpacity>

                {/* Quick Links */}
                <TouchableOpacity style={styles.linkRow} onPress={() => router.push('/laundry-items' as any)}>
                    <Text style={styles.linkText}>Place Your Order</Text>
                    <Ionicons name="chevron-forward" size={18} color="#999" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.linkRow} onPress={() => router.push('/laundry-items')}>
                    <Text style={styles.linkText}>View Price List</Text>
                    <Ionicons name="chevron-forward" size={18} color="#999" />
                </TouchableOpacity>

                {/* FAQ Section */}
                <Text style={styles.faqLabel}>FAQ</Text>

                {loading ? (
                    <ActivityIndicator color="#29b2fe" style={{ marginTop: 20 }} />
                ) : (
                    faqs.map((faq, index) => {
                        const isOpen = openIndex === index;
                        return (
                            <TouchableOpacity
                                key={faq.id}
                                style={[styles.faqItem, isOpen && styles.faqItemOpen]}
                                onPress={() => toggleFaq(index)}
                                activeOpacity={0.8}
                            >
                                <View style={styles.faqRow}>
                                    <Text style={[styles.faqQuestion, isOpen && styles.faqQuestionOpen]}>
                                        {faq.question}
                                    </Text>
                                    <Ionicons
                                        name={isOpen ? 'chevron-up' : 'chevron-down'}
                                        size={18}
                                        color={isOpen ? '#29b2fe' : '#999'}
                                    />
                                </View>
                                {isOpen && (
                                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                                )}
                            </TouchableOpacity>
                        );
                    })
                )}

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* WhatsApp Floating Button */}
            <TouchableOpacity style={styles.whatsappButton} onPress={openWhatsApp}>
                <MaterialCommunityIcons name="whatsapp" size={28} color="#fff" />
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f5f5f5',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
        color: '#333',
    },
    container: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },

    // Video Banner
    videoBanner: {
        height: 140,
        borderRadius: 16,
        backgroundColor: '#222',
        marginBottom: 20,
        overflow: 'hidden',
        justifyContent: 'flex-end',
    },
    videoBannerOverlay: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: 'rgba(0,0,0,0.55)',
    },
    playButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderWidth: 2,
        borderColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    bannerTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 3,
    },
    bannerSubtitle: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.8)',
    },

    // Quick Links
    linkRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: '#ECECEC',
        borderRadius: 12,
        marginBottom: 10,
        backgroundColor: '#FAFAFA',
    },
    linkText: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },

    // FAQ
    faqLabel: {
        fontSize: 13,
        color: '#999',
        fontWeight: '600',
        letterSpacing: 0.5,
        marginTop: 10,
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    faqItem: {
        borderWidth: 1,
        borderColor: '#ECECEC',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 10,
        backgroundColor: '#FAFAFA',
    },
    faqItemOpen: {
        borderColor: '#29b2fe',
        backgroundColor: '#F0F9FF',
    },
    faqRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    faqQuestion: {
        flex: 1,
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
        paddingRight: 8,
    },
    faqQuestionOpen: {
        color: '#29b2fe',
    },
    faqAnswer: {
        marginTop: 10,
        fontSize: 13,
        color: '#666',
        lineHeight: 20,
    },

    // WhatsApp FAB
    whatsappButton: {
        position: 'absolute',
        bottom: 30,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#25D366',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#25D366',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 8,
    },
});
