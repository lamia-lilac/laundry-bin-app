import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Dimensions, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { locationStore } from '../../services/locationStore';
import { userStore } from '../../services/userStore';

const { width, height } = Dimensions.get('window');

const SERVICES = [
  { id: '1', title: 'Laundry', subtitle: 'Service', image: require('../../assets/images/laundry.png'), route: '/laundry-items' },
  { id: '2', title: 'Dry', subtitle: 'Cleaning', image: require('../../assets/images/dry.png'), route: '/dry-cleaning' },
  { id: '3', title: 'Household', subtitle: 'Cleaning', image: require('../../assets/images/house.png'), route: '/household-cleaning' },
  { id: '4', title: 'Footwear', subtitle: 'Cleaning', image: require('../../assets/images/shoe.png'), route: '/shoe-cleaning' },
  { id: '5', title: 'Premium', subtitle: 'Service', image: require('../../assets/images/premium.png'), route: '/premium-service', fullWidth: true },
];

const MENU_ITEMS = [
  { id: '1', title: 'Profile', icon: 'person-outline', color: '#333' },
  { id: '2', title: 'Booking History', icon: 'calendar-outline', color: '#333' },
  { id: '3', title: 'Locations', icon: 'location-outline', color: '#333' },
  { id: '4', title: 'Contact & Support', icon: 'call-outline', color: '#333' },
  { id: '5', title: 'Report Issue', icon: 'help-circle-outline', color: '#333' },
  { id: '6', title: 'Privacy Policy', icon: 'shield-checkmark-outline', color: '#333' },
  { id: '7', title: 'Terms & Condition', icon: 'document-text-outline', color: '#333' },
  { id: '8', title: 'FAQ', icon: 'chatbubble-ellipses-outline', color: '#333' },
  { id: '9', title: 'Delete Account', icon: 'trash-outline', color: '#ff4d4d' },
  { id: '10', title: 'Log Out', icon: 'log-out-outline', color: '#ff4d4d' },
];

export default function HomeScreen() {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [supportModalVisible, setSupportModalVisible] = useState(false);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(userStore.getUser());
  const [currentLocation, setCurrentLocation] = useState(locationStore.getPickedLocation());
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  useEffect(() => {
    const unsubscribeUser = userStore.subscribe((u) => setUser(u));
    const unsubscribeLocation = locationStore.subscribe((loc) => setCurrentLocation(loc));
    return () => {
      unsubscribeUser();
      unsubscribeLocation();
    };
  }, []);

  const handleWhatsApp = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Linking.openURL('https://wa.me/919778309903');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>

        {/* Simple Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setDrawerOpen(true)}>
            <Ionicons name="filter-outline" size={28} color="#000" style={{ transform: [{ rotate: '90deg' }] }} />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={() => setSearchModalVisible(true)} style={styles.headerIconButton}>
              <Ionicons name="search-outline" size={24} color="#000" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Greetings Section */}
        <View style={styles.greetContainer}>
          <Text style={styles.helloText}>Hello 👋</Text>
          <Text style={styles.nameText}>{user?.name || 'User'}</Text>
          <TouchableOpacity style={styles.locationLink} onPress={() => router.push('/locations' as any)}>
            <Ionicons name="location-sharp" size={16} color="#000" />
            <Text style={styles.locationText} numberOfLines={1}>
              {currentLocation ? (currentLocation.address.split(',').pop()?.trim() || currentLocation.address) : 'Location'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Promo Banner Carousel */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.promoCarousel}
          pagingEnabled
        >
          <TouchableOpacity
            style={[styles.promoCard, { paddingHorizontal: 0, paddingVertical: 0, backgroundColor: '#29b2fe' }]}
            onPress={() => router.push('/laundry-items' as any)}
            activeOpacity={0.9}
          >
            <Image
              source={require('../../assets/images/Frame 22610.png')}
              style={{ width: '100%', height: '100%' }}
              resizeMode="stretch"
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.promoCard, { backgroundColor: '#29b2fe' }]}
            onPress={() => router.push('/explore-offers' as any)}
            activeOpacity={0.9}
          >
            <View style={styles.promoTexts}>
              <Text style={[styles.promoLabel, { color: 'rgba(255,255,255,0.8)' }]}>Join Premium</Text>
              <Text style={styles.promoTitle}>MEMBERSHIP</Text>
              <Text style={styles.promoDesc}>Get Free Deliveries & More</Text>
              <View style={{ marginTop: 12, backgroundColor: '#fff', paddingHorizontal: 15, paddingVertical: 6, borderRadius: 20, alignSelf: 'flex-start' }}>
                <Text style={{ color: '#29b2fe', fontSize: 11, fontWeight: '900' }}>EXPLORE PLANS</Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name="diamond"
              size={130}
              color="rgba(255,255,255,0.2)"
              style={{ position: 'absolute', right: -20, bottom: -20 }}
            />
          </TouchableOpacity>
        </ScrollView>

        {/* Services Section */}
        <View style={styles.sectionTitleContent}>
          <Text style={styles.sectionTitle}>Explore Our Services</Text>
        </View>

        <View style={styles.servicesGrid}>
          {SERVICES.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.serviceCard, item.fullWidth && styles.fullWidthCard]}
              onPress={() => router.push(item.route as any)}
            >
              <View style={styles.serviceText}>
                <Text style={styles.serviceTitle}>{item.title}</Text>
                <Text style={styles.serviceSubtitle}>{item.subtitle}</Text>
              </View>
              <Image source={item.image} style={styles.serviceImg} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating WhatsApp FAB */}
      <TouchableOpacity style={styles.whatsappFab} onPress={handleWhatsApp}>
        <Ionicons name="logo-whatsapp" size={32} color="#fff" />
      </TouchableOpacity>

      {/* Drawer & Search Modals (Remaining existing logic) */}
      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <TouchableOpacity style={styles.drawerOverlay} activeOpacity={1} onPress={() => setDrawerOpen(false)}>
          <View style={styles.drawerCard}>
            <SafeAreaView style={styles.drawerContentInner}>
              <View style={styles.drawerProfileHeader}>
                <View style={styles.drawerAvatar}>
                  {user?.profile_image || user?.avatar ? (
                    <Image source={{ uri: user.profile_image || user.avatar }} style={styles.drawerAvatarImg} />
                  ) : (
                    <Text style={styles.avatarInitial}>{user?.name ? user.name.charAt(0).toUpperCase() : 'U'}</Text>
                  )}
                </View>
                <View style={styles.drawerProfileText}>
                  <Text style={styles.drawerWelcome}>Welcome</Text>
                  <Text style={styles.drawerUserName}>{user?.name || 'User'}</Text>
                </View>
              </View>

              <View style={styles.drawerMenuBody}>
                <ScrollView showsVerticalScrollIndicator={false}>
                  {MENU_ITEMS.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.menuItemEnhanced}
                      onPress={() => {
                        setDrawerOpen(false);
                        if (item.title === 'Booking History') router.push('/orders' as any);
                        else if (item.title === 'Memberships') router.push('/explore-offers' as any);
                        else if (item.title === 'FAQ') router.push('/faq' as any);
                        else if (item.title === 'Profile') router.push('/(tabs)/profile' as any);
                        else if (item.title === 'Locations') router.push('/locations' as any);
                        else if (item.title === 'Delete Account') router.push('/delete-account' as any);
                        else if (item.title === 'Log Out') {
                          setLogoutModalVisible(true);
                        }
                        else if (item.title === 'Privacy Policy') router.push('/privacy-policy' as any);
                        else if (item.title === 'Terms & Condition') router.push('/terms-and-conditions' as any);
                        else if (item.title === 'Contact & Support') router.push('/contact-support' as any);
                        else if (item.title === 'Report Issue') router.push('/report-issue' as any);
                      }}
                    >
                      <Ionicons name={item.icon as any} size={20} color={item.id === '11' || item.id === '10' ? item.color : '#1e88e5'} style={{ marginRight: 16 }} />
                      <Text style={[styles.menuItemTitle, { color: item.id === '11' || item.id === '10' ? item.color : '#444' }]}>{item.title}</Text>
                      <Ionicons name="chevron-forward" size={14} color="#ADB5BD" style={{ marginLeft: 'auto' }} />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </SafeAreaView>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={searchModalVisible} transparent animationType="fade" onRequestClose={() => setSearchModalVisible(false)}>
        <View style={styles.searchModalOverlay}>
          <SafeAreaView style={styles.searchSafeArea}>
            <View style={styles.searchHeader}>
              <View style={styles.searchBarWrapper}>
                <Ionicons name="search" size={20} color="#ADB5BD" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search services..."
                  autoFocus
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
              <TouchableOpacity onPress={() => setSearchModalVisible(false)}>
                <Text style={styles.searchCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.searchResultsList}>
              {searchQuery.length > 0 && SERVICES.filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase())).map(s => (
                <TouchableOpacity key={s.id} style={styles.searchResultItem} onPress={() => { setSearchModalVisible(false); router.push(s.route as any) }}>
                  <Text>{s.title}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>

      <Modal
        visible={logoutModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.logoutOverlay}
          activeOpacity={1}
          onPress={() => setLogoutModalVisible(false)}
        >
          <View style={styles.logoutPopup}>
            <Text style={styles.logoutTitle}>Are you logging out?</Text>
            <Text style={styles.logoutSubtitle}>Are You Sure Do You Want To{"\n"}Logout The App</Text>

            <View style={styles.logoutBtnRow}>
              <TouchableOpacity
                style={styles.logoutCancelBtn}
                onPress={() => setLogoutModalVisible(false)}
              >
                <Text style={styles.logoutCancelTxt}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.logoutConfirmBtn}
                onPress={() => {
                  setLogoutModalVisible(false);
                  locationStore.clear();
                  userStore.clear();
                  router.replace('/registration' as any);
                }}
              >
                <Text style={styles.logoutConfirmTxt}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fcfdfe' },
  container: { paddingBottom: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 10,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  headerIconButton: { padding: 5 },
  notifButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#29b2fe',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  greetContainer: { paddingHorizontal: 25, marginBottom: 20 },
  helloText: { fontSize: 13, color: '#888', fontWeight: '500', marginBottom: 4 },
  nameText: { fontSize: 24, fontWeight: '900', color: '#000', marginBottom: 10 },
  locationLink: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { fontSize: 12, color: '#666', fontWeight: '500' },
  promoCarousel: { paddingLeft: 20, paddingRight: 20, gap: 12, marginBottom: 25 },
  promoCard: {
    width: width * 0.82,
    height: 160,
    backgroundColor: '#29b2fe',
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  promoTexts: { flex: 1 },
  promoLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '700', marginBottom: 6 },
  promoTitle: { color: '#fff', fontSize: 28, fontWeight: '900', marginBottom: 4 },
  promoDesc: { color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' },
  promoImage: { width: 100, height: 120, resizeMode: 'contain', position: 'absolute', right: 10 },
  sectionTitleContent: { paddingHorizontal: 25, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#444' },
  servicesGrid: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  serviceCard: {
    width: (width - 52) / 2,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 18,
    height: 160,
    borderWidth: 1,
    borderColor: '#f5f7f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  fullWidthCard: { width: width - 40 },
  serviceText: { marginBottom: 10 },
  serviceTitle: { fontSize: 15, fontWeight: '900', color: '#000', marginBottom: 2 },
  serviceSubtitle: { fontSize: 11, color: '#999', fontWeight: '500' },
  serviceImg: {
    width: '90%',
    height: 75,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginTop: 'auto',
  },
  whatsappFab: {
    position: 'absolute',
    bottom: 25,
    right: 25,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  drawerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  drawerCard: { width: width * 0.8, height: '100%', backgroundColor: '#fff', borderTopRightRadius: 30, borderBottomRightRadius: 30 },
  drawerContentInner: { flex: 1 },
  drawerProfileHeader: { padding: 30, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', flexDirection: 'row', alignItems: 'center', gap: 15 },
  drawerAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#29b2fe', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  drawerAvatarImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  avatarInitial: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  drawerProfileText: { flex: 1 },
  drawerWelcome: { fontSize: 11, color: '#999', fontWeight: '700' },
  drawerUserName: { fontSize: 17, fontWeight: '900', color: '#111' },
  drawerMenuBody: { padding: 20, flex: 1 },
  menuItemEnhanced: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f9f9f9' },
  menuItemTitle: { fontSize: 14, fontWeight: '600' },
  searchModalOverlay: { flex: 1, backgroundColor: '#fff' },
  searchSafeArea: { flex: 1 },
  searchHeader: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  searchBarWrapper: { flex: 1, height: 44, backgroundColor: '#f5f5f5', borderRadius: 12, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, gap: 10 },
  searchInput: { flex: 1, fontSize: 15 },
  searchCancelText: { color: '#29b2fe', fontWeight: '700' },
  searchResultsList: { paddingHorizontal: 20 },
  searchResultItem: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f1f4f9' },
  logoutOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  logoutPopup: { backgroundColor: '#fff', borderRadius: 28, padding: 30, width: '100%', alignItems: 'center', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 },
  logoutTitle: { fontSize: 18, fontWeight: '800', color: '#333', marginBottom: 10, textAlign: 'center' },
  logoutSubtitle: { fontSize: 13, color: '#999', textAlign: 'center', lineHeight: 20, marginBottom: 30, fontWeight: '500' },
  logoutBtnRow: { flexDirection: 'row', gap: 12, justifyContent: 'center', width: '100%' },
  logoutCancelBtn: { flex: 1, height: 54, borderRadius: 16, borderWidth: 1.5, borderColor: '#FF5252', justifyContent: 'center', alignItems: 'center' },
  logoutCancelTxt: { color: '#FF5252', fontSize: 15, fontWeight: '800' },
  logoutConfirmBtn: { flex: 1, height: 54, borderRadius: 16, backgroundColor: '#FF5252', justifyContent: 'center', alignItems: 'center', shadowColor: '#FF5252', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
  logoutConfirmTxt: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
