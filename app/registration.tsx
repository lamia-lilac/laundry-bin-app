import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthService } from '../api';

export default function RegistrationScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRequestOtp = async () => {
        if (!phone || phone.length < 10) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            alert("Please enter a valid mobile number");
            return;
        }

        setLoading(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        try {
            const result = await AuthService.login(phone, name);
            // Check for dynamic OTP or use a common development default (123456)
            const debugOtp = result.otp || result.otp_debug || result.OTP || (result.data && (result.data.otp || result.data.otp_debug)) || '123456';

            Alert.alert("Testing Alert", `Direct OTP: ${debugOtp}\n(Copy this to the next screen for testing)`);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            router.push({
                pathname: '/otp',
                params: { phone: phone, name: name }
            });
        } catch (error) {
            console.error("Login Error:", error);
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
                    <Animated.View entering={FadeInDown.delay(100).duration(800)} style={styles.logoWrapper}>
                        <View style={styles.logoCircle}>
                            <Ionicons name="water" size={44} color="#29b2fe" />
                        </View>
                        <Text style={styles.brandTitle}>Laundrybin</Text>
                    </Animated.View>

                    <View style={styles.content}>
                        <Animated.Text entering={FadeInDown.delay(200)} style={styles.regTitle}>Registration!</Animated.Text>

                        <Animated.View entering={FadeInDown.delay(300)} style={styles.form}>
                            <View style={styles.inputBox}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter Your Name"
                                    placeholderTextColor="#94A3B8"
                                    value={name}
                                    onChangeText={setName}
                                    selectionColor="#29b2fe"
                                />
                            </View>

                            <View style={styles.phoneBox}>
                                <View style={styles.countryWrap}>
                                    <Text style={styles.countryText}>+91</Text>
                                    <Ionicons name="chevron-down" size={14} color="#64748B" />
                                </View>
                                <View style={styles.lineDivider} />
                                <TextInput
                                    style={[styles.input, { marginLeft: 12 }]}
                                    placeholder="Enter Mobile Number"
                                    placeholderTextColor="#94A3B8"
                                    keyboardType="phone-pad"
                                    value={phone}
                                    onChangeText={setPhone}
                                    maxLength={10}
                                    selectionColor="#29b2fe"
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.requestBtn, (!name || phone.length < 10) && styles.btnDisabled]}
                                onPress={handleRequestOtp}
                                disabled={loading || !name || phone.length < 10}
                            >
                                {loading ? <ActivityIndicator color="#fff" /> : (
                                    <Text style={styles.btnText}>Request OTP</Text>
                                )}
                            </TouchableOpacity>
                        </Animated.View>
                    </View>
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
    scrollContent: { paddingHorizontal: 30, paddingBottom: 60 },
    logoWrapper: { alignItems: 'center', marginTop: 60, marginBottom: 50 },
    logoCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 4,
        borderColor: '#29b2fe',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12
    },
    brandTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: '#29b2fe',
        letterSpacing: -0.5
    },
    content: { width: '100%' },
    regTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#475569',
        marginBottom: 20,
        marginLeft: 4
    },
    form: { gap: 16 },
    inputBox: {
        height: 60,
        backgroundColor: '#F3F4F6',
        borderRadius: 14,
        paddingHorizontal: 16,
        justifyContent: 'center'
    },
    phoneBox: {
        height: 60,
        backgroundColor: '#F3F4F6',
        borderRadius: 14,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center'
    },
    countryWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4
    },
    countryText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#475569'
    },
    lineDivider: {
        width: 1,
        height: 24,
        backgroundColor: '#CBD5E1',
        marginLeft: 12
    },
    input: {
        flex: 1,
        fontSize: 15,
        fontWeight: '500',
        color: '#1E293B',
        height: '100%'
    },
    requestBtn: {
        backgroundColor: '#29b2fe',
        height: 60,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4
    },
    btnDisabled: {
        backgroundColor: '#E2E8F0',
        shadowOpacity: 0
    },
    btnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700'
    },
});
