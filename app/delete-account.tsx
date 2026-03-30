import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthService } from '../api';
import { userStore } from '../services/userStore';

export default function DeleteAccountScreen() {
    const router = useRouter();
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        Alert.alert(
            "Delete Account",
            "This action is permanent and cannot be undone. Are you sure you want to proceed?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        setLoading(true);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                        try {
                            await AuthService.deleteAccount(reason);
                            await userStore.clear();
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            Alert.alert("Account Deleted", "Your account has been successfully removed.");
                            router.replace('/registration' as any);
                        } catch (error) {
                            console.error('Delete account error:', error);
                            // Error toast is handled by base.ts
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#1a1a1a" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Delete Account</Text>
                <View style={{ width: 44 }} />
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                    <Animated.View entering={FadeInDown.delay(100)} style={styles.contentCard}>
                        <Text style={styles.mainTitle}>We Are Sorry To See You Go!</Text>
                        <Text style={styles.description}>
                            Once your account is deleted, your booking history, profile information, and saved addresses will be permanently removed from our systems.
                        </Text>

                        <Text style={styles.warningTitle}>Deleting Account Is A Permanent Action</Text>
                        <Text style={styles.description}>
                            This action cannot be reversed. You will lose access to existing memberships and loyalty points.
                        </Text>

                        <View style={styles.inputSection}>
                            <Text style={styles.inputLabel}>Please Tell Us Why You're Leaving Us<Text style={{ color: '#ff4d4d' }}>*</Text></Text>
                            <TextInput
                                style={styles.textArea}
                                placeholder="Your Feedback Will Help Us Improve."
                                placeholderTextColor="#ADB5BD"
                                multiline
                                numberOfLines={5}
                                value={reason}
                                onChangeText={setReason}
                                textAlignVertical="top"
                            />
                        </View>
                    </Animated.View>
                </ScrollView>

                <Animated.View entering={FadeInDown.delay(200)} style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.deleteBtn, !reason.trim() && styles.disabledBtn]}
                        onPress={handleDelete}
                        disabled={loading || !reason.trim()}
                    >
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.deleteBtnText}>Delete</Text>}
                    </TouchableOpacity>
                </Animated.View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FAFCFF' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#fff' },
    backButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
    container: { padding: 24 },
    contentCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
    mainTitle: { fontSize: 20, fontWeight: '800', color: '#1a1a1a', marginBottom: 16 },
    description: { fontSize: 14, color: '#666', lineHeight: 22, marginBottom: 24 },
    warningTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginBottom: 12 },
    inputSection: { marginTop: 8 },
    inputLabel: { fontSize: 15, fontWeight: '600', color: '#444', marginBottom: 16 },
    textArea: { backgroundColor: '#f8f9fa', borderRadius: 16, padding: 20, minHeight: 120, fontSize: 14, color: '#1a1a1a', fontWeight: '500', borderWidth: 1, borderColor: '#f0f0f0' },
    footer: { padding: 24, paddingBottom: 40 },
    deleteBtn: { backgroundColor: '#FF4D4C', height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#FF4D4C', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
    disabledBtn: { opacity: 0.5 },
    deleteBtnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});
