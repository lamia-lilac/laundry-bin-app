import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function SplashScreen() {
    const router = useRouter();

    useEffect(() => {
        const checkAuth = async () => {
            const { getAuthToken } = require('../api');
            // Small delay to ensure AsyncStorage initialization in base.ts is complete
            await new Promise(resolve => setTimeout(resolve, 500));
            const token = getAuthToken();
            if (token) {
                router.replace('/(tabs)');
            } else {
                router.replace('/onboarding');
            }
        };

        const timer = setTimeout(checkAuth, 2000);
        return () => clearTimeout(timer);
    }, [router]);

    return (
        <View style={styles.container}>
            <View style={styles.logoContainer}>
                <View style={styles.innerCircle}>
                    <Ionicons name="water" size={40} color="#29b2fe" />
                </View>
            </View>
            <Text style={styles.title}>Laundrybin</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#29b2fe',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        width: 100,
        height: 100,
        backgroundColor: '#fff',
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    innerCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 3,
        borderColor: '#29b2fe',
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
});
