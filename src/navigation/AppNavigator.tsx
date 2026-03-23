import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {DashboardScreen} from '../ui/screens/DashboardScreen';
import {TaskDetailScreen} from '../ui/screens/TaskDetailScreen';
import {Task} from '../domain/models/Task';

export type RootStackParamList = {
  Dashboard: undefined;
  TaskDetail: {task: Task};
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator(): React.JSX.Element {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {backgroundColor: '#1a1a2e'},
          headerTintColor: '#e94560',
          headerTitleStyle: {fontWeight: 'bold', color: '#ffffff'},
        }}>
        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{title: 'Gestor de Tareas'}}
        />
        <Stack.Screen
          name="TaskDetail"
          component={TaskDetailScreen}
          options={{title: 'Detalle de Tarea'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
