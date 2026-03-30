import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LocationService } from '../api';
import { locationStore } from '../services/locationStore';

const { width, height } = Dimensions.get('window');

export default function SelectAddressScreen() {
    const router = useRouter();
    const { from } = useLocalSearchParams();
    const mapRef = useRef<MapView>(null);
    const [region, setRegion] = useState({
        latitude: 11.2588, // Kozhikode default
        longitude: 75.7804,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
    });
    const [address, setAddress] = useState('Fetching address...');
    const [loading, setLoading] = useState(true);
    const [isServiceable, setIsServiceable] = useState<boolean | null>(null);
    const [serviceMessage, setServiceMessage] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setLoading(false);
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            const newRegion = {
                ...region,
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
            };
            setRegion(newRegion);
            reverseGeocode(location.coords.latitude, location.coords.longitude);
            checkServiceability(location.coords.latitude, location.coords.longitude);
            setLoading(false);
        })();
    }, []);

    const reverseGeocode = async (lat: number, lon: number) => {
        try {
            const result = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
            if (result.length > 0) {
                const item = result[0];
                const addr = `${item.name || ''}, ${item.street || ''}, ${item.district || ''}, ${item.city || ''}`.replace(/^, /, '');
                setAddress(addr || 'Unknown Location');
            }
        } catch (error) {
            setAddress('Location found, address unknown');
        }
    };

    const checkServiceability = async (lat: number, lon: number) => {
        setIsVerifying(true);
        try {
            const result = await LocationService.checkGeofencing(lat, lon);
            const isTrue = result.success === true || result.status === 'success' || result.status === 'supported' || result.status === 200 || (result.data && result.data.success === true);
            if (isTrue) {
                setIsServiceable(true);
                setServiceMessage('');
            } else {
                setIsServiceable(false);
                setServiceMessage(result.message || 'Service is not available in this area');
            }
        } catch (error: any) {
            console.log('📍 Geofencing Error:', error.message);
            setIsServiceable(false);
            setServiceMessage(error.message || 'Sorry, we do not serve this area yet.');
        } finally {
            setIsVerifying(false);
        }
    };

    const handleRegionChangeComplete = (newRegion: any) => {
        setRegion(newRegion);
        reverseGeocode(newRegion.latitude, newRegion.longitude);
        checkServiceability(newRegion.latitude, newRegion.longitude);
    };

    const handleConfirm = async () => {
        if (isServiceable === false) {
            alert(serviceMessage || "This location is not serviceable yet.");
            return;
        }

        // We never auto-save here anymore, as the user wants to name 
        // the location in the LocationsScreen modal before saving.

        await locationStore.setPickedLocation({
            address: address,
            latitude: region.latitude,
            longitude: region.longitude
        });

        if (from === 'login') {
            router.replace('/(tabs)');
        } else {
            router.replace({ pathname: '/locations', params: { newPick: 'true', from } } as any);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select Delivery Location</Text>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.container}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#29b2fe" />
                        <Text style={{ marginTop: 10, color: '#666' }}>Finding your location...</Text>
                    </View>
                ) : (
                    <>
                        <MapView
                            ref={mapRef}
                            style={styles.map}
                            initialRegion={region}
                            onRegionChangeComplete={handleRegionChangeComplete}
                            showsUserLocation
                            showsMyLocationButton
                        >
                        </MapView>

                        {/* Center Marker Overlay */}
                        <View style={styles.markerFixed} pointerEvents="none">
                            <Ionicons name="location" size={40} color="#29b2fe" />
                        </View>

                        <View style={styles.bottomCard}>
                            <View style={styles.addressRow}>
                                <Ionicons name="location-sharp" size={24} color="#29b2fe" />
                                <View style={styles.addressTextContainer}>
                                    <Text style={styles.addressHeader}>Selected Address</Text>
                                    <Text style={styles.addressSub} numberOfLines={2}>{address}</Text>
                                </View>
                            </View>

                            {isServiceable === false && (
                                <View style={styles.serviceWarning}>
                                    <Ionicons name="alert-circle" size={16} color="#e53935" />
                                    <Text style={styles.serviceWarningText}>{serviceMessage}</Text>
                                </View>
                            )}

                            <TouchableOpacity
                                style={[
                                    styles.confirmButton,
                                    (isServiceable === false || isVerifying) && { backgroundColor: '#FF8A80', opacity: 0.8 }
                                ]}
                                onPress={handleConfirm}
                                disabled={isVerifying}
                            >
                                {isVerifying ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                        <ActivityIndicator color="#fff" size="small" />
                                        <Text style={styles.confirmButtonText}>Checking...</Text>
                                    </View>
                                ) : (
                                    <Text style={styles.confirmButtonText}>Confirm Location</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </>
                )}
            </View>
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
        paddingVertical: 12,
        backgroundColor: '#fff',
        zIndex: 10,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    markerFixed: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginTop: -40,
        marginLeft: -20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bottomCard: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    addressRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    addressTextContainer: {
        marginLeft: 12,
        flex: 1,
    },
    addressHeader: {
        fontSize: 12,
        color: '#999',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    addressSub: {
        fontSize: 14,
        color: '#333',
        lineHeight: 20,
        fontWeight: '500',
    },
    confirmButton: {
        backgroundColor: '#29b2fe',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    confirmButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    serviceWarning: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#fff5f5',
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#fed7d7',
    },
    serviceWarningText: {
        fontSize: 13,
        color: '#e53935',
        fontWeight: '600',
        flex: 1,
    },
});
