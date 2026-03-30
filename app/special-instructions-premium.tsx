import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SpecialInstructionsPremiumScreen() {
    const router = useRouter();
    const [instructions, setInstructions] = useState<Record<string, boolean>>({
        handWash: true,
        stainRemoval: true,
        conditioning: false,
        steamPressing: false,
        antiBacterial: true,
        fabricProtection: false,
    });
    const [notes, setNotes] = useState('');

    const toggleInstruction = (key: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setInstructions(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleNext = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const labels: Record<string, string> = {
            handWash: 'Hand Wash Only',
            stainRemoval: 'Stain Removal',
            conditioning: 'Fabric Conditioning',
            steamPressing: 'Steam Pressing',
            antiBacterial: 'Anti-Bacterial Wash',
            fabricProtection: 'Fabric Protection'
        };

        const selectedLabels = Object.keys(instructions)
            .filter(key => instructions[key])
            .map(key => labels[key] || key);

        const instrParam = selectedLabels.join(', ');

        router.push({
            pathname: '/place-order' as any,
            params: {
                source: 'premium',
                instructions: instrParam,
                notes: notes
            }
        });
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Premium Care</Text>
                    <Text style={styles.headerSubtitle}>Luxury Service Add-ons</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                <Animated.View entering={FadeInDown.delay(100)} style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Elite Treatments</Text>
                    <Text style={styles.sectionDesc}>Select premium care options for your garments</Text>
                </Animated.View>

                <View style={styles.instructionList}>
                    {[
                        { key: 'handWash', label: 'Hand Wash Only', icon: 'water-outline', price: null },
                        { key: 'stainRemoval', label: 'Stain Removal', icon: 'color-wand-outline', price: '₹30' },
                        { key: 'conditioning', label: 'Fabric Conditioning', icon: 'flower-outline', price: '₹50' },
                        { key: 'steamPressing', label: 'Steam Pressing', icon: 'cloud-upload-outline', price: '₹50' },
                        { key: 'antiBacterial', label: 'Anti-Bacterial Wash', icon: 'medical-outline', price: '₹50' },
                        { key: 'fabricProtection', label: 'Fabric Protection', icon: 'shield-outline', price: '₹50' },
                    ].map((item, index) => (
                        <Animated.View key={item.key} entering={FadeInDown.delay(200 + index * 100)} style={styles.instructionItem}>
                            <View style={styles.instructionLeft}>
                                <View style={styles.iconCircle}>
                                    <Ionicons name={item.icon as any} size={20} color="#FFD700" />
                                </View>
                                <View>
                                    <Text style={styles.instructionText}>{item.label}</Text>
                                    {item.price && <Text style={styles.priceTag}>{item.price}</Text>}
                                </View>
                            </View>
                            <Switch
                                value={instructions[item.key as keyof typeof instructions]}
                                onValueChange={() => toggleInstruction(item.key as keyof typeof instructions)}
                                trackColor={{ false: '#f0f0f0', true: '#FFD700' }}
                                thumbColor="#fff"
                                style={{ transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }] }}
                            />
                        </Animated.View>
                    ))}
                </View>

                <Animated.View entering={FadeInDown.delay(700)} style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Handling Notes</Text>
                    <Text style={styles.sectionDesc}>Special care for delicate fabrics?</Text>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(800)} style={styles.notesContainer}>
                    <TextInput
                        style={styles.notesInput}
                        placeholder="e.g. Silk dress - very delicate, handle with extreme care..."
                        placeholderTextColor="#ADB5BD"
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                        value={notes}
                        onChangeText={setNotes}
                    />
                </Animated.View>
            </ScrollView>

            <View style={styles.bottomBarEnhanced}>
                <TouchableOpacity style={styles.skipButtonEnhanced} onPress={handleNext}>
                    <Text style={styles.skipText}>Skip</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButtonEnhanced} onPress={handleNext}>
                    <Text style={styles.saveText}>Save & Next</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FAFCFF' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff'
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
    container: { padding: 20 },
    sectionHeader: { marginBottom: 16, marginTop: 12 },
    sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1e88e5', marginBottom: 4 },
    sectionDesc: { fontSize: 13, color: '#ADB5BD', fontWeight: '500' },
    instructionList: { marginBottom: 32 },
    instructionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#f5f5f5',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 5,
        elevation: 1,
    },
    instructionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: '#fffcf0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    instructionText: { fontSize: 14, color: '#444', fontWeight: '700', marginBottom: 2 },
    priceTag: { fontSize: 11, color: '#FFD700', fontWeight: '800' },
    notesContainer: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        borderColor: '#f5f5f5',
        minHeight: 120,
    },
    notesInput: { fontSize: 14, color: '#212529', fontWeight: '500', height: '100%', textAlignVertical: 'top' },
    bottomBarEnhanced: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingBottom: 34,
        paddingTop: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f5f5f5',
        gap: 12,
    },
    skipButtonEnhanced: {
        flex: 1,
        height: 56,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
    skipText: { fontSize: 15, color: '#666', fontWeight: '700' },
    saveButtonEnhanced: {
        flex: 2,
        height: 56,
        borderRadius: 18,
        backgroundColor: '#29b2fe',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: '#29b2fe',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    saveText: { fontSize: 15, color: '#fff', fontWeight: '800' },
});
