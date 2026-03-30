import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LocationService, OrdersService } from '../api';
import { cartStore } from '../services/cartStore';
import { couponManager } from '../services/couponManager';
import { locationStore } from '../services/locationStore';
import { userStore } from '../services/userStore';

const { width } = Dimensions.get('window');

const BILLING_DATA: Record<string, { label: string, price: number, qty?: number }[]> = {
    laundry: [
        { label: 'Shirt (1)', price: 80 },
        { label: 'T Shirt (1)', price: 50 },
        { label: 'Shorts (1)', price: 20 },
        { label: 'Formal Pant (1)', price: 20 },
    ],
    dry: [
        { label: 'Shirt (1)', price: 30 },
        { label: 'T Shirt (1)', price: 50 },
        { label: 'Shorts (1)', price: 30 },
        { label: 'Formal Pant (1)', price: 60 },
    ],
    household: [
        { label: '1-2 Seater Sofa (1)', price: 100 },
        { label: 'Single Mattress (1)', price: 100 },
        { label: 'Window Curtains (1)', price: 100 },
        { label: 'Blanket (1)', price: 60 },
    ],
    shoe: [
        { label: 'Sports Shoes (1)', price: 30 },
        { label: 'Casual Shoes (1)', price: 50 },
        { label: 'Leather Shoes (1)', price: 30 },
        { label: 'Sneakers (1)', price: 60 },
    ],
    premium: [
        { label: 'Sherwani (1)', price: 30 },
        { label: '3-Piece Suit (1)', price: 50 },
        { label: 'Blazer (1)', price: 30 },
        { label: 'Formal Jacket (1)', price: 60 },
    ]
};

const SERVICE_ID_MAP: Record<string, number> = {
    'dry': 1,
    'wash': 2,
    'iron': 3,
    'wash_iron': 4,
    'shoe': 5,
    'premium': 11,
    'household': 1
};

const generateDateSlots = () => {
    const today = new Date('2026-03-26');
    const slots = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);

        const dayLabel = days[d.getDay()];
        const monthLabel = months[d.getMonth()];
        const dateNum = d.getDate();
        const year = d.getFullYear();

        slots.push({
            id: (i + 1).toString(),
            label: `${dateNum} ${monthLabel}`,
            full: `${dateNum} ${monthLabel} ${year}`,
            sub: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayLabel
        });
    }
    return slots;
};

const DATE_SLOTS = generateDateSlots();

const TIME_SLOTS = [
    { id: '1', time: '10:00 am - 11:00 am', sub: 'Between' },
    { id: '2', time: '11:00 am - 12:00 am', sub: 'Between' },
    { id: '3', time: '12:00 am - 01:00 pm', sub: 'Between' },
    { id: '4', time: '01:00 pm - 02:00 pm', sub: 'Between' },
];

export default function PlaceOrderScreen() {
    const router = useRouter();
    const { source, instructions: instructionsString, notes: notesParam } = useLocalSearchParams();

    const [pickupModalVisible, setPickupModalVisible] = useState(false);
    const [deliveryModalVisible, setDeliveryModalVisible] = useState(false);

    const [selectedPickupDate, setSelectedPickupDate] = useState('1');
    const [selectedPickupSlot, setSelectedPickupSlot] = useState('');
    const [selectedDeliveryDate, setSelectedDeliveryDate] = useState('2');
    const [selectedDeliverySlot, setSelectedDeliverySlot] = useState('');

    const [deliveryType, setDeliveryType] = useState('home');
    const [couponCode, setCouponCode] = useState('');
    const [isApplying, setIsApplying] = useState(false);
    const [appliedDiscount, setAppliedDiscount] = useState(0);
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [cart, setCart] = useState(cartStore.getCart());
    const [location, setLocation] = useState(locationStore.getPickedLocation());
    const [config, setConfig] = useState<any>(null);
    const [upsellOffers, setUpsellOffers] = useState<any[]>([]);
    const [selectedMembershipPlan, setSelectedMembershipPlan] = useState<any>(null);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cod');
    const [isServiceable, setIsServiceable] = useState<boolean | null>(null);
    const [serviceMessage, setServiceMessage] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [dynamicPickupSlots, setDynamicPickupSlots] = useState<any[]>([]);
    const [dynamicDeliverySlots, setDynamicDeliverySlots] = useState<any[]>([]);
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);
    const [isExpress, setIsExpress] = useState(false);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const locId = (location as any)?.id || 1;
                const response = await OrdersService.getCheckoutConfig(locId);
                const data = response.data || response;
                setConfig(data);
                if (data.pickup_slots?.length > 0) {
                    setDynamicPickupSlots(data.pickup_slots);
                    setSelectedPickupSlot(data.pickup_slots[0].id.toString());
                }
                if (data.delivery_slots?.length > 0) {
                    setDynamicDeliverySlots(data.delivery_slots);
                    setSelectedDeliverySlot(data.delivery_slots[0].id.toString());
                }

                if (!data.is_member) {
                    const { OffersService } = require('../api/offers');
                    const plans = await OffersService.getMemberships();
                    setUpsellOffers(plans);
                }
            } catch (error) {
                console.error('Config fetch error:', error);
            }
        };
        fetchConfig();
    }, [(location as any)?.id]);

    useEffect(() => {
        const checkLoc = async () => {
            if (location?.latitude && location?.longitude) {
                setIsVerifying(true);
                try {
                    const result = await LocationService.checkGeofencing(location.latitude, location.longitude);
                    // Result format: { success: boolean, message?: string }
                    const isTrue = result.success === true || result.status === 'success' || result.status === 'supported' || result.status === 200 || (result.data && result.data.success === true);
                    if (isTrue) {
                        setIsServiceable(true);
                        setServiceMessage('');
                    } else {
                        setIsServiceable(false);
                        setServiceMessage(result.message || 'Service is not available in your area yet.');
                    }
                } catch (error: any) {
                    console.error('Geofencing check error:', error);
                    setIsServiceable(null);
                } finally {
                    setIsVerifying(false);
                }
            }
        };
        checkLoc();
    }, [location?.latitude, location?.longitude]);

    useEffect(() => {
        const fetchPickupSlots = async () => {
            const locId = (location as any)?.id || 1;
            const date = DATE_SLOTS.find(d => d.id === selectedPickupDate)?.full;
            if (date) {
                try {
                    setIsLoadingSlots(true);
                    const result = await OrdersService.getSlots(locId, date, 'pickup');
                    setDynamicPickupSlots(result.pickup_slots || result.slots || []);
                } catch (error) {
                    console.error('Pickup slots fetch error:', error);
                } finally {
                    setIsLoadingSlots(false);
                }
            }
        };
        if (pickupModalVisible) fetchPickupSlots();
    }, [selectedPickupDate, pickupModalVisible, (location as any)?.id]);

    useEffect(() => {
        const fetchDeliverySlots = async () => {
            const locId = (location as any)?.id || 1;
            const date = DATE_SLOTS.find(d => d.id === selectedDeliveryDate)?.full;
            if (date) {
                try {
                    setIsLoadingSlots(true);
                    const result = await OrdersService.getSlots(locId, date, 'delivery');
                    setDynamicDeliverySlots(result.delivery_slots || result.slots || []);
                } catch (error) {
                    console.error('Delivery slots fetch error:', error);
                } finally {
                    setIsLoadingSlots(false);
                }
            }
        };
        if (deliveryModalVisible) fetchDeliverySlots();
    }, [selectedDeliveryDate, deliveryModalVisible, (location as any)?.id]);

    useEffect(() => {
        const unsubCart = cartStore.subscribe((data: any) => setCart(data));
        const unsubLoc = locationStore.subscribe((loc: any) => setLocation(loc));
        return () => {
            unsubCart();
            unsubLoc();
        };
    }, []);

    useEffect(() => {
        const unsubscribe = couponManager.subscribe((code) => {
            if (code) {
                setCouponCode(code);
                setTimeout(() => handleApplyCouponFromCode(code), 100);
                couponManager.clear();
            }
        });
        return unsubscribe;
    }, []);

    const handleApplyCouponFromCode = async (code: string) => {
        setIsApplying(true);
        try {
            const sid = Number(SERVICE_ID_MAP[source as string] || 1);
            const result = await OrdersService.applyCoupon(code, itemsTotal, sid, items);

            const isConfirmed = result.success === true || result.status === true ||
                result.status === 'success' || result.status === 200 ||
                (result.data && (result.data.status === true || result.data.success === true || result.data.status === 'success'));

            if (isConfirmed) {
                // Determine the correct discount field
                let discountVal = result.discount_amount || result.discount_value || result.discount || result.amount ||
                    (result.data && (result.data.value || result.data.discount_amount || result.data.discount_value || result.data.discount || result.data.amount)) || 0;

                const discountStr = String(discountVal);
                // Check if it's a percentage (type: "percentage" or ends with %)
                if (discountStr.endsWith('%') || result.data?.type === 'percentage') {
                    const percent = parseFloat(discountStr) / 100;
                    discountVal = itemsTotal * percent;
                }

                setAppliedDiscount(Math.abs(parseFloat(String(discountVal || 0))));
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } else {
                const errMsg = result.message || result.error || (result.data && result.data.message) || 'Coupon criteria not met';
                Alert.alert('Coupon Alert', errMsg);
                setAppliedDiscount(0); // Clear on failure
            }
        } catch (error: any) {
            console.error('Coupon apply error:', error);
            Alert.alert('Network Error', 'Verification failed.');
        } finally {
            setIsApplying(false);
        }
    };

    const items = cart.items;
    const itemsTotal = cart.total;

    const expressFee = (config?.is_member || selectedMembershipPlan || deliveryType === 'store') ? 0 : (isExpress ? 50 : 30);
    const membershipFee = selectedMembershipPlan ? parseFloat(selectedMembershipPlan.value || 0) : 0;
    const finalTotal = itemsTotal + expressFee + membershipFee - appliedDiscount;

    const handleConfirmOrder = async () => {
        if (!items || items.length === 0) return;
        setIsPlacingOrder(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        try {
            if (!selectedPickupSlot || selectedPickupSlot === '0') {
                alert('Please select a pickup slot');
                setIsPlacingOrder(false);
                return;
            }
            if (!selectedDeliverySlot || selectedDeliverySlot === '0') {
                alert('Please select a delivery slot');
                setIsPlacingOrder(false);
                return;
            }

            const user = userStore.getUser() || { name: 'Customer', phone: '9999999999', email: 'customer@example.com' };
            const isOnline = selectedPaymentMethod === 'online' || selectedMembershipPlan;

            const validItems = items.filter((it: any) =>
                it.id &&
                it.id !== 'pack_service' &&
                it.id !== '999' &&
                !it.is_membership &&
                !isNaN(parseInt(it.id))
            );

            const orderData = {
                items: validItems.map((item: any) => {
                    const itemId = parseInt(item.id);
                    return {
                        item_id: itemId,
                        quantity: Number(item.qty || 1),
                        label: item.label,
                        unit_price: Number(item.price),
                        service_id: Number(item.service_id || (source ? SERVICE_ID_MAP[source as string] : 1) || 1),
                    };
                }),
                total: finalTotal,
                subtotal: itemsTotal,
                discount: appliedDiscount,
                coupon_code: couponCode, // Added this field
                delivery_charge: expressFee,
                delivery_speed: isExpress ? 'express' : 'standard',
                pickup_date: DATE_SLOTS.find(d => d.id === selectedPickupDate)?.full,
                pickup_slot_id: parseInt(selectedPickupSlot),
                delivery_date: DATE_SLOTS.find(d => d.id === selectedDeliveryDate)?.full,
                delivery_slot_id: parseInt(selectedDeliverySlot),
                delivery_type: deliveryType === 'home' ? 'Home Delivery' : 'Store Collection',
                payment_method: isOnline ? 'Online' : 'Cash',
                membership_id: selectedMembershipPlan?.id || undefined,
                location: location?.address || 'Kozhikode',
                location_id: Number((location as any)?.id || 1),
                longitude: location?.longitude,
                latitude: location?.latitude,
                mode: isExpress ? 'express' : 'standard',
                service_id: Number(SERVICE_ID_MAP[source as string] || 1),
                items_count: items.reduce((acc, it) => acc + (it.qty || 1), 0),

                // Backend expects these specific boolean flags
                use_fabric_softener: (instructionsString as string || '').includes('Fabric Softener'),
                handle_with_care: (instructionsString as string || '').includes('Handle With Care'),
                stain_on_collar: (instructionsString as string || '').includes('Stain On The Collar'),

                // General text fields
                special_instructions: instructionsString || '',
                customer_notes: notesParam || ''
            };

            const result = await OrdersService.createOrder(orderData);
            if (result.success || result.status === 'success' || result.id || (result.data && result.data.id)) {
                const orderId = result.id || (result.data && result.data.id);
                if (!isOnline && orderId) {
                    try {
                        await OrdersService.cashOnCollection(orderId.toString());
                    } catch (codErr) {
                        console.warn('COD verification endpoint failed, but order was created:', codErr);
                    }
                }
                cartStore.clear();
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                router.replace('/booking-confirmed' as any);
            } else {
                alert(result.message || 'Error occurred while placing order');
            }
        } catch (error: any) {
            console.error('Order/Payment Error:', error);
            alert(error.message || 'An unexpected error occurred');
        } finally {
            setIsPlacingOrder(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={22} color="#29b2fe" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Review Order</Text>
                    <Text style={styles.headerSubtitle}>Confirm details & payment</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Pickup & Location Card */}
                <Animated.View entering={FadeInDown.delay(100)} style={styles.reviewCard}>
                    <View style={styles.cardHeader}>
                        <View style={styles.cardHeaderLeft}>
                            <View style={styles.iconCircle}>
                                <Ionicons name="location" size={18} color="#29b2fe" />
                            </View>
                            <Text style={styles.cardHeaderTitle}>Pickup & Address</Text>
                        </View>
                        <TouchableOpacity onPress={() => router.push('/select-address' as any)}>
                            <Text style={styles.editBtnText}>Change</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.cardBody}>
                        <View style={styles.addressDisplay}>
                            <Text style={styles.addressLabel}>Collection From</Text>
                            <Text style={styles.addressValue} numberOfLines={2}>
                                {location?.name ? `${location.name}\n${location.address}` : (location?.address || 'Select a pickup location')}
                            </Text>
                        </View>

                        {isServiceable === false && (
                            <View style={styles.errorBanner}>
                                <Ionicons name="alert-circle" size={16} color="#e53935" />
                                <Text style={styles.errorBannerText}>{serviceMessage}</Text>
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.slotButton}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                setPickupModalVisible(true);
                            }}
                        >
                            <View style={styles.slotInfo}>
                                <Ionicons name="calendar-outline" size={16} color="#666" />
                                <Text style={styles.slotText}>
                                    {(!selectedPickupSlot || selectedPickupSlot === '0')
                                        ? 'Select Schedule'
                                        : `${DATE_SLOTS.find(d => d.id === selectedPickupDate)?.label}, ${dynamicPickupSlots.find(s => s.id.toString() === selectedPickupSlot)?.time || dynamicPickupSlots.find(s => s.id.toString() === selectedPickupSlot)?.time_window || TIME_SLOTS.find(s => s.id === selectedPickupSlot)?.time || 'Auto-allocated'}`}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={16} color="#ADB5BD" />
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* Delivery Preference */}
                <Animated.View entering={FadeInDown.delay(200)} style={styles.reviewCard}>
                    <View style={styles.cardHeader}>
                        <View style={styles.cardHeaderLeft}>
                            <View style={[styles.iconCircle, { backgroundColor: '#f0fff4' }]}>
                                <Ionicons name="car" size={18} color="#48bb78" />
                            </View>
                            <Text style={styles.cardHeaderTitle}>Delivery Mode</Text>
                        </View>
                    </View>

                    <View style={styles.deliveryToggleRow}>
                        <TouchableOpacity
                            style={[styles.deliveryOption, deliveryType === 'home' && styles.deliveryOptionActive]}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                setDeliveryType('home');
                            }}
                        >
                            <Ionicons name="home" size={20} color={deliveryType === 'home' ? "#fff" : "#666"} />
                            <Text style={[styles.deliveryOptionText, deliveryType === 'home' && styles.textWhite]}>Home</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.deliveryOption, deliveryType === 'store' && styles.deliveryOptionActive]}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                setDeliveryType('store');
                            }}
                        >
                            <Ionicons name="business" size={20} color={deliveryType === 'store' ? "#fff" : "#666"} />
                            <Text style={[styles.deliveryOptionText, deliveryType === 'store' && styles.textWhite]}>Store</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[styles.slotButton, { marginTop: 12 }]}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setDeliveryModalVisible(true);
                        }}
                    >
                        <View style={styles.slotInfo}>
                            <Ionicons name="time-outline" size={16} color="#666" />
                            <Text style={styles.slotText}>
                                {(!selectedDeliverySlot || selectedDeliverySlot === '0')
                                    ? 'Expected Delivery'
                                    : `${DATE_SLOTS.find(d => d.id === selectedDeliveryDate)?.label}, ${dynamicDeliverySlots.find(s => s.id.toString() === selectedDeliverySlot)?.time || dynamicDeliverySlots.find(s => s.id.toString() === selectedDeliverySlot)?.time_window || TIME_SLOTS.find(s => s.id === selectedDeliverySlot)?.time || 'Auto-allocated'}`}
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color="#ADB5BD" />
                    </TouchableOpacity>
                </Animated.View>

                {/* Delivery Speed Option */}
                {deliveryType === 'home' && (
                    <Animated.View entering={FadeInDown.delay(250)} style={styles.reviewCard}>
                        <View style={styles.cardHeader}>
                            <View style={styles.cardHeaderLeft}>
                                <View style={[styles.iconCircle, { backgroundColor: '#fff8e6' }]}>
                                    <Ionicons name="flash" size={18} color="#ffa000" />
                                </View>
                                <Text style={styles.cardHeaderTitle}>Delivery Speed</Text>
                            </View>
                        </View>
                        <View style={styles.deliveryToggleRow}>
                            <TouchableOpacity
                                style={[styles.deliveryOption, !isExpress && styles.deliveryOptionActive]}
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    setIsExpress(false);
                                }}
                            >
                                <Ionicons name="time-outline" size={20} color={!isExpress ? "#fff" : "#666"} />
                                <Text style={[styles.deliveryOptionText, !isExpress && styles.textWhite]}>Standard (₹30)</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.deliveryOption, isExpress && styles.deliveryOptionActive]}
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    setIsExpress(true);
                                }}
                            >
                                <Ionicons name="flash" size={20} color={isExpress ? "#fff" : "#666"} />
                                <Text style={[styles.deliveryOptionText, isExpress && styles.textWhite]}>Express (₹50)</Text>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                )}

                {/* Coupon Section */}
                <Animated.View entering={FadeInDown.delay(300)} style={styles.couponSection}>
                    <View style={styles.couponInputWrapper}>
                        <MaterialCommunityIcons name="ticket-percent-outline" size={24} color="#29b2fe" />
                        <TextInput
                            placeholder="Promo Code"
                            placeholderTextColor="#ADB5BD"
                            style={styles.couponInput}
                            value={couponCode}
                            onChangeText={setCouponCode}
                        />
                        <TouchableOpacity
                            style={styles.applyBtn}
                            onPress={() => handleApplyCouponFromCode(couponCode)}
                            disabled={isApplying}
                        >
                            {isApplying ? <ActivityIndicator size="small" color="#29b2fe" /> : <Text style={styles.applyBtnText}>Apply</Text>}
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity onPress={() => router.push({ pathname: '/coupons', params: { source } } as any)} style={styles.viewCouponsBtn}>
                        <Text style={styles.viewCouponsText}>View all offers</Text>
                        <Ionicons name="arrow-forward" size={12} color="#29b2fe" />
                    </TouchableOpacity>
                </Animated.View>

                {/* Membership Upgrade */}
                {!config?.is_member && upsellOffers.length > 0 && (
                    <Animated.View entering={FadeInDown.delay(400)} style={styles.membershipUpsell}>
                        <View style={styles.membershipIconWrap}>
                            <Ionicons name="diamond" size={24} color="#FFD700" />
                        </View>
                        <View style={styles.membershipInfo}>
                            <Text style={styles.membershipTitle}>Join Premium Member</Text>
                            <Text style={styles.membershipDesc}>Get free delivery & priority service</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.planScroller}>
                                {upsellOffers.map(plan => (
                                    <TouchableOpacity
                                        key={plan.id}
                                        style={[styles.planCard, selectedMembershipPlan?.id === plan.id && styles.planCardActive]}
                                        onPress={() => {
                                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                            setSelectedMembershipPlan(selectedMembershipPlan?.id === plan.id ? null : plan);
                                        }}
                                    >
                                        <Text style={[styles.planPrice, selectedMembershipPlan?.id === plan.id && styles.textWhite]}>₹{parseInt(plan.value)}</Text>
                                        <Text style={[styles.planDuration, selectedMembershipPlan?.id === plan.id && styles.textWhite]}>{plan.duration_months} Months</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </Animated.View>
                )}

                {/* Bill Details */}
                <Animated.View entering={FadeInDown.delay(500)} style={styles.billCard}>
                    <Text style={styles.billHeader}>Billing Details</Text>

                    {/* Savings Badge */}
                    {(appliedDiscount > 0 || expressFee === 0) && (
                        <View style={styles.savingsBadge}>
                            <Ionicons name="information-circle" size={16} color="#29b2fe" />
                            <Text style={styles.savingsText}>
                                You Saved ₹{appliedDiscount + (expressFee === 0 ? 0 : 0)} On This Order
                            </Text>
                        </View>
                    )}

                    <View style={styles.billRowsContainer}>
                        <View style={styles.billRow}>
                            <Text style={styles.billLabel}>Sub total</Text>
                            <Text style={styles.billValue}>₹{itemsTotal}</Text>
                        </View>

                        {appliedDiscount > 0 && (
                            <View style={styles.billRow}>
                                <Text style={styles.billLabel}>Coupon Discount</Text>
                                <Text style={[styles.billValue, { color: '#29b2fe' }]}>-₹{appliedDiscount}</Text>
                            </View>
                        )}

                        <View style={styles.billRow}>
                            <Text style={styles.billLabel}>{isExpress ? 'Express Delivery Charges' : 'Standard Delivery Charges'}</Text>
                            <Text style={styles.billValue}>₹{expressFee}</Text>
                        </View>

                    </View>

                    <View style={styles.finalAmountRow}>
                        <Text style={styles.finalAmountLabel}>TOTAL PAYABLE AMOUNT</Text>
                        <Text style={styles.finalAmountValue}>₹{finalTotal}</Text>
                    </View>
                </Animated.View>
                {/* Payment Methods */}
                <Animated.View entering={FadeInDown.delay(600)} style={styles.reviewCard}>
                    <Text style={[styles.cardHeaderTitle, { marginBottom: 16, marginLeft: 0 }]}>Select Payment Mode</Text>
                    <View style={styles.methodList}>
                        <TouchableOpacity
                            style={[styles.methodCard, selectedPaymentMethod === 'cod' && styles.methodCardActive]}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                setSelectedPaymentMethod('cod');
                            }}
                        >
                            <View style={styles.methodIconBox}>
                                <Ionicons name="cash-outline" size={24} color={selectedPaymentMethod === 'cod' ? "#29b2fe" : "#ADB5BD"} />
                            </View>
                            <Text style={[styles.methodName, selectedPaymentMethod === 'cod' && styles.methodNameActive]}>Cash on Collection</Text>
                            <View style={[styles.customRadio, selectedPaymentMethod === 'cod' && styles.customRadioActive]}>
                                {selectedPaymentMethod === 'cod' && <View style={styles.radioDot} />}
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.methodCard, selectedPaymentMethod === 'online' && styles.methodCardActive]}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                setSelectedPaymentMethod('online');
                            }}
                        >
                            <View style={styles.methodIconBox}>
                                <Ionicons name="card-outline" size={24} color={selectedPaymentMethod === 'online' ? "#29b2fe" : "#ADB5BD"} />
                            </View>
                            <Text style={[styles.methodName, selectedPaymentMethod === 'online' && styles.methodNameActive]}>Online Payment</Text>
                            <View style={[styles.customRadio, selectedPaymentMethod === 'online' && styles.customRadioActive]}>
                                {selectedPaymentMethod === 'online' && <View style={styles.radioDot} />}
                            </View>
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                <View style={{ height: 120 }} />
            </ScrollView>
            {/* Sticky Order Button */}
            <View style={styles.stickyFooter}>
                <View style={styles.footerPricing}>
                    <Text style={styles.footerTotalLabel}>Final Amount</Text>
                    <Text style={styles.footerTotalPrice}>₹{finalTotal}</Text>
                </View>
                <TouchableOpacity
                    style={[
                        styles.placeOrderBtn,
                        (isPlacingOrder || isServiceable !== true || isVerifying) && {
                            opacity: 0.7,
                            backgroundColor: isServiceable === false ? '#999' : '#1e88e5'
                        }
                    ]}
                    disabled={isPlacingOrder || isServiceable !== true || isVerifying}
                    onPress={handleConfirmOrder}
                >
                    {isPlacingOrder || isVerifying ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Text style={styles.placeOrderText}>
                                {isServiceable === false ? 'Unserviceable Area' : 'Place Order'}
                            </Text>
                            <Ionicons name={isServiceable === false ? "alert-circle" : "shield-checkmark"} size={20} color="#fff" />
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* Modals preserved from original */}
            <Modal visible={pickupModalVisible} transparent animationType="slide" onRequestClose={() => setPickupModalVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Choose Pickup Slot</Text>
                            <TouchableOpacity onPress={() => setPickupModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#999" />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.modalSub}>Select Date</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modalRow}>
                            {DATE_SLOTS.map(d => (
                                <TouchableOpacity
                                    key={d.id}
                                    style={[styles.dateBtn, selectedPickupDate === d.id && styles.dateBtnActive]}
                                    onPress={() => setSelectedPickupDate(d.id)}
                                >
                                    <Text style={[styles.dateBtnTxt, selectedPickupDate === d.id && styles.textWhite]}>{d.label}</Text>
                                    <Text style={[styles.dateBtnSub, selectedPickupDate === d.id && styles.textWhite]}>{d.sub}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                        <Text style={styles.modalSub}>Select Time Range</Text>
                        <View style={styles.timeGrid}>
                            {isLoadingSlots ? (
                                <ActivityIndicator color="#29b2fe" style={{ marginVertical: 20 }} />
                            ) : (dynamicPickupSlots.length > 0 ? dynamicPickupSlots : TIME_SLOTS).map((s: any) => (
                                <TouchableOpacity
                                    key={s.id}
                                    style={[styles.timeBtn, selectedPickupSlot === s.id.toString() && styles.timeBtnActive]}
                                    onPress={() => setSelectedPickupSlot(s.id.toString())}
                                >
                                    <Text style={[styles.timeBtnTxt, selectedPickupSlot === s.id.toString() && styles.textWhite]}>{s.time || s.label || s.time_window}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <TouchableOpacity style={styles.confirmModalBtn} onPress={() => setPickupModalVisible(false)}>
                            <Text style={styles.confirmModalTxt}>Confirm Slot</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal visible={deliveryModalVisible} transparent animationType="slide" onRequestClose={() => setDeliveryModalVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Choose Delivery Slot</Text>
                            <TouchableOpacity onPress={() => setDeliveryModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#999" />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.modalSub}>Select Date</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modalRow}>
                            {DATE_SLOTS.map(d => (
                                <TouchableOpacity
                                    key={d.id}
                                    style={[styles.dateBtn, selectedDeliveryDate === d.id && styles.dateBtnActive]}
                                    onPress={() => setSelectedDeliveryDate(d.id)}
                                >
                                    <Text style={[styles.dateBtnTxt, selectedDeliveryDate === d.id && styles.textWhite]}>{d.label}</Text>
                                    <Text style={[styles.dateBtnSub, selectedDeliveryDate === d.id && styles.textWhite]}>{d.sub}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                        <Text style={styles.modalSub}>Select Time Range</Text>
                        <View style={styles.timeGrid}>
                            {isLoadingSlots ? (
                                <ActivityIndicator color="#29b2fe" style={{ marginVertical: 20 }} />
                            ) : (dynamicDeliverySlots.length > 0 ? dynamicDeliverySlots : TIME_SLOTS).map((s: any) => (
                                <TouchableOpacity
                                    key={s.id}
                                    style={[styles.timeBtn, selectedDeliverySlot === s.id.toString() && styles.timeBtnActive]}
                                    onPress={() => setSelectedDeliverySlot(s.id.toString())}
                                >
                                    <Text style={[styles.timeBtnTxt, selectedDeliverySlot === s.id.toString() && styles.textWhite]}>{s.time || s.label || s.time_window}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <TouchableOpacity style={styles.confirmModalBtn} onPress={() => setDeliveryModalVisible(false)}>
                            <Text style={styles.confirmModalTxt}>Confirm Slot</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FAFCFF' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#fff' },
    backButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center' },
    headerTitleContainer: { alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: '800', color: '#1e88e5' },
    headerSubtitle: { fontSize: 12, color: '#ADB5BD', fontWeight: '500' },
    scrollContent: { padding: 20 },
    reviewCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#f0f0f0' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    iconCircle: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#eff8ff', justifyContent: 'center', alignItems: 'center' },
    cardHeaderTitle: { fontSize: 15, fontWeight: '800', color: '#1e88e5' },
    editBtnText: { fontSize: 13, color: '#29b2fe', fontWeight: '700' },
    cardBody: { marginTop: 4 },
    addressDisplay: { marginBottom: 16 },
    addressLabel: { fontSize: 11, color: '#ADB5BD', fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
    addressValue: { fontSize: 14, color: '#212529', fontWeight: '600', lineHeight: 20 },
    errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff5f5', padding: 12, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#fed7d7' },
    errorBannerText: { fontSize: 13, color: '#e53935', fontWeight: '600', flex: 1 },
    slotButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8f9fa', padding: 14, borderRadius: 16 },
    slotInfo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    slotText: { fontSize: 13, color: '#444', fontWeight: '700' },
    deliveryToggleRow: { flexDirection: 'row', gap: 12 },
    deliveryOption: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, borderRadius: 14, backgroundColor: '#f5f6f7' },
    deliveryOptionActive: { backgroundColor: '#29b2fe' },
    deliveryOptionText: { fontSize: 14, fontWeight: '700', color: '#666' },
    textWhite: { color: '#fff' },
    couponSection: { backgroundColor: '#fff', borderRadius: 24, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#f0f0f0' },
    couponInputWrapper: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, height: 52, backgroundColor: '#f8f9fa', borderRadius: 16 },
    couponInput: { flex: 1, fontSize: 14, fontWeight: '600', color: '#212529' },
    applyBtn: { paddingHorizontal: 16 },
    applyBtnText: { color: '#29b2fe', fontWeight: '800', fontSize: 14 },
    viewCouponsBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, marginLeft: 4 },
    viewCouponsText: { fontSize: 12, color: '#29b2fe', fontWeight: '700' },
    membershipUpsell: { backgroundColor: '#29b2fe', borderRadius: 24, padding: 20, marginBottom: 16, flexDirection: 'row', gap: 14 },
    membershipIconWrap: { width: 44, height: 44, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    membershipInfo: { flex: 1 },
    membershipTitle: { fontSize: 15, fontWeight: '800', color: '#fff', marginBottom: 4 },
    membershipDesc: { fontSize: 11, color: '#f0faff', marginBottom: 12 },
    planScroller: { flexDirection: 'row' },
    planCard: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', marginRight: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
    planCardActive: { backgroundColor: '#fff', borderColor: '#fff' },
    planPrice: { fontSize: 14, fontWeight: '800', color: '#fff' },
    planDuration: { fontSize: 9, color: '#f0faff', fontWeight: '600', textTransform: 'uppercase' },
    billCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#f0f0f0' },
    billHeader: { fontSize: 13, fontWeight: '800', color: '#ADB5BD', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 20 },
    savingsBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#eef8ff', padding: 12, borderRadius: 12, marginBottom: 20, gap: 8 },
    savingsText: { fontSize: 13, color: '#29b2fe', fontWeight: '700' },
    billRowsContainer: { marginBottom: 10 },
    billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    billLabel: { fontSize: 14, color: '#212529', fontWeight: '500' },
    billValue: { fontSize: 14, color: '#212529', fontWeight: '700' },
    finalAmountRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#29b2fe',
        padding: 20,
        borderRadius: 20,
        marginTop: 10
    },
    finalAmountLabel: { fontSize: 12, fontWeight: '800', color: '#fff', opacity: 0.9 },
    finalAmountValue: { fontSize: 22, fontWeight: '900', color: '#fff' },
    methodList: { gap: 10 },
    methodCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 18, borderBottomWidth: 1, borderColor: '#f5f5f5', backgroundColor: '#fcfdfe', gap: 12 },
    methodCardActive: { backgroundColor: '#f0faff', borderColor: '#d0e9ff' },
    methodIconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#f0f0f0' },
    methodName: { flex: 1, fontSize: 14, color: '#666', fontWeight: '600' },
    methodNameActive: { color: '#1e88e5', fontWeight: '700' },
    customRadio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#eee', justifyContent: 'center', alignItems: 'center' },
    customRadioActive: { borderColor: '#29b2fe' },
    radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#29b2fe' },
    stickyFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 20, paddingBottom: 34, flexDirection: 'row', alignItems: 'center', gap: 16, borderTopWidth: 1, borderTopColor: '#f5f5f5', shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 10 },
    footerPricing: { flex: 1 },
    footerTotalLabel: { fontSize: 11, color: '#ADB5BD', fontWeight: '700', textTransform: 'uppercase' },
    footerTotalPrice: { fontSize: 24, fontWeight: '900', color: '#29b2fe' },
    placeOrderBtn: { flex: 1.5, height: 56, backgroundColor: '#1e88e5', borderRadius: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, shadowColor: '#1e88e5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
    placeOrderText: { color: '#fff', fontSize: 15, fontWeight: '800' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
    modalSheet: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, minHeight: 450 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
    modalTitle: { fontSize: 20, fontWeight: '800', color: '#1e88e5' },
    modalSub: { fontSize: 14, fontWeight: '700', color: '#666', marginBottom: 12 },
    modalRow: { marginBottom: 20 },
    dateBtn: { width: 80, height: 90, borderRadius: 20, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center', marginRight: 12, borderWidth: 1.5, borderColor: '#f0f0f0' },
    dateBtnActive: { backgroundColor: '#29b2fe', borderColor: '#29b2fe' },
    dateBtnTxt: { fontSize: 16, fontWeight: '800', color: '#212529' },
    dateBtnSub: { fontSize: 11, color: '#ADB5BD', fontWeight: '600', marginTop: 4 },
    timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
    timeBtn: { width: (Dimensions.get('window').width - 68) / 2, paddingVertical: 14, borderRadius: 16, backgroundColor: '#f8f9fa', alignItems: 'center', borderWidth: 1.5, borderColor: '#f0f0f0' },
    timeBtnActive: { backgroundColor: '#29b2fe', borderColor: '#29b2fe' },
    timeBtnTxt: { fontSize: 13, color: '#666', fontWeight: '700' },
    confirmModalBtn: { backgroundColor: '#1e88e5', height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    confirmModalTxt: { color: '#fff', fontSize: 16, fontWeight: '800' }
});

