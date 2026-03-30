import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming
} from 'react-native-reanimated';

interface ResponsiveButtonProps {
    onPress?: () => void;
    title?: string;
    style?: ViewStyle;
    textStyle?: TextStyle;
    children?: React.ReactNode;
    disabled?: boolean;
}

export default function ResponsiveButton({
    onPress,
    title,
    style,
    textStyle,
    children,
    disabled
}: ResponsiveButtonProps) {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: scale.value }],
            opacity: opacity.value,
        };
    });

    const handlePressIn = () => {
        if (disabled) return;
        scale.value = withSpring(0.96);
        opacity.value = withTiming(0.8, { duration: 100 });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handlePressOut = () => {
        if (disabled) return;
        scale.value = withSpring(1);
        opacity.value = withTiming(1, { duration: 100 });
    };

    return (
        <Animated.View style={[animatedStyle, style]}>
            <Pressable
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={disabled}
                style={({ pressed }) => [
                    styles.button,
                    disabled && styles.disabled,
                    style as any, // Allow external override
                ]}
            >
                {children ? children : (
                    <Text style={[styles.text, textStyle]}>{title}</Text>
                )}
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: '#324a59',
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    text: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    disabled: {
        opacity: 0.5,
        backgroundColor: '#a0a0a0',
    },
});
