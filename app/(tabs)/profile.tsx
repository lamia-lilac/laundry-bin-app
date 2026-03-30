import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthService } from '../../api/auth';
import { userStore } from '../../services/userStore';

export default function ProfileScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const user = userStore.getUser();
        if (user) {
            setName(user.name);
            setPhone(user.phone);
            setEmail(user.email || '');
            setProfileImage(user.profile_image || user.avatar || null);
        }
    }, []);

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissionResult.granted) return;

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    };

    const handleSave = async () => {
        if (!name.trim()) return alert('Name is required');

        setLoading(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        try {
            // 1. Update Profile Image if changed
            if (profileImage && !profileImage.startsWith('http')) {
                await AuthService.updateProfileImage(profileImage);
            }

            // 2. Update Profile Details
            const response = await AuthService.updateProfile(name, email);

            // 3. Update Local Store
            if (response.user || response.data) {
                await userStore.setUser(response.user || response.data);
            } else {
                // Fallback: manually update existing user state
                const user = userStore.getUser();
                if (user) {
                    await userStore.setUser({ ...user, name, email, profile_image: profileImage || undefined });
                }
            }

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'Profile updated successfully!');
            router.back();
        } catch (error: any) {
            console.error('Save profile error:', error);
            // Don't alert here if base.ts already toasts
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        userStore.clear();
        router.replace('/registration');
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <Stack.Screen options={{ headerShown: false }} />
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={20} color="#29b2fe" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>My Profile</Text>
                        <Text style={styles.headerSubtitle}>Account Settings</Text>
                    </View>
                    <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
                    <Animated.View entering={FadeInDown.delay(100)} style={styles.avatarSection}>
                        <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>
                            {profileImage ? (
                                <Image source={{ uri: profileImage }} style={styles.avatar} />
                            ) : (
                                <View style={styles.avatarPlaceholder}>
                                    <Ionicons name="person" size={50} color="#ADB5BD" />
                                </View>
                            )}
                            <View style={styles.editBadge}>
                                <Ionicons name="camera" size={16} color="#fff" />
                            </View>
                        </TouchableOpacity>
                        <Text style={styles.userName}>{name || 'Valued Customer'}</Text>
                        <Text style={styles.userPhone}>+91 {phone}</Text>
                    </Animated.View>

                    <Animated.View entering={FadeInDown.delay(200)} style={styles.formContainer}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Full Name</Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="person-outline" size={18} color="#ADB5BD" />
                                <TextInput
                                    style={styles.input}
                                    value={name}
                                    onChangeText={setName}
                                    placeholder="Enter your name"
                                    placeholderTextColor="#ADB5BD"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Email Address</Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="mail-outline" size={18} color="#ADB5BD" />
                                <TextInput
                                    style={styles.input}
                                    value={email}
                                    onChangeText={setEmail}
                                    placeholder="yourname@example.com"
                                    placeholderTextColor="#ADB5BD"
                                    keyboardType="email-address"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Mobile Number</Text>
                            <View style={[styles.inputWrapper, styles.disabledInput]}>
                                <Ionicons name="call-outline" size={18} color="#ADB5BD" />
                                <Text style={styles.disabledText}>+91 {phone}</Text>
                                <View style={styles.verifiedBadge}>
                                    <Ionicons name="checkmark-circle" size={16} color="#48bb78" />
                                </View>
                            </View>
                        </View>
                    </Animated.View>

                </ScrollView>

                <Animated.View entering={FadeInUp.delay(400)} style={styles.footer}>
                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
                        {loading ? <ActivityIndicator color="#fff" /> : (
                            <>
                                <Text style={styles.saveBtnText}>Save Changes</Text>
                                <Ionicons name="checkmark-done" size={20} color="#fff" />
                            </>
                        )}
                    </TouchableOpacity>
                </Animated.View>
            </KeyboardAvoidingView>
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
    logoutBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#fff5f5', justifyContent: 'center', alignItems: 'center' },
    scrollBody: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 120 },
    avatarSection: { alignItems: 'center', marginBottom: 32 },
    avatarContainer: { width: 110, height: 110, borderRadius: 40, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 8, position: 'relative' },
    avatar: { width: '100%', height: '100%', borderRadius: 40 },
    avatarPlaceholder: { width: '100%', height: '100%', borderRadius: 40, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center' },
    editBadge: { position: 'absolute', bottom: -5, right: -5, width: 34, height: 34, borderRadius: 12, backgroundColor: '#29b2fe', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff' },
    userName: { fontSize: 22, fontWeight: '900', color: '#1e88e5', marginTop: 16, marginBottom: 4 },
    userPhone: { fontSize: 14, color: '#ADB5BD', fontWeight: '600' },
    formContainer: { gap: 20, marginBottom: 32 },
    inputGroup: { gap: 8 },
    inputLabel: { fontSize: 12, fontWeight: '700', color: '#ADB5BD', textTransform: 'uppercase', marginLeft: 4 },
    inputWrapper: { flexDirection: 'row', alignItems: 'center', height: 60, backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, borderWidth: 1.5, borderColor: '#f5f5f5', gap: 12 },
    input: { flex: 1, fontSize: 14, fontWeight: '700', color: '#212529' },
    disabledInput: { backgroundColor: '#f8f9fa' },
    disabledText: { flex: 1, fontSize: 14, fontWeight: '700', color: '#666' },
    verifiedBadge: { padding: 4 },
    menuSection: { gap: 12 },
    menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderRadius: 24, borderWidth: 1, borderColor: '#f5f5f5', gap: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.01, shadowRadius: 5, elevation: 1 },
    menuIconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#eff8ff', justifyContent: 'center', alignItems: 'center' },
    menuLabel: { flex: 1, fontSize: 15, fontWeight: '700', color: '#444' },
    footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 24, paddingBottom: 34, borderTopWidth: 1, borderTopColor: '#f5f5f5' },
    saveBtn: { backgroundColor: '#1e88e5', height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, shadowColor: '#1e88e5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
    saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
