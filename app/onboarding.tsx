import { useRouter } from 'expo-router';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            {/* Curved Blue Background Shape */}
            <View style={styles.topSection}>
                <Image
                    source={require('../assets/images/onboarding-shape.png')}
                    style={styles.ellipseShape}
                    resizeMode="stretch"
                />
                <Image
                    source={require('../assets/images/onboarding-bg.png')}
                    style={styles.bgDesign}
                    resizeMode="cover"
                />
            </View>

            {/* Central Illustration */}
            <View style={styles.imageWrapper}>
                <Image
                    source={require('../assets/images/get-started.png')}
                    style={styles.mainImage}
                    resizeMode="contain"
                />
            </View>

            {/* Content Area */}
            <View style={styles.contentContainer}>
                <Text style={styles.title}>We Clean. You Relax.</Text>
                <Text style={styles.subtitle}>
                    From doorstep pickup to doorstep delivery.{"\n"}Your trusted laundry partner for a hassle-free clean.
                </Text>

                <View style={styles.pagination}>
                    <View style={styles.activeDot} />
                    <View style={styles.dot} />
                    <View style={styles.dot} />
                </View>

                <TouchableOpacity style={styles.button} onPress={() => router.push('/registration')}>
                    <Text style={styles.buttonText}>Get Started</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    topSection: {
        height: height * 0.45,
        position: 'relative',
        alignItems: 'center',
    },
    ellipseShape: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        width: width,
        height: height * 0.45,
    },
    bgDesign: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.45,
        opacity: 0.4,
    },
    imageWrapper: {
        position: 'absolute',
        top: height * 0.15,
        alignSelf: 'center',
        zIndex: 10,
    },
    mainImage: {
        width: width * 0.8,
        height: height * 0.35,
    },
    contentContainer: {
        flex: 1,
        paddingTop: height * 0.08,
        paddingHorizontal: 40,
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: '900',
        color: '#1a1a1a',
        marginBottom: 16,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 15,
        color: '#888',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 40,
        fontWeight: '500',
    },
    pagination: {
        flexDirection: 'row',
        marginBottom: 50,
        gap: 8,
        alignItems: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#e7f6ff',
    },
    activeDot: {
        width: 24,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#29b2fe',
    },
    button: {
        backgroundColor: '#29b2fe',
        width: '100%',
        paddingVertical: 18,
        borderRadius: 18,
        alignItems: 'center',
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 6,
    },
    buttonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '800',
    },
});
