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
        tabBarActiveTintColor: '#ff6b35',
        tabBarInactiveTintColor: '#666',
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: '#1a1a2e',
          borderTopColor: '#2d2d44',
          borderTopWidth: 0.5,
          paddingBottom: 6,
          paddingTop: 6,
          height: 64,
        },
        headerStyle: { backgroundColor: '#0f0f1a', shadowColor: 'transparent', elevation: 0 },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700', fontSize: 18 },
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
              headerStyle: { backgroundColor: '#1a1a2e' },
              headerTintColor: '#fff',
              headerTitle: '',
            }}
          />
          <Stack.Screen
            name="Emergency"
            component={EmergencyScreen}
            options={{
              headerShown: true,
              headerStyle: { backgroundColor: '#1a1a2e' },
              headerTintColor: '#fff',
              headerTitle: 'Emergency & Info',
            }}
          />
          <Stack.Screen
            name="Tickets"
            component={TicketsScreen}
            options={{
              headerShown: true,
              headerStyle: { backgroundColor: '#1a1a2e' },
              headerTintColor: '#fff',
              headerTitle: '🎟️ Tickets',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </FilterProvider>
  );
}
