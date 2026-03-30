import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthService } from '../api';
import ResponsiveButton from '../components/ResponsiveButton';
import { locationStore } from '../services/locationStore';

const { width } = Dimensions.get('window');

interface LocationItem {
    id: string | number;
    name?: string;
    title?: string;
    type?: string;
    address: string;
    latitude?: number;
    longitude?: number;
}

export default function LocationsScreen() {
    const router = useRouter();
    const [locations, setLocations] = useState<LocationItem[]>([]);

    const [modalVisible, setModalVisible] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [editingLocation, setEditingLocation] = useState<LocationItem | null>(null);
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [coordinates, setCoordinates] = useState({ lat: 0, lng: 0 });
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchLocations();
    }, []);

    const fetchLocations = async () => {
        setLoading(true);
        try {
            const res = await AuthService.getSavedLocations();
            // Laravel often returns list in a 'data' property
            const data = Array.isArray(res) ? res : (res.data || res.locations || []);
            setLocations(data);
        } catch (error: any) {
            console.error('Fetch locations error:', error);
            if (error.message === 'Unauthenticated.') {
                router.replace('/registration');
            }
            setLocations([]);
        } finally {
            setLoading(false);
        }
    };

    const { newPick, from } = useLocalSearchParams();

    useEffect(() => {
        const unsubscribe = locationStore.subscribe((loc) => {
            if (loc && newPick === 'true') {
                setAddress(loc.address);
                setCoordinates({ lat: loc.latitude, lng: loc.longitude });
                // We keep the modal open so they can add a name
                setModalVisible(true);
                // Clear the param after opening to avoid re-triggers
                router.setParams({ newPick: undefined });
            }
        });
        return unsubscribe;
    }, [newPick]);

    const handleSelect = (loc: LocationItem) => {
        locationStore.setPickedLocation({
            name: loc.name || loc.title || loc.type,
            address: loc.address,
            latitude: loc.latitude || 0,
            longitude: loc.longitude || 0
        });
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(tabs)');
        }
    };

    const handleAddEdit = async () => {
        if (saving) return;
        if (!name) {
            alert("Please enter a name for this location (e.g. Home, Office)");
            return;
        }
        if (!address) {
            alert("Please select a location from the map first.");
            return;
        }

        setSaving(true);
        try {
            if (editingLocation) {
                await AuthService.updateLocation(editingLocation.id, name, address, coordinates.lat, coordinates.lng);
            } else {
                await AuthService.saveLocation(name, address, coordinates.lat, coordinates.lng);
            }

            // Clear and Close first for better UX
            setModalVisible(false);
            setEditingLocation(null);
            setName('');
            setAddress('');
            setCoordinates({ lat: 0, lng: 0 });

            await fetchLocations();
            if (from === 'login') {
                router.replace('/(tabs)');
            }
        } catch (error: any) {
            console.error('Save location error:', error);
            alert(error.message || "Failed to save location. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = (loc: LocationItem) => {
        setEditingLocation(loc);
        setDeleteModalVisible(true);
    };

    const handleDelete = async () => {
        if (!editingLocation) return;
        setLoading(true);
        try {
            await AuthService.deleteLocation(editingLocation.id);
            await fetchLocations();
        } catch (error) {
            console.error('Delete location error:', error);
        } finally {
            setLoading(false);
            setDeleteModalVisible(false);
            setEditingLocation(null);
        }
    };

    const openEdit = (loc: LocationItem) => {
        setEditingLocation(loc);
        setName(loc.name || loc.title || loc.type || '');
        setAddress(loc.address);
        setCoordinates({ lat: loc.latitude || 0, lng: loc.longitude || 0 });
        setModalVisible(true);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <Stack.Screen options={{
                headerShown: true,
                title: 'Saved Locations',
                headerLeft: () => (
                    <TouchableOpacity
                        onPress={() => router.replace('/(tabs)')}
                        style={{ marginLeft: 10 }}
                    >
                        <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                    </TouchableOpacity>
                ),
                headerTitleStyle: { color: '#1e88e5', fontWeight: '800' },
                headerStyle: { backgroundColor: '#fff' },
                headerShadowVisible: false,
            }} />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                {loading && !locations.length ? (
                    <View style={styles.loadingWrapper}>
                        <ActivityIndicator size="small" color="#29b2fe" />
                    </View>
                ) : locations.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconContainer}>
                            <Ionicons name="location-outline" size={60} color="#eff8ff" />
                        </View>
                        <Text style={styles.emptyTitle}>No Locations Yet</Text>
                        <Text style={styles.emptySub}>Please add your address to see them here.</Text>
                    </View>
                ) : (
                    locations.map((loc) => (
                        <TouchableOpacity
                            key={loc.id}
                            style={styles.locationCard}
                            onPress={() => handleSelect(loc)}
                        >
                            <View style={styles.cardHeader}>
                                <Text style={styles.locationName}>{loc.name || loc.title || loc.type || 'Unnamed Location'}</Text>
                                <TouchableOpacity onPress={() => openEdit(loc)} hitSlop={10}>
                                    <Ionicons name="create-outline" size={20} color="#666" />
                                </TouchableOpacity>
                            </View>
                            <Text style={styles.locationAddress}>{loc.address}</Text>
                            <TouchableOpacity
                                style={styles.deleteIconBtn}
                                onPress={() => confirmDelete(loc)}
                                hitSlop={10}
                            >
                                <Ionicons name="trash-outline" size={18} color="#FF4D4D" />
                            </TouchableOpacity>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>

            <View style={styles.footer}>
                <ResponsiveButton
                    style={styles.addBtn}
                    onPress={() => {
                        setEditingLocation(null);
                        setName('');
                        setAddress('');
                        setModalVisible(true);
                    }}
                >
                    <Text style={styles.addBtnText}>Add Location</Text>
                </ResponsiveButton>
            </View>

            {/* Add / Edit Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="Add name (e.g. Home, Office)"
                                value={name}
                                onChangeText={setName}
                            />
                        </View>
                        <TouchableOpacity
                            style={styles.inputContainer}
                            onPress={() => {
                                setModalVisible(false); // Close first to allow navigation
                                router.push('/select-address' as any);
                            }}
                        >
                            <View style={styles.searchRow}>
                                <Ionicons name="search" size={18} color="#999" />
                                <Text style={[styles.searchDisplay, !address && { color: '#999' }]}>
                                    {address || 'Search and add location'}
                                </Text>
                            </View>
                        </TouchableOpacity>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.cancelBtn]}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.saveBtn]}
                                onPress={handleAddEdit}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.saveBtnText}>Save</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={deleteModalVisible}
                onRequestClose={() => setDeleteModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.deleteModalContent}>
                        <Text style={styles.deleteTitle}>Are You Delete Place?</Text>
                        <Text style={styles.deleteSub}>Are You Sure Do You Want To Delete The Place</Text>

                        <View style={styles.deleteModalButtons}>
                            <TouchableOpacity
                                style={[styles.deleteBtn, styles.deleteCancelBtn]}
                                onPress={() => setDeleteModalVisible(false)}
                            >
                                <Text style={styles.deleteCancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.deleteBtn, styles.deleteConfirmBtn]}
                                onPress={handleDelete}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.deleteConfirmText}>Delete</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FAFCFF',
    },
    container: {
        padding: 20,
        paddingBottom: 100,
    },
    loadingWrapper: {
        paddingVertical: 50,
        alignItems: 'center',
    },
    locationCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#f5f5f5',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.02,
        shadowRadius: 10,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    locationName: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1e88e5',
    },
    locationAddress: {
        fontSize: 13,
        color: '#666',
        lineHeight: 20,
        fontWeight: '500',
    },
    deleteIconBtn: {
        marginTop: 10,
        alignSelf: 'flex-end',
    },
    footer: {
        paddingHorizontal: 20,
        paddingBottom: 34,
        paddingTop: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f5f5f5',
    },
    addBtn: {
        backgroundColor: '#29b2fe',
        width: '100%',
        height: 56,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    addBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '800',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        paddingBottom: 40,
    },
    inputContainer: {
        backgroundColor: '#f5f6f7',
        borderRadius: 18,
        paddingHorizontal: 16,
        height: 56,
        justifyContent: 'center',
        marginBottom: 16,
    },
    input: {
        fontSize: 14,
        color: '#212529',
        fontWeight: '500',
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    searchDisplay: {
        fontSize: 14,
        color: '#212529',
        fontWeight: '500',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    modalBtn: {
        flex: 1,
        height: 56,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelBtn: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    cancelBtnText: {
        color: '#ADB5BD',
        fontWeight: '700',
        fontSize: 15,
    },
    saveBtn: {
        backgroundColor: '#29b2fe',
    },
    saveBtnText: {
        color: '#fff',
        fontWeight: '800',
        fontSize: 15,
    },
    deleteModalContent: {
        backgroundColor: '#fff',
        borderRadius: 32,
        margin: 20,
        padding: 24,
        paddingTop: 32,
        alignItems: 'center',
    },
    deleteTitle: {
        fontSize: 20,
        fontWeight: '900',
        color: '#1e88e5',
        marginBottom: 12,
        textAlign: 'center',
    },
    deleteSub: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 32,
        fontWeight: '500',
    },
    deleteModalButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    deleteBtn: {
        flex: 1,
        height: 56,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteCancelBtn: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    deleteCancelText: {
        color: '#ADB5BD',
        fontWeight: '700',
    },
    deleteConfirmBtn: {
        backgroundColor: '#FF4D4D',
    },
    deleteConfirmText: {
        color: '#fff',
        fontWeight: '800',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 80,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1e88e5',
        marginBottom: 8,
    },
    emptySub: {
        fontSize: 14,
        color: '#ADB5BD',
        textAlign: 'center',
        paddingHorizontal: 40,
        fontWeight: '500',
    },
});
