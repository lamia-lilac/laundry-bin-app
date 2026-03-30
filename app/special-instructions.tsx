import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OrdersService } from '../api';

export default function SpecialInstructionsScreen() {
    const router = useRouter();
    const { source } = useLocalSearchParams<{ source: string }>();
    const [instructions, setInstructions] = useState<Record<string, boolean>>({
        fabricSoftener: true,
        handleWithCare: true,
        stainOnCollar: false,
    });
    const [notes, setNotes] = useState('');
    const [preDefinedInstructions, setPreDefinedInstructions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchInstructions = async () => {
            setLoading(true);
            try {
                const data = await OrdersService.getInstructions();
                setPreDefinedInstructions(data);
            } catch (error) {
                console.error('Fetch instructions error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchInstructions();
    }, []);

    const addNote = (text: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setNotes(prev => {
            if (!prev) return text;
            if (prev.includes(text)) return prev;
            return `${prev}\n${text}`;
        });
    };

    const toggleInstruction = (key: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setInstructions(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleNext = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        // Format instructions as a comma-separated string for the admin
        const labels: Record<string, string> = {
            fabricSoftener: 'Use Fabric Softener',
            handleWithCare: 'Handle With Care',
            stainOnCollar: 'Stain On The Collar'
        };

        const selectedLabelList = Object.keys(instructions)
            .filter(key => instructions[key as keyof typeof instructions])
            .map(key => labels[key] || key);

        const instrParam = selectedLabelList.join(', ');

        router.push({
            pathname: '/place-order' as any,
            params: {
                source: source || 'wash',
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
                    <Text style={styles.headerTitle}>Instructions</Text>
                    <Text style={styles.headerSubtitle}>Customize your wash</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                <Animated.View entering={FadeInDown.delay(100)} style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Preferences</Text>
                    <Text style={styles.sectionDesc}>Select how you'd like us to handle your clothes</Text>
                </Animated.View>

                <View style={styles.instructionList}>
                    {[
                        { key: 'fabricSoftener', label: 'Use Fabric Softener', icon: 'color-filter-outline' },
                        { key: 'handleWithCare', label: 'Handle With Care', icon: 'shield-checkmark-outline' },
                        { key: 'stainOnCollar', label: 'Stain On The Collar', icon: 'shirt-outline' },
                    ].map((item, index) => (
                        <Animated.View key={item.key} entering={FadeInDown.delay(200 + index * 100)} style={styles.instructionItem}>
                            <View style={styles.instructionLeft}>
                                <View style={styles.iconCircle}>
                                    <Ionicons name={item.icon as any} size={20} color="#29b2fe" />
                                </View>
                                <Text style={styles.instructionText}>{item.label}</Text>
                            </View>
                            <Switch
                                value={instructions[item.key as keyof typeof instructions]}
                                onValueChange={() => toggleInstruction(item.key as keyof typeof instructions)}
                                trackColor={{ false: '#f0f0f0', true: '#29b2fe' }}
                                thumbColor="#fff"
                                style={{ transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }] }}
                            />
                        </Animated.View>
                    ))}
                </View>

                <Animated.View entering={FadeInDown.delay(500)} style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Additional Notes</Text>
                    <Text style={styles.sectionDesc}>Any specific requests for our team?</Text>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(600)} style={styles.notesContainer}>
                    {loading && <ActivityIndicator color="#29b2fe" style={{ marginVertical: 10 }} />}
                    <TextInput
                        style={styles.notesInput}
                        placeholder="e.g. Please use cold water for the blue shirt..."
                        placeholderTextColor="#ADB5BD"
                        multiline
                        numberOfLines={6}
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
        paddingVertical: 14,
        paddingHorizontal: 16,
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 12,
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
        backgroundColor: '#f0faff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    instructionText: { fontSize: 14, color: '#444', fontWeight: '700' },
    notesContainer: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        borderColor: '#f5f5f5',
        minHeight: 160,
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
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f5f5f5'
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#f0faff',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: '#d0e9ff',
    },
    chipText: {
        fontSize: 12,
        color: '#1e88e5',
        fontWeight: '700',
    },
});
