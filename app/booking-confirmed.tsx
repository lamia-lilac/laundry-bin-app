import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Dimensions, Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

export default function BookingConfirmedScreen() {
    const router = useRouter();

    useEffect(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, []);

    const handleBackHome = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.replace('/(tabs)');
    };

    return (
        <View style={styles.container}>
            {/* Top Curved Section */}
            <View style={styles.topSection}>
                <ImageBackground
                    source={require('../assets/images/onboarding-bg.png')}
                    style={styles.bgImage}
                    imageStyle={{ opacity: 0.9 }}
                >
                    <Image
                        source={require('../assets/images/onboarding-shape.png')}
                        style={styles.patternOverlay}
                    />

                    <Animated.View entering={ZoomIn.duration(800).springify()} style={styles.illustrationContainer}>
                        <Image
                            source={require('../assets/images/get-started.png')}
                            style={styles.machineImage}
                            resizeMode="contain"
                        />
                    </Animated.View>
                </ImageBackground>
                {/* Curved Bottom Mask */}
                <View style={styles.curveMask} />
            </View>

            {/* Bottom Content Section */}
            <View style={styles.bottomSection}>
                <Animated.View entering={FadeInDown.delay(300).duration(800).springify()} style={styles.textContent}>
                    <Text style={styles.title}>Booking Confirmed!</Text>
                    <Text style={styles.subtitle}>
                        Your Laundry Pickup Is Scheduled.{"\n"}Sit Back And Relax!
                    </Text>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(600).duration(800).springify()} style={styles.buttonWrapper}>
                    <TouchableOpacity style={styles.homeButton} onPress={handleBackHome} activeOpacity={0.8}>
                        <Text style={styles.homeButtonText}>Back To Home</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    topSection: {
        height: height * 0.55,
        backgroundColor: '#29b2fe',
        position: 'relative',
        overflow: 'hidden',
    },
    bgImage: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    patternOverlay: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        opacity: 0.3,
    },
    curveMask: {
        position: 'absolute',
        bottom: -width * 0.4,
        left: -width * 0.2,
        width: width * 1.4,
        height: width * 0.8,
        backgroundColor: '#fff',
        borderRadius: width * 0.7,
        transform: [{ scaleX: 1.2 }],
    },
    illustrationContainer: {
        zIndex: 10,
        width: width * 0.7,
        height: width * 0.7,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    machineImage: {
        width: '100%',
        height: '100%',
    },
    bottomSection: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 40,
        paddingTop: 40,
        paddingBottom: 60,
    },
    textContent: {
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#444',
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 15,
        color: '#888',
        textAlign: 'center',
        lineHeight: 22,
        fontWeight: '500',
    },
    buttonWrapper: {
        width: '100%',
    },
    homeButton: {
        backgroundColor: '#29b2fe',
        height: 56,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    homeButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});
// End of Styles
