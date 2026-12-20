import "./global.css";
import { createStackNavigator, NavigationContainer } from "nitro-ui-navigation";
import { componentTitle } from "@/catalog";
import { ComponentDetailScreen } from "@/screens/component-detail";
import { IndexScreen, type RootStackParamList } from "@/screens/index";

const Stack = createStackNavigator<RootStackParamList>();

export function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          component={IndexScreen}
          name="Index"
          options={{ title: "tetra-ui" }}
        />
        <Stack.Screen
          component={ComponentDetailScreen}
          name="ComponentDetail"
          options={({ route }) => ({
            title: componentTitle(route.params.name),
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
