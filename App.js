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

// Admin App exclusively

// Admin
import AdminLoginScreen from './src/screens/admin/AdminLoginScreen';
import AdminDashboardScreen from './src/screens/admin/AdminDashboardScreen';
import CreateCategoryScreen from './src/screens/admin/CreateCategoryScreen';
import CreateServiceScreen from './src/screens/admin/CreateServiceScreen';

// No provider or tracking

const Stack = createNativeStackNavigator();
// No tabs needed

import * as Linking from 'expo-linking';

const linking = {
  prefixes: [Linking.createURL('/'), 'http://localhost:8082', 'http://localhost:8081'],
  config: {
    screens: {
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
        <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
        <Stack.Screen name="CreateCategory" component={CreateCategoryScreen} />
        <Stack.Screen name="CreateService" component={CreateServiceScreen} />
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
