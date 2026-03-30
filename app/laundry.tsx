import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ResponsiveButton from '../components/ResponsiveButton';

const FAQs = [
    { id: '1', question: 'How Much Will It Cost ?', answer: 'Prices start from as low as ₹20 per piece. Check out our price list for more details.' },
    { id: '2', question: 'How Do I Get The Laundry Bag ?', answer: 'Our delivery executive will provide a reusable laundry bag during the first pickup.' },
    { id: '3', question: 'Do I Need To Wait For The Driver', answer: 'No, you can simply leave the clothes at your doorstep and our executive will pick them up.' },
];

export default function LaundryScreen() {
    const router = useRouter();
    const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const toggleFaq = (id: string) => {
        setExpandedFaq(expandedFaq === id ? null : id);
    };

    const handlePlaceOrder = async () => {
        // Example of using the new API
        setLoading(true);
        // We just navigate for now but show data fetching potential
        router.push('/laundry-items');
        setLoading(false);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Laundry Services</Text>
                    <Text style={styles.headerSubtitle}>Professional Care</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>

                {/* Video placeholder */}
                <TouchableOpacity
                    style={styles.videoCard}
                    onPress={() => alert("How it works video coming soon!")}
                    activeOpacity={0.9}
                >
                    <View style={styles.overlay} />
                    <View style={styles.playButton}>
                        <Ionicons name="play" size={24} color="#fff" />
                    </View>
                    <View style={styles.videoTextContainer}>
                        <Text style={styles.videoTitle}>How It Works</Text>
                        <Text style={styles.videoSubtitle}>Discover How Easy It Is To Do Your Laundry</Text>
                    </View>
                </TouchableOpacity>

                {/* Action Buttons */}
                <ResponsiveButton
                    style={styles.actionButton}
                    onPress={() => router.push('/laundry-items')}
                >
                    <Text style={styles.actionText}>Place Your Order</Text>
                    <Ionicons name="arrow-forward" size={20} color="#a0a0a0" />
                </ResponsiveButton>

                <ResponsiveButton
                    style={styles.actionButton}
                    onPress={() => router.push('/laundry-items' as any)}
                >
                    <Text style={styles.actionText}>View Price List</Text>
                    <Ionicons name="arrow-forward" size={20} color="#a0a0a0" />
                </ResponsiveButton>

                {/* FAQ Section */}
                <Text style={styles.faqHeader}>FAQ</Text>

                {FAQs.map((faq) => (
                    <View key={faq.id} style={styles.faqContainer}>
                        <ResponsiveButton style={styles.faqHeaderBtn} onPress={() => toggleFaq(faq.id)}>
                            <Text style={styles.faqQuestion}>{faq.question}</Text>
                            <Ionicons
                                name={expandedFaq === faq.id ? 'chevron-up' : 'chevron-down'}
                                size={20}
                                color="#a0a0a0"
                            />
                        </ResponsiveButton>
                        {expandedFaq === faq.id && (
                            <View style={styles.faqAnswerContainer}>
                                <Text style={styles.faqAnswer}>{faq.answer}</Text>
                            </View>
                        )}
                    </View>
                ))}

            </ScrollView>

            {/* Floating WhatsApp Button */}
            <ResponsiveButton style={styles.fab}>
                <MaterialCommunityIcons name="whatsapp" size={32} color="#fff" />
            </ResponsiveButton>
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
    videoCard: {
        width: '100%',
        height: 180,
        backgroundColor: '#1e88e5', // Theme Blue
        borderRadius: 24,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        position: 'relative',
        shadowColor: '#1e88e5',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 15,
        elevation: 8,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    playButton: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
        zIndex: 2,
        marginBottom: 10,
    },
    videoTextContainer: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        zIndex: 2,
    },
    videoTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '900',
    },
    videoSubtitle: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 12,
        fontWeight: '500',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#f5f5f5',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.02,
        shadowRadius: 10,
        elevation: 2,
    },
    actionText: {
        fontSize: 16,
        color: '#1e88e5',
        fontWeight: '700',
    },
    faqHeader: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1e88e5',
        marginTop: 16,
        marginBottom: 16,
    },
    faqContainer: {
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#f5f5f5',
    },
    faqHeaderBtn: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        backgroundColor: 'transparent',
    },
    faqQuestion: {
        fontSize: 14,
        color: '#1e88e5',
        fontWeight: '700',
        flex: 1,
        paddingRight: 10,
    },
    faqAnswerContainer: {
        paddingHorizontal: 18,
        paddingBottom: 18,
        borderTopWidth: 1,
        borderTopColor: '#f8f9fa',
        paddingTop: 12,
    },
    faqAnswer: {
        fontSize: 14,
        color: '#666',
        lineHeight: 22,
        fontWeight: '500',
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#25D366',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#25D366',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 10,
    },
});

