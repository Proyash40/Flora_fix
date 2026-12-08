import { Feather, Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ImageBackground, KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const BG_IMAGE_URL = 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=1000&auto=format&fit=crop';

const MOCK_PRODUCTS = [
  { id: '1', name: 'Monstera Deliciosa', category: 'Indoor', price: '₹450', rating: 4.8, image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=400&auto=format&fit=crop' },
  { id: '2', name: 'Snake Plant', category: 'Indoor', price: '₹250', rating: 4.9, image: 'https://images.unsplash.com/photo-1593482892290-f54927ae1b7e?q=80&w=400&auto=format&fit=crop' },
  { id: '3', name: 'Copper Fungicide', category: 'Solutions', price: '₹899', rating: 4.5, image: 'https://images.unsplash.com/photo-1584479898061-15742e14f50d?q=80&w=400&auto=format&fit=crop' },
  { id: '4', name: 'Neem Oil Extract', category: 'Solutions', price: '₹350', rating: 4.7, image: 'https://images.unsplash.com/photo-1608522336848-d01dfce200a1?q=80&w=400&auto=format&fit=crop' },
];

const MOCK_SHOPS = [
  { id: 's1', name: 'Green Thumb Nursery', distance: '1.2 km', rating: 4.8, address: 'Kalyani Expy' },
  { id: 's2', name: 'City Botanicals', distance: '2.5 km', rating: 4.5, address: 'Halishahar Station Rd' },
];

const MOCK_DISEASES = { "fungal_infection": { name: "Powdery Mildew", confidence: 0.94, description: "A common fungus that looks like white powder on leaves.", solution: "Copper Fungicide" } };

const MOCK_SELLER_INVENTORY = [
  { id: 'i1', name: 'Monstera Deliciosa', stock: 12, price: '₹450' },
  { id: 'i2', name: 'Neem Oil 250ml', stock: 5, price: '₹150' },
  { id: 'i3', name: 'Ceramic Pot (Medium)', stock: 0, price: '₹300' },
];

const MOCK_LOCAL_DEMANDS = [
  { id: 'd1', name: 'Copper Fungicide', searches: 34, trend: 'High' },
  { id: 'd2', name: 'Snake Plant', searches: 18, trend: 'Medium' },
];

export default function App() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

  const [authStage, setAuthStage] = useState<'welcome' | 'auth' | 'app'>('welcome');
  const [activeRole, setActiveRole] = useState<'user' | 'seller'>('user');
  
  const [activeTab, setActiveTab] = useState<'home' | 'scan' | 'my_plants' | 'profile'>('home');
  const [subView, setSubView] = useState<'none' | 'shops' | 'compare'>('none');
  const [activeSellerTab, setActiveSellerTab] = useState<'dashboard' | 'inventory' | 'profile'>('dashboard');

  const [isLoginMode, setIsLoginMode] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [searchText, setSearchText] = useState('');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [camera, setCamera] = useState<any>(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      }
    })();
  }, []);

  const handleAuth = () => {
    if (isLoginMode && (!email || !password)) return Alert.alert('Error', 'Enter details.');
    if (!isLoginMode && (!fullName || !email || !password)) return Alert.alert('Error', 'Fill all fields.');
    setAuthStage('app');
  };

  const handleLogout = () => {
    setAuthStage('welcome');
    setEmail(''); setPassword(''); setFullName(''); setActiveTab('home'); setSubView('none'); setActiveSellerTab('dashboard');
  };

  const takePhoto = async () => {
    if (camera) {
      setIsProcessingPhoto(true);
      setTimeout(() => {
        setIsProcessingPhoto(false);
        setScanResult(MOCK_DISEASES.fungal_infection);
      }, 1500);
    }
  };

  // ==========================================
  // SHARED UI COMPONENTS (With Interactive Demos)
  // ==========================================
  const renderTopBar = (title: string, showLocation: boolean = true) => (
    <View style={styles.topBar}>
      <View>
        <Text style={styles.brandName}>{title}</Text>
        {showLocation && (
          <Text style={styles.locationText}>
            <Ionicons name="location" size={12} color="#348C59" /> {location ? "Halishahar, WB" : "Locating..."}
          </Text>
        )}
      </View>
      
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        {/* INTERACTIVE WALLET DEMO */}
        <TouchableOpacity 
          style={styles.walletBadge} 
          onPress={() => Alert.alert("FloraCoins Wallet", "Balance: 150 Coins\n\nEarn more by scanning plants or reviewing local shops. Use them for PRO discounts!")}
        >
          <Ionicons name="leaf" size={16} color="#fff" />
          <Text style={styles.walletText}>150</Text>
        </TouchableOpacity>

        {/* INTERACTIVE NOTIFICATION DEMO */}
        <TouchableOpacity 
          style={styles.cartIcon} 
          onPress={() => Alert.alert("Notifications", "🌿 Your Monstera needs water today.\n\n🏪 Green Thumb Nursery restocked Copper Fungicide!")}
        >
          <Feather name="bell" size={22} color="#0B2B1B" />
          <View style={styles.cartDot} />
        </TouchableOpacity>
      </View>
    </View>
  );

  // ==========================================
  // SELLER APP RENDERERS
  // ==========================================
  const renderSellerDashboard = () => (
    <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>
      {renderTopBar('Partner Hub', false)}
      <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25, marginTop: 10}}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>₹12.4k</Text>
          <Text style={styles.statLabel}>Revenue (Month)</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>48</Text>
          <Text style={styles.statLabel}>App Sales</Text>
        </View>
      </View>
      <Text style={styles.sectionTitle}>Local Demands <Text style={{color: '#8E44AD', fontSize: 14}}>PRO</Text></Text>
      <Text style={{color: '#6B8E7B', marginBottom: 15, marginTop: -10}}>Top items searched near you in the last 7 days.</Text>
      {MOCK_LOCAL_DEMANDS.map(item => (
        <View key={item.id} style={styles.listCard}>
          <View style={styles.demandIconBg}><Ionicons name="trending-up" size={20} color="#fff" /></View>
          <View style={{flex: 1, marginLeft: 15}}>
            <Text style={styles.shopName}>{item.name}</Text>
            <Text style={styles.shopSub}>{item.searches} local searches</Text>
          </View>
          <TouchableOpacity style={styles.outlineBtn}><Text style={styles.outlineBtnText}>Stock It</Text></TouchableOpacity>
        </View>
      ))}
      <View style={{height: 120}} />
    </ScrollView>
  );

  const renderSellerInventory = () => (
    <View style={{flex: 1}}>
      {renderTopBar('Inventory', false)}
      <View style={styles.searchContainer}>
          <Feather name="search" size={20} color="#6B8E7B" />
          <TextInput style={styles.searchInput} placeholder="Search your products..." placeholderTextColor="#6B8E7B" />
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {MOCK_SELLER_INVENTORY.map(item => (
          <View key={item.id} style={styles.listCard}>
            <View style={{flex: 1}}>
              <Text style={styles.shopName}>{item.name}</Text>
              <Text style={styles.productPrice}>{item.price}</Text>
              {item.stock > 0 
                ? <Text style={{color: '#348C59', fontSize: 12, marginTop: 5, fontWeight: 'bold'}}>In Stock: {item.stock}</Text>
                : <Text style={{color: '#E74C3C', fontSize: 12, marginTop: 5, fontWeight: 'bold'}}>Out of Stock</Text>
              }
            </View>
            <TouchableOpacity style={styles.outlineBtn}><Text style={styles.outlineBtnText}>Edit</Text></TouchableOpacity>
          </View>
        ))}
        <View style={{height: 120}} />
      </ScrollView>
      <TouchableOpacity style={styles.fab}><Ionicons name="add" size={30} color="#fff" /></TouchableOpacity>
    </View>
  );

  const renderSellerProfile = () => (
    <View style={{flex: 1, alignItems: 'center', paddingTop: 20}}>
      {renderTopBar('Store Profile', false)}
      <View style={styles.profileAvatar}><Ionicons name="storefront" size={50} color="#fff"/></View>
      <Text style={[styles.brandName, {marginTop: 15}]}>{fullName || 'My Plant Store'}</Text>
      <Text style={styles.shopSub}>Halishahar, West Bengal</Text>
      <View style={[styles.listCard, {width: '100%', marginTop: 30}]}>
        <Text style={styles.shopName}>FloraFix PARTNER</Text>
        <Text style={styles.shopSub}>Pro Analytics Active</Text>
      </View>
      <TouchableOpacity style={[styles.outlineBtn, {marginTop: 30, borderColor: '#E74C3C', width: '100%', alignItems: 'center'}]} onPress={handleLogout}>
        <Text style={[styles.outlineBtnText, {color: '#E74C3C'}]}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );

  // ==========================================
  // CUSTOMER APP RENDERERS
  // ==========================================
  const searchResults = searchText.length > 0 ? MOCK_PRODUCTS.filter(p => p.name.toLowerCase().includes(searchText.toLowerCase())) : [];

  const renderActiveSearch = () => {
    if (searchText.length === 0) return null;
    return (
      <View style={styles.searchResultsContainer}>
        {searchResults.length > 0 ? searchResults.map(item => (
          <TouchableOpacity key={item.id} style={styles.searchResultItem}>
            <Image source={{ uri: item.image }} style={styles.searchResultImage} />
            <View>
              <Text style={styles.searchResultName}>{item.name}</Text>
              <Text style={styles.searchResultCat}>{item.category}</Text>
            </View>
          </TouchableOpacity>
        )) : (
          <Text style={{padding: 15, color: '#888'}}>No results found</Text>
        )}
      </View>
    );
  };

  const renderHomeTab = () => {
    if (subView === 'shops') return (
      <View style={{flex: 1}}>
        <View style={[styles.topBar, {marginBottom: 10}]}>
          <TouchableOpacity onPress={() => setSubView('none')}><Ionicons name="arrow-back" size={24} color="#0B2B1B" /></TouchableOpacity>
          <Text style={styles.brandName}>Nearby Shops</Text>
          <View style={{width: 24}}/>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          {MOCK_SHOPS.map(shop => (
            <View key={shop.id} style={styles.listCard}>
              <View style={{flex: 1}}>
                <Text style={styles.shopName}>{shop.name}</Text>
                <Text style={styles.shopSub}>{shop.address} • {shop.distance}</Text>
                <Text style={styles.shopSub}>⭐ {shop.rating}</Text>
              </View>
              <TouchableOpacity style={styles.outlineBtn}><Text style={styles.outlineBtnText}>View</Text></TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>
    );

    if (subView === 'compare') return (
      <View style={{flex: 1}}>
        <View style={[styles.topBar, {marginBottom: 10}]}>
          <TouchableOpacity onPress={() => setSubView('none')}><Ionicons name="arrow-back" size={24} color="#0B2B1B" /></TouchableOpacity>
          <Text style={styles.brandName}>Price Compare</Text>
          <View style={{width: 24}}/>
        </View>
        <View style={styles.searchContainer}>
            <Feather name="search" size={20} color="#6B8E7B" />
            <TextInput style={styles.searchInput} placeholder="Search product to compare..." placeholderTextColor="#6B8E7B" />
        </View>
        <Text style={styles.sectionTitle}>Showing: Copper Fungicide</Text>
        <View style={styles.listCard}>
          <View style={{flex: 1}}>
            <Text style={styles.shopName}>Amazon India</Text>
            <Text style={styles.shopSub}>Delivery by Tomorrow</Text>
            <Text style={styles.productPrice}>₹899</Text>
          </View>
          <TouchableOpacity style={styles.outlineBtn}><Text style={styles.outlineBtnText}>Buy Online</Text></TouchableOpacity>
        </View>
        <View style={styles.listCard}>
          <View style={{flex: 1}}>
            <Text style={styles.shopName}>Green Thumb Nursery</Text>
            <Text style={styles.shopSub}>In Stock • 1.2km Away</Text>
            <Text style={[styles.productPrice, {color: '#348C59'}]}>₹850 (Best Price)</Text>
          </View>
          <TouchableOpacity style={[styles.outlineBtn, {backgroundColor: '#348C59'}]}><Text style={[styles.outlineBtnText, {color: '#fff'}]}>Directions</Text></TouchableOpacity>
        </View>
      </View>
    );

    return (
      <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {renderTopBar('FloraFix.')}
        <View style={styles.searchContainer}>
          <Feather name="search" size={20} color="#6B8E7B" />
          <TextInput style={styles.searchInput} placeholder="Search plants, fertilizers..." placeholderTextColor="#6B8E7B" value={searchText} onChangeText={setSearchText} />
        </View>
        {renderActiveSearch()}
        <View style={styles.banner}>
          <View style={{flex: 1}}>
            <Text style={styles.bannerTitle}>20% OFF</Text>
            <Text style={styles.bannerSub}>on your first purchase</Text>
            <TouchableOpacity style={styles.bannerCode}><Text style={styles.bannerCodeText}>Use code: FIRSTORDER</Text></TouchableOpacity>
          </View>
          <Image source={{ uri: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?q=80&w=200&auto=format&fit=crop' }} style={styles.bannerImg} />
        </View>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => setSubView('shops')}>
            <Ionicons name="storefront" size={22} color="#348C59" />
            <Text style={styles.actionBtnText}>Nearby Shops</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => setSubView('compare')}>
            <View style={styles.proMiniBadge}><Text style={styles.proMiniText}>PRO</Text></View>
            <Ionicons name="pricetags" size={22} color="#8E44AD" />
            <Text style={styles.actionBtnText}>Compare Prices</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.sectionTitle}>Featured Items</Text>
        <View style={styles.productGrid}>
          {MOCK_PRODUCTS.slice(0, 4).map(product => (
            <View key={product.id} style={styles.productCard}>
              <Image source={{ uri: product.image }} style={styles.productImg} />
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{product.name}</Text>
                <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                  <Text style={styles.productPrice}>{product.price}</Text>
                  <TouchableOpacity style={styles.addBtn}><Ionicons name="arrow-forward" size={16} color="#fff"/></TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>
        <View style={{height: 120}} />
      </ScrollView>
    );
  };

  const renderScanTab = () => {
    if (!cameraPermission?.granted) {
      return (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30}}>
          <Ionicons name="camera-outline" size={60} color="#348C59" style={{marginBottom: 20}}/>
          <Text style={[styles.brandName, {textAlign: 'center'}]}>Camera Access Required</Text>
          <Text style={{textAlign: 'center', color: '#666', marginVertical: 20}}>We need your camera to diagnose plant diseases.</Text>
          <TouchableOpacity style={styles.solidBtn} onPress={requestCameraPermission}><Text style={styles.solidBtnText}>Enable Camera</Text></TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={{ flex: 1, backgroundColor: '#000', marginHorizontal: -20, marginTop: -60, marginBottom: -100 }}>
        <CameraView style={StyleSheet.absoluteFillObject} facing="back" ref={(ref) => setCamera(ref)} />
        <View style={styles.cameraGridContainer}>
           <View style={styles.cameraGridBox} />
           <Text style={styles.scanInstructionText}>Align plant within the frame</Text>
        </View>
        {scanResult ? (
          <View style={styles.scanResultCard}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <View style={styles.scanIconBg}><Ionicons name="leaf" size={24} color="#fff" /></View>
              <View style={{flex: 1, marginLeft: 15}}>
                <Text style={styles.scanResultTitle}>{scanResult.name}</Text>
                <Text style={styles.scanResultSub}>Confidence: {scanResult.confidence * 100}%</Text>
              </View>
              <TouchableOpacity onPress={() => setScanResult(null)}><Ionicons name="close-circle" size={28} color="#ccc" /></TouchableOpacity>
            </View>
            <Text style={styles.scanDesc}>{scanResult.description}</Text>
            <TouchableOpacity style={styles.solidBtn}>
              <Text style={styles.solidBtnText}>View Treatment: {scanResult.solution}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.cameraControls}>
            <TouchableOpacity style={styles.captureButton} onPress={takePhoto} disabled={isProcessingPhoto}>
              {isProcessingPhoto ? <ActivityIndicator size="large" color="#fff" /> : <View style={styles.captureInner} />}
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const renderMyPlantsTab = () => (
    <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>
      {renderTopBar('My Garden')}
      <View style={styles.listCard}>
        <Image source={{uri: MOCK_PRODUCTS[0].image}} style={styles.savedImg}/>
        <View style={{flex: 1}}>
          <Text style={styles.shopName}>Monstera (Living Room)</Text>
          <Text style={styles.shopSub}>Last Watered: 2 days ago</Text>
          <Text style={{color: '#d32f2f', fontSize: 12, marginTop: 5, fontWeight: 'bold'}}>Needs Fertilizer</Text>
        </View>
        <TouchableOpacity><Ionicons name="water-outline" size={24} color="#348C59"/></TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderProfileTab = () => (
    <View style={{flex: 1, alignItems: 'center', paddingTop: 20}}>
      {renderTopBar('Profile', false)}
      <View style={styles.profileAvatar}><Ionicons name="person" size={50} color="#fff"/></View>
      <Text style={[styles.brandName, {marginTop: 15}]}>{fullName || 'Plant Parent'}</Text>
      <Text style={styles.shopSub}>{email || 'user@florafix.com'}</Text>
      <View style={[styles.listCard, {width: '100%', marginTop: 30}]}>
        <Text style={styles.shopName}>FloraFix PRO</Text>
        <Text style={styles.shopSub}>Manage Subscription</Text>
      </View>
      <TouchableOpacity style={[styles.outlineBtn, {marginTop: 30, borderColor: '#E74C3C', width: '100%', alignItems: 'center'}]} onPress={handleLogout}>
        <Text style={[styles.outlineBtnText, {color: '#E74C3C'}]}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );

  // ==========================================
  // MASTER RENDER
  // ==========================================
  if (authStage === 'welcome') {
    return (
      <ImageBackground source={{ uri: BG_IMAGE_URL }} style={styles.backgroundImage}>
        <StatusBar barStyle="light-content" />
        <View style={styles.welcomeContainer}>
          <Text style={styles.hugeTitle}>The best{"\n"}app for{"\n"}your plants</Text>
          <View style={styles.welcomeBottomBlock}>
            <TouchableOpacity onPress={() => { setIsLoginMode(true); setAuthStage('auth'); }} style={{width: '100%', marginBottom: 15}}>
              <BlurView intensity={50} tint="light" style={styles.glassButton}><Text style={styles.glassButtonText}>Sign in</Text></BlurView>
            </TouchableOpacity>
            <TouchableOpacity style={{ paddingVertical: 15 }} onPress={() => { setIsLoginMode(false); setAuthStage('auth'); }}>
              <Text style={styles.textButtonWhite}>Create an account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    );
  }

  if (authStage === 'auth') {
    return (
      <ImageBackground source={{ uri: BG_IMAGE_URL }} style={styles.backgroundImage}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.authWrapper}>
          <TouchableOpacity style={styles.backArrowTop} onPress={() => setAuthStage('welcome')}><Ionicons name="chevron-back-circle" size={44} color="#fff" /></TouchableOpacity>
          <BlurView intensity={80} tint="light" style={styles.glassBottomSheet}>
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <Text style={styles.headerText}>{isLoginMode ? 'Welcome Back' : 'Register'}</Text>
              <Text style={styles.subText}>{isLoginMode ? 'Login to continue' : 'Create your account'}</Text>
            </View>
            <View style={styles.roleRow}>
                <TouchableOpacity style={[styles.roleBtn, activeRole === 'user' && styles.roleBtnActive]} onPress={() => setActiveRole('user')}><Text style={[styles.roleBtnText, activeRole === 'user' && {color: '#fff'}]}>Plant Owner</Text></TouchableOpacity>
                <TouchableOpacity style={[styles.roleBtn, activeRole === 'seller' && styles.roleBtnActive]} onPress={() => setActiveRole('seller')}><Text style={[styles.roleBtnText, activeRole === 'seller' && {color: '#fff'}]}>Shop Owner</Text></TouchableOpacity>
            </View>
            {!isLoginMode && (
              <View style={styles.inputContainer}>
                <Feather name="user" size={20} color="#0B2B1B" style={styles.inputIcon} />
                <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor="#6B8E7B" value={fullName} onChangeText={setFullName}/>
              </View>
            )}
            <View style={styles.inputContainer}>
              <Feather name="mail" size={20} color="#0B2B1B" style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#6B8E7B" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail}/>
            </View>
            <View style={styles.inputContainer}>
              <Feather name="lock" size={20} color="#0B2B1B" style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#6B8E7B" secureTextEntry value={password} onChangeText={setPassword}/>
            </View>
            <TouchableOpacity style={styles.solidBtn} onPress={handleAuth}><Text style={styles.solidBtnText}>{isLoginMode ? 'Login' : 'Sign Up'}</Text></TouchableOpacity>
            <TouchableOpacity style={{ marginTop: 20, alignItems: 'center' }} onPress={() => setIsLoginMode(!isLoginMode)}>
              <Text style={{ color: '#6B8E7B', fontSize: 14 }}>{isLoginMode ? "Don't have an account? " : "Already have an account? "}
                <Text style={{ color: '#0B2B1B', fontWeight: 'bold' }}>{isLoginMode ? "Sign up" : "Login"}</Text>
              </Text>
            </TouchableOpacity>
          </BlurView>
        </KeyboardAvoidingView>
      </ImageBackground>
    );
  }

  if (activeRole === 'seller') {
    return (
      <View style={styles.appContainer}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.tabContent}>
          {activeSellerTab === 'dashboard' && renderSellerDashboard()}
          {activeSellerTab === 'inventory' && renderSellerInventory()}
          {activeSellerTab === 'profile' && renderSellerProfile()}
        </View>
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveSellerTab('dashboard')}><Feather name="pie-chart" size={24} color={activeSellerTab === 'dashboard' ? '#348C59' : '#888'} /></TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveSellerTab('inventory')}><Feather name="package" size={26} color={activeSellerTab === 'inventory' ? '#348C59' : '#888'} /></TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveSellerTab('profile')}><Feather name="settings" size={24} color={activeSellerTab === 'profile' ? '#348C59' : '#888'} /></TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.appContainer}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.tabContent}>
        {activeTab === 'home' && renderHomeTab()}
        {activeTab === 'scan' && renderScanTab()}
        {activeTab === 'my_plants' && renderMyPlantsTab()}
        {activeTab === 'profile' && renderProfileTab()}
      </View>
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('home')}><Feather name="home" size={24} color={activeTab === 'home' ? '#348C59' : '#888'} /></TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('my_plants')}><Ionicons name="leaf-outline" size={26} color={activeTab === 'my_plants' ? '#348C59' : '#888'} /></TouchableOpacity>
        <View style={styles.navScanWrapper}>
          <TouchableOpacity style={styles.navScanBtn} onPress={() => setActiveTab('scan')}><Ionicons name="scan" size={28} color="#fff" /></TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('profile')}><Feather name="user" size={24} color={activeTab === 'profile' ? '#348C59' : '#888'} /></TouchableOpacity>
      </View>
    </View>
  );
}

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
  backgroundImage: { flex: 1, width: '100%', height: '100%' },
  appContainer: { flex: 1, backgroundColor: '#F9FCFA', paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: 20 },
  tabContent: { flex: 1 },
  welcomeContainer: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 30, paddingTop: 100, paddingBottom: 60, backgroundColor: 'rgba(0,0,0,0.2)' }, 
  hugeTitle: { fontSize: 50, fontWeight: '800', color: '#fff', textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 10 },
  welcomeBottomBlock: { alignItems: 'center', width: '100%' },
  glassButton: { width: '100%', paddingVertical: 18, borderRadius: 30, alignItems: 'center', overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)' },
  glassButtonText: { color: '#0B2B1B', fontSize: 18, fontWeight: '700' }, 
  textButtonWhite: { color: '#fff', fontSize: 16, fontWeight: '600' },
  authWrapper: { flex: 1, justifyContent: 'flex-end' },
  backArrowTop: { position: 'absolute', top: 60, left: 20, zIndex: 10 },
  glassBottomSheet: { overflow: 'hidden', borderTopLeftRadius: 40, borderTopRightRadius: 40, paddingHorizontal: 30, paddingTop: 35, paddingBottom: 50, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  headerText: { fontSize: 34, fontWeight: '800', color: '#0B2B1B' },
  subText: { fontSize: 16, color: '#4A6B58', marginTop: 5 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 15, marginBottom: 15, paddingHorizontal: 15, height: 60, borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: '#0B2B1B', fontWeight: '600' },
  roleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, gap: 10, marginTop: 10 },
  roleBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: '#348C59', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.5)' },
  roleBtnActive: { backgroundColor: '#348C59' },
  roleBtnText: { color: '#348C59', fontWeight: '700', fontSize: 15 },
  solidBtn: { backgroundColor: '#348C59', width: '100%', paddingVertical: 18, borderRadius: 15, alignItems: 'center', marginTop: 10, shadowColor: '#348C59', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 },
  solidBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  outlineBtn: { borderWidth: 1.5, borderColor: '#348C59', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  outlineBtnText: { color: '#348C59', fontSize: 14, fontWeight: '700' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  brandName: { fontSize: 26, fontWeight: '800', color: '#0B2B1B' },
  locationText: { fontSize: 13, color: '#6B8E7B', marginTop: 2, fontWeight: '500' },
  
  // Wallet Badge
  walletBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#348C59', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, marginRight: 15 },
  walletText: { color: '#fff', fontWeight: 'bold', marginLeft: 5, fontSize: 14 },
  
  cartIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  cartDot: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#E74C3C' },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#0B2B1B', marginBottom: 15, marginTop: 10 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 15, height: 55, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  searchInput: { flex: 1, fontSize: 16, color: '#0B2B1B', fontWeight: '500', marginLeft: 10 },
  searchResultsContainer: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5, overflow: 'hidden' },
  searchResultItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  searchResultImage: { width: 40, height: 40, borderRadius: 8, marginRight: 12 },
  searchResultName: { fontSize: 15, fontWeight: '600', color: '#0B2B1B' },
  searchResultCat: { fontSize: 12, color: '#6B8E7B' },
  banner: { backgroundColor: '#348C59', borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  bannerTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
  bannerSub: { fontSize: 14, color: '#E8F5EE', marginBottom: 15 },
  bannerCode: { borderStyle: 'dashed', borderWidth: 1, borderColor: '#fff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 5, alignSelf: 'flex-start' },
  bannerCodeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  bannerImg: { width: 90, height: 90, borderRadius: 15, marginLeft: 15 },
  quickActions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  actionBtn: { flex: 1, backgroundColor: '#fff', marginHorizontal: 5, paddingVertical: 15, borderRadius: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 5, elevation: 2 },
  actionBtnText: { fontSize: 13, fontWeight: '700', color: '#0B2B1B', marginTop: 8 },
  proMiniBadge: { position: 'absolute', top: 5, right: 10, backgroundColor: '#F5C518', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  proMiniText: { fontSize: 8, fontWeight: '900', color: '#000' },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  productCard: { width: '48%', backgroundColor: '#fff', borderRadius: 20, marginBottom: 15, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  productImg: { width: '100%', height: 140, backgroundColor: '#f0f0f0' },
  productInfo: { padding: 12, backgroundColor: '#1A4331' }, 
  productName: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 8 },
  productPrice: { fontSize: 16, fontWeight: 'bold', color: '#A3D2B5' },
  addBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  listCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 5, elevation: 2 },
  shopName: { fontSize: 16, fontWeight: '700', color: '#0B2B1B', marginBottom: 4 },
  shopSub: { fontSize: 13, color: '#6B8E7B', fontWeight: '500' },
  savedImg: { width: 60, height: 60, borderRadius: 12, marginRight: 15 },
  
  // Camera Adjustments to sit under Nav
  cameraGridContainer: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  cameraGridBox: { width: 250, height: 250, borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)', borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)' },
  scanInstructionText: { color: '#fff', marginTop: 20, fontSize: 16, fontWeight: '600', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  cameraControls: { position: 'absolute', bottom: 130, width: '100%', alignItems: 'center', zIndex: 2 },
  captureButton: { width: 76, height: 76, borderRadius: 38, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  captureInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff' },
  scanResultCard: { position: 'absolute', bottom: 110, left: 20, right: 20, backgroundColor: '#fff', borderRadius: 24, padding: 25, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 15, elevation: 10, zIndex: 3 },
  scanIconBg: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#348C59', justifyContent: 'center', alignItems: 'center' },
  scanResultTitle: { fontSize: 20, fontWeight: '800', color: '#0B2B1B' },
  scanResultSub: { fontSize: 13, color: '#348C59', fontWeight: '700', marginTop: 2 },
  scanDesc: { fontSize: 14, color: '#6B8E7B', marginVertical: 15, lineHeight: 20 },
  
  profileAvatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#C8E2D2', justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  
  // Bottom Nav with MAX Z-INDEX to prevent trapping
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 90, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: Platform.OS === 'ios' ? 20 : 0, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15, elevation: 1000, zIndex: 1000, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navScanWrapper: { flex: 1, alignItems: 'center', justifyContent: 'flex-start', top: -20 },
  navScanBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#348C59', justifyContent: 'center', alignItems: 'center', shadowColor: '#348C59', shadowOpacity: 0.4, shadowRadius: 8, elevation: 5, borderWidth: 4, borderColor: '#F9FCFA' },
  
  statBox: { flex: 1, backgroundColor: '#1A4331', padding: 20, borderRadius: 20, alignItems: 'center', marginHorizontal: 5 },
  statNumber: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  statLabel: { fontSize: 13, color: '#A3D2B5', marginTop: 5, fontWeight: '600' },
  demandIconBg: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#8E44AD', justifyContent: 'center', alignItems: 'center' },
  fab: { position: 'absolute', bottom: 100, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#348C59', justifyContent: 'center', alignItems: 'center', shadowColor: '#348C59', shadowOpacity: 0.4, shadowRadius: 8, elevation: 5 },
});