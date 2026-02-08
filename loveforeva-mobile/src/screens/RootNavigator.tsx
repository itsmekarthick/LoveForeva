import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

// Auth Screens
import WelcomeScreen from './auth/WelcomeScreen';
import LoginScreen from './auth/LoginScreen';
import SignupScreen from './auth/SignupScreen';
import ForgotPasswordScreen from './auth/ForgotPasswordScreen';

// App Screens
import HomeScreen from './app/HomeScreen';
import TimelineScreen from './app/TimelineScreen';
import DateIdeasScreen from './app/DateIdeasScreen';
import GiftsScreen from './app/GiftsScreen';
import ProposalScreen from './app/ProposalScreen';
import ProfileScreen from './app/ProfileScreen';

// Types
import { RootStackParamList, AuthStackParamList, HomeTabsParamList } from './auth/types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const HomeTab = createBottomTabNavigator<HomeTabsParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Signup" component={SignupScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
}

function HomeTabNavigator() {
  return (
    <HomeTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#ec4899',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarStyle: {
          borderTopColor: '#f3f4f6',
          paddingTop: 4,
          paddingBottom: 4,
        },
      }}
    >
      <HomeTab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>🏠</Text>,
        }}
      />
      <HomeTab.Screen
        name="Timeline"
        component={TimelineScreen}
        options={{
          title: 'Timeline',
          tabBarLabel: 'Timeline',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>📸</Text>,
        }}
      />
      <HomeTab.Screen
        name="Dates"
        component={DateIdeasScreen}
        options={{
          title: 'Dates',
          tabBarLabel: 'Dates',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>🤖</Text>,
        }}
      />
      <HomeTab.Screen
        name="Gifts"
        component={GiftsScreen}
        options={{
          title: 'Gifts',
          tabBarLabel: 'Gifts',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>🎁</Text>,
        }}
      />
      <HomeTab.Screen
        name="More"
        component={ProfileScreen}
        options={{
          title: 'More',
          tabBarLabel: 'More',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>⋯</Text>,
        }}
      />
    </HomeTab.Navigator>
  );
}

export function RootNavigator() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  return (
    <NavigationContainer>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          animationEnabled: true,
        }}
      >
        {isAuthenticated ? (
          <RootStack.Screen
            name="App"
            component={HomeTabNavigator}
            options={{
              animationEnabled: false,
            }}
          />
        ) : (
          <RootStack.Screen
            name="Auth"
            component={AuthNavigator}
            options={{
              animationEnabled: false,
            }}
          />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
