import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Login from './components/pages/login';
import CreateUser from './components/pages/createUser';
import Agenda from './components/pages/agenda';
import Planner from './components/pages/planner';
import Password from './components/pages/password';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Password" component={Password} />
        <Stack.Screen name="CreateUser" component={CreateUser} />
        <Stack.Screen name="Agenda" component={Agenda} />
        <Stack.Screen name="Planner" component={Planner} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}