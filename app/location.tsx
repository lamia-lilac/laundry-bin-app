import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { locationStore } from '../services/locationStore';

const { width, height } = Dimensions.get('window');

export default function LocationScreen() {
    const router = useRouter();
    const { from } = useLocalSearchParams();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Always clear stale location when arriving from login to start fresh
        if (from === 'login') {
            locationStore.clear();
        }
    }, [from]);

    const handleNavigation = () => {
        if (from === 'login') {
            router.replace('/(tabs)');
        } else if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(tabs)' as any);
        }
    };

    const handleAllow = async () => {
        setLoading(true);
        try {
            // Check if location services are enabled on the device
            const servicesEnabled = await Location.hasServicesEnabledAsync();
            if (!servicesEnabled) {
                alert('Please turn on Location/GPS in your phone settings, then try again.');
                return;
            }

            // Request permission from the device
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                alert('Location permission denied. You can manually enter your address.');
                handleNavigation();
                return;
            }

            // Always go to map selection after allowing permission to confirm the location
            router.replace(`/select-address?from=${from}` as any);
        } catch (error) {
            console.error('Location error:', error);
            handleNavigation();
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.content}>
                    <Animated.View entering={ZoomIn.duration(800).springify()} style={styles.illustrationWrap}>
                        <Image
                            source={require('../assets/images/Group.png')}
                            style={styles.pinIcon}
                            resizeMode="contain"
                        />
                        <Image
                            source={require('../assets/images/Ellipse 33.png')}
                            style={styles.shadowIcon}
                            resizeMode="contain"
                        />
                    </Animated.View>

                    <Animated.View entering={FadeInDown.delay(300).duration(800).springify()}>
                        <Text style={styles.title}>Enable Location Access</Text>
                        <Text style={styles.subtitle}>
                            To Provide Pickup And Delivery At Your Doorstep, We Need Access To Your Location.
                        </Text>
                    </Animated.View>
                </View>

                <Animated.View entering={FadeInDown.delay(600).duration(800).springify()} style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.button, styles.cancelButton]}
                        onPress={handleNavigation}
                    >
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.button, styles.allowButton]}
                        onPress={handleAllow}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.allowText}>Allow</Text>
                        )}
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 30,
        paddingBottom: 60,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    illustrationWrap: {
        width: width * 0.45,
        height: width * 0.45,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
    },
    pinIcon: {
        width: '100%',
        height: '100%',
        zIndex: 2,
    },
    shadowIcon: {
        width: '60%',
        height: 20,
        position: 'absolute',
        bottom: -15,
        opacity: 0.1,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: '#444',
        textAlign: 'center',
        marginBottom: 16,
    },
    subtitle: {
        fontSize: 15,
        color: '#888',
        textAlign: 'center',
        lineHeight: 22,
        fontWeight: '500',
        paddingHorizontal: 10,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 16,
    },
    button: {
        flex: 1,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButton: {
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#f0f0f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    allowButton: {
        backgroundColor: '#29b2fe',
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 5,
    },
    cancelText: {
        fontSize: 16,
        color: '#29b2fe',
        fontWeight: '700',
    },
    allowText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: '700',
    },
});
