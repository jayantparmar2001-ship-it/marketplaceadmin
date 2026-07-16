import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, TouchableOpacity, Platform, TextInput } from 'react-native';
import { useFonts, Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold, Outfit_800ExtraBold } from '@expo-google-fonts/outfit';

if (Platform.OS === 'web') {
  const style = document.createElement('style');
  style.type = 'text/css';
  style.appendChild(document.createTextNode(`
    * {
      font-family: 'Outfit_400Regular', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
    }
  `));
  document.head.appendChild(style);
} else {
  // Attempt to set default font for native platforms
  const oldTextRender = Text.render;
  if (oldTextRender) {
    Text.render = function(...args) {
      const origin = oldTextRender.call(this, ...args);
      return React.cloneElement(origin, {
        style: [{ fontFamily: 'Outfit_400Regular' }, origin.props.style]
      });
    };
  }
}


import { AppProvider, useApp } from './src/context/AppContext';
import { COLORS, RADIUS } from './src/components/theme';
import LogoLoader from './src/components/LogoLoader';

// Onboarding
import OnboardingScreen from './src/screens/onboarding/OnboardingScreen';
import LoginScreen from './src/screens/onboarding/LoginScreen';

// Tabs
import HomeScreen from './src/screens/tabs/HomeScreen';
import BookingsScreen from './src/screens/tabs/BookingsScreen';
import ProfileScreen from './src/screens/tabs/ProfileScreen';
import SavedAddressesScreen from './src/screens/tabs/SavedAddressesScreen';
import GharSevaWalletScreen from './src/screens/tabs/GharSevaWalletScreen';
import ClaimGiftCardScreen from './src/screens/tabs/ClaimGiftCardScreen';
import AboutUsScreen from './src/screens/tabs/AboutUsScreen';
import TermsOfServicesScreen from './src/screens/tabs/TermsOfServicesScreen';
import PrivacyPolicyScreen from './src/screens/tabs/PrivacyPolicyScreen';

// Booking Flow
import ServiceOptionsScreen from './src/screens/booking/ServiceOptionsScreen';
import BookingFlowScreen from './src/screens/booking/BookingFlowScreen';
import SearchingProScreen from './src/screens/booking/SearchingProScreen';
import PaymentScreen from './src/screens/booking/PaymentScreen';
import BookingConfirmedScreen from './src/screens/booking/BookingConfirmedScreen';
import OTPVerificationScreen from './src/screens/booking/OTPVerificationScreen';

// Chat
import ChatScreen from './src/screens/chat/ChatScreen';

// Admin
import AdminLoginScreen from './src/screens/admin/AdminLoginScreen';
import AdminDashboardScreen from './src/screens/admin/AdminDashboardScreen';
import CreateCategoryScreen from './src/screens/admin/CreateCategoryScreen';
import CreateServiceScreen from './src/screens/admin/CreateServiceScreen';

// Provider
import ProviderDashboardScreen from './src/screens/provider/ProviderDashboardScreen';

// Tracking
import TrackingScreen from './src/screens/tracking/TrackingScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabIcon({ emoji, label, focused, badgeCount }) {
  return (
    <View style={{ alignItems: 'center', paddingTop: 4 }}>
      <View style={{ position: 'relative' }}>
        <Text style={{ fontSize: focused ? 24 : 22, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
        {badgeCount > 0 && (
          <View style={{
            position: 'absolute', top: -4, right: -8,
            backgroundColor: COLORS.danger, borderRadius: 8,
            minWidth: 16, height: 16, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3,
          }}>
            <Text style={{ color: '#fff', fontSize: 9, fontWeight: '900' }}>{badgeCount}</Text>
          </View>
        )}
      </View>
      <Text style={{ fontSize: 10, color: focused ? COLORS.primary : COLORS.textMuted, fontWeight: focused ? '800' : '500', marginTop: 2 }}>
        {label}
      </Text>
    </View>
  );
}

function MainTabs() {
  const { getUpcomingBookings } = useApp();
  const upcomingCount = getUpcomingBookings().length;

  return (
    <Tab.Navigator
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: COLORS.bg,
          borderTopColor: COLORS.border,
          height: 72,
          paddingBottom: 8,
          paddingTop: 4,
        },
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Home" focused={focused} /> }}
      />
      <Tab.Screen
        name="Bookings"
        component={BookingsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="📋" label="Bookings" focused={focused} badgeCount={upcomingCount} /> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profile" focused={focused} /> }}
      />
    </Tab.Navigator>
  );
}

import * as Linking from 'expo-linking';

const linking = {
  prefixes: [Linking.createURL('/'), 'http://localhost:8082', 'http://localhost:8081'],
  config: {
    screens: {
      Onboarding: 'onboarding',
      Login: 'login',
      OTPVerification: 'verify-otp',
      MainTabs: {
        path: '',
        screens: {
          Home: '',
          Bookings: 'bookings',
          Profile: 'profile',
        },
      },
      ServiceOptions: 'service/:categoryId',
      BookingFlow: 'book',
      BookingConfirmed: 'booking-confirmed',
      ActiveBooking: 'active-booking',
      Chat: 'chat',
      SavedAddresses: 'profile/addresses',
      AdminLogin: 'admin/login',
      AdminDashboard: 'admin',
      CreateCategory: 'admin/category/new',
      CreateService: 'admin/service/new',
    },
  },
};

function AppNavigator() {
  const { currentUser, isAuthLoading } = useApp();
  const [onboarded, setOnboarded] = useState(false);
  const role = process.env.EXPO_PUBLIC_APP_ROLE || 'user'; // 'user', 'provider', 'admin'

  if (isAuthLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center' }}>
        <LogoLoader />
        <Text style={{ fontSize: 24, fontWeight: '900', color: COLORS.primary, marginTop: 16 }}>GharSeva</Text>
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        
        {role === 'admin' && (
          <>
            <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
            <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
            <Stack.Screen name="CreateCategory" component={CreateCategoryScreen} />
            <Stack.Screen name="CreateService" component={CreateServiceScreen} />
          </>
        )}

        {role === 'provider' && (
          <>
            {!currentUser ? (
              <>
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} options={{ animation: 'slide_from_bottom' }} />
              </>
            ) : (
              <Stack.Screen name="ProviderDashboard" component={ProviderDashboardScreen} options={{ animation: 'fade' }} />
            )}
          </>
        )}

        {role === 'user' && (
          <>
            {!currentUser ? (
              !onboarded ? (
                <Stack.Screen name="Onboarding">
                  {() => <OnboardingScreen onDone={() => setOnboarded(true)} />}
                </Stack.Screen>
              ) : (
                <>
                  <Stack.Screen name="Login" component={LoginScreen} />
                  <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} options={{ animation: 'slide_from_bottom' }} />
                </>
              )
            ) : (
              <>
                <Stack.Screen name="MainTabs" component={MainTabs} options={{ animation: 'fade' }} />
                <Stack.Screen name="ServiceOptions" component={ServiceOptionsScreen} />
                <Stack.Screen name="BookingFlow" component={BookingFlowScreen} />
                <Stack.Screen name="SearchingPro" component={SearchingProScreen} options={{ animation: 'fade' }} />
                <Stack.Screen name="PaymentScreen" component={PaymentScreen} options={{ animation: 'slide_from_bottom' }} />
                <Stack.Screen name="BookingConfirmed" component={BookingConfirmedScreen} options={{ animation: 'slide_from_bottom', gestureEnabled: false }} />
                <Stack.Screen name="ActiveBooking" component={BookingConfirmedScreen} />
                <Stack.Screen name="Chat" component={ChatScreen} options={{ animation: 'slide_from_bottom' }} />
                <Stack.Screen name="TrackingScreen" component={TrackingScreen} options={{ animation: 'slide_from_bottom' }} />
                <Stack.Screen name="SavedAddresses" component={SavedAddressesScreen} />
                <Stack.Screen name="GharSevaWallet" component={GharSevaWalletScreen} />
                <Stack.Screen name="ClaimGiftCard" component={ClaimGiftCardScreen} />
                <Stack.Screen name="AboutUs" component={AboutUsScreen} />
                <Stack.Screen name="TermsOfServices" component={TermsOfServicesScreen} />
                <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AppProvider>
      <AppNavigator />
    </AppProvider>
  );
}
