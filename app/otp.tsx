import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthService } from '../api';

export default function OTPScreen() {
    const router = useRouter();
    const { phone, name } = useLocalSearchParams();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const inputs = useRef<TextInput[]>([]);

    const handleOtpChange = (value: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        if (value && index < 5) {
            inputs.current[index + 1]?.focus();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        if (!value && index > 0) {
            inputs.current[index - 1]?.focus();
        }
    };

    const handleConfirm = async () => {
        const otpCode = otp.join('');
        if (otpCode.length < 6) return;

        setLoading(true);
        try {
            const response = await AuthService.verifyOtp(phone as string, otpCode);
            const token = response.token || response.access_token || (response.data && (response.data.token || response.data.access_token));

            if (token) {
                const { setAuthToken } = require('../api');
                const { userStore } = require('../services/userStore');

                // Get user from response if available, otherwise fallback
                const userData = response.user || response.data?.user || response.data || { name: name || 'User', phone: phone };

                console.log('👤 Logging in user:', JSON.stringify(userData));
                await setAuthToken(token);
                await userStore.setUser(userData);
            }
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            router.replace('/location?from=login' as any);
        } catch (error) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            alert("Invalid OTP. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <Image
                source={require('../assets/images/onboarding-bg.png')}
                style={styles.bgIllustration}
                resizeMode="repeat"
            />
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    <Animated.View entering={FadeInDown.delay(100).duration(800)} style={styles.headerSection}>
                        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color="#1E293B" />
                        </TouchableOpacity>
                        <View style={styles.logoBadgeWrap}>
                            <View style={styles.logoCircleSmall}>
                                <Ionicons name="water" size={24} color="#29b2fe" />
                            </View>
                        </View>
                        <View style={{ width: 50 }} />
                    </Animated.View>

                    <View style={styles.content}>
                        <Animated.Text entering={FadeInDown.delay(200)} style={styles.title}>Verification</Animated.Text>
                        <Animated.Text entering={FadeInDown.delay(300)} style={styles.subtitle}>
                            Enter the 6-digit code sent to
                            <Text style={styles.phoneText}> +91 {phone}</Text>
                        </Animated.Text>

                        <Animated.View entering={FadeInDown.delay(400)} style={styles.otpContainer}>
                            {otp.map((digit, index) => (
                                <TextInput
                                    key={index}
                                    ref={(ref) => { if (ref) inputs.current[index] = ref; }}
                                    style={[styles.otpInput, digit !== '' && styles.otpInputActive]}
                                    keyboardType="number-pad"
                                    maxLength={1}
                                    value={digit}
                                    onChangeText={(value) => handleOtpChange(value, index)}
                                    selectionColor="#29b2fe"
                                />
                            ))}
                        </Animated.View>

                        <Animated.View entering={FadeInDown.delay(500)} style={styles.footer}>
                            <Text style={styles.resendText}>Didn't receive code?</Text>
                            <TouchableOpacity onPress={async () => {
                                try {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    const result = await AuthService.login(phone as string, (name as string) || 'User');
                                    const debugOtp = result.otp || result.otp_debug || result.OTP || (result.data && (result.data.otp || result.data.otp_debug)) || '123456';
                                    Alert.alert("Testing Alert", `Direct OTP: ${debugOtp}\n(Sent to +91 ${phone})`);
                                } catch (e) {
                                    console.error('Resend error:', e);
                                }
                            }}>
                                <Text style={styles.resendLink}>Resend OTP</Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </View>

                    <Animated.View entering={FadeInUp.delay(600)} style={styles.btnSection}>
                        <TouchableOpacity
                            style={[styles.mainButton, otp.join('').length < 6 && styles.buttonDisabled]}
                            onPress={handleConfirm}
                            disabled={loading || otp.join('').length < 6}
                        >
                            {loading ? <ActivityIndicator color="#fff" /> : (
                                <Text style={styles.buttonText}>Verify & Proceed</Text>
                            )}
                        </TouchableOpacity>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#fff' },
    bgIllustration: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        opacity: 0.03,
        tintColor: '#29b2fe'
    },
    container: { flex: 1 },
    scrollContent: { paddingHorizontal: 30, paddingBottom: 40 },
    headerSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 40 },
    backButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
    logoBadgeWrap: { alignItems: 'center' },
    logoCircleSmall: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: '#29b2fe',
        justifyContent: 'center',
        alignItems: 'center'
    },
    content: { alignItems: 'center', width: '100%' },
    title: { fontSize: 28, fontWeight: '900', color: '#1E293B', marginBottom: 12, textAlign: 'center' },
    subtitle: { fontSize: 15, color: '#64748B', lineHeight: 22, fontWeight: '500', textAlign: 'center', paddingHorizontal: 10 },
    phoneText: { color: '#1E293B', fontWeight: '800' },
    otpContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 40, marginBottom: 30 },
    otpInput: {
        width: 44, height: 56, backgroundColor: '#F3F4F6', borderRadius: 12,
        textAlign: 'center', fontSize: 20, fontWeight: '800', color: '#1E293B'
    },
    otpInputActive: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#29b2fe' },
    footer: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 40 },
    resendText: { fontSize: 14, color: '#64748B', fontWeight: '500' },
    resendLink: { fontSize: 14, color: '#29b2fe', fontWeight: '800' },
    btnSection: { width: '100%', marginTop: 20 },
    mainButton: {
        backgroundColor: '#29b2fe', height: 60, borderRadius: 14,
        justifyContent: 'center', alignItems: 'center',
        shadowColor: '#29b2fe', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4
    },
    buttonDisabled: { backgroundColor: '#E2E8F0', shadowOpacity: 0 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
