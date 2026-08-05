import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { FilterProvider } from './src/context/FilterContext';
import TodayScreen from './src/screens/TodayScreen';
import PlanScreen from './src/screens/PlanScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import MapScreen from './src/screens/MapScreen';
import WalletScreen from './src/screens/WalletScreen';
import TicketsScreen from './src/screens/TicketsScreen';
import PlaceDetailScreen from './src/screens/PlaceDetailScreen';
import EmergencyScreen from './src/screens/EmergencyScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'today';
          if (route.name === 'Today') iconName = 'today';
          else if (route.name === 'Plan') iconName = 'calendar';
          else if (route.name === 'Explore') iconName = 'compass';
          else if (route.name === 'Map') iconName = 'map';
          else if (route.name === 'Wallet') iconName = 'wallet';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#FF6B35',
        tabBarInactiveTintColor: '#48484A',
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontSize: 9, fontWeight: '600', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: '#080812',
          borderTopWidth: 0,
          paddingBottom: 10,
          paddingTop: 6,
          height: 72,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.3,
          shadowRadius: 12,
          elevation: 16,
        },
        headerStyle: { backgroundColor: '#050510', shadowColor: 'transparent', elevation: 0 },
        headerTintColor: '#F2F2F7',
        headerTitleStyle: { fontWeight: '700', fontSize: 17 },
        headerShadowVisible: false,
      })}
    >
      <Tab.Screen name="Today" component={TodayScreen}
        options={{ title: 'Today' }} />
      <Tab.Screen name="Plan" component={PlanScreen}
        options={{ title: 'Plan' }} />
      <Tab.Screen name="Explore" component={ExploreScreen}
        options={{ title: 'Explore' }} />
      <Tab.Screen name="Map" component={MapScreen}
        options={{ title: 'Map' }} />
      <Tab.Screen name="Wallet" component={WalletScreen}
        options={{ title: 'Bookings' }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <FilterProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen
            name="PlaceDetail"
            component={PlaceDetailScreen}
            options={{
              headerShown: true,
              headerStyle: { backgroundColor: '#0c0c1e' },
              headerTintColor: '#F2F2F7',
              headerTitle: '',
            }}
          />
          <Stack.Screen
            name="Emergency"
            component={EmergencyScreen}
            options={{
              headerShown: true,
              headerStyle: { backgroundColor: '#0c0c1e' },
              headerTintColor: '#F2F2F7',
              headerTitle: 'Emergency & Info',
            }}
          />
          <Stack.Screen
            name="Tickets"
            component={TicketsScreen}
            options={{
              headerShown: true,
              headerStyle: { backgroundColor: '#0c0c1e' },
              headerTintColor: '#F2F2F7',
              headerTitle: '🎟️ Tickets',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </FilterProvider>
  );
}
