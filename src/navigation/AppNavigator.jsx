import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../contexts/ThemeContext';
import LoginScreen from '../screens/LoginScreen';
import CountriesListScreen from '../screens/CountriesListScreen';
import CountryDetailScreen from '../screens/CountryDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SpalshScreen from "../screens/SpalshScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CountriesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="CountriesList"
        component={CountriesListScreen}
        options={{
          title: 'Countries',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="CountryDetail"
        component={CountryDetailScreen}
        options={{
          headerShown: true,
        }}
      />
    </Stack.Navigator>
  );
}

function TabNavigator() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="CountriesTab"
      screenOptions={({ route }) => {
        const icons = {
          CountriesTab: 'globe-outline',
          SettingsTab: 'settings-outline',
        };

        return {
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
          tabBarShowLabel: true,
          tabBarIcon: ({ color, size = 26 }) => (
            <Ionicons name={icons[route.name]} size={size} color={color} />
          ),
        };
      }}
    >
      <Tab.Screen
        name="CountriesTab"
        component={CountriesStack}
        options={{
          tabBarLabel: 'Countries',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="splash"
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.card,
        },
        headerTintColor: colors.text,
      }}
    >
      <Stack.Screen
        name="Tabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="splash"
        component={SpalshScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
