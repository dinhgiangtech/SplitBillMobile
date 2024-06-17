import Languages from '@/commons/Languages';
import ScreenNames from '@/commons/ScreenNames';

import GroupScreen from '@/containers/group/Group';
import HomeScreen from '@/containers/home/Home';
import NotificationScreen from '@/containers/notification/Notifications';
import OnboardScreen from '@/containers/onboard/OnboardScreen';
import ScanScreen from '@/containers/scan/ScanScreen';
import SettingScreen from '@/containers/setting/SettingScreen';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {getFocusedRouteNameFromRoute} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {observer} from 'mobx-react';
import {useCallback} from 'react';
import MyTabBar from './MyTabBar';
import Login from '@/containers/auth/Login';
const Stack = createNativeStackNavigator();
const screenOptions = {headerShown: false};

const Tab = createBottomTabNavigator();

const RootStack = observer(() => {
  const HomeStack = useCallback(() => {
    return (
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name={ScreenNames.home} component={HomeScreen} />
      </Stack.Navigator>
    );
  }, []);
  const GroupStack = useCallback(() => {
    return (
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name={ScreenNames.group} component={GroupScreen} />
      </Stack.Navigator>
    );
  }, []);
  const NotificationStack = useCallback(() => {
    return (
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name={ScreenNames.group} component={NotificationScreen} />
      </Stack.Navigator>
    );
  }, []);
  const ScanStack = useCallback(() => {
    return (
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name={ScreenNames.group} component={ScanScreen} />
      </Stack.Navigator>
    );
  }, []);
  const SettingStack = useCallback(() => {
    return (
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name={ScreenNames.group} component={SettingScreen} />
      </Stack.Navigator>
    );
  }, []);
  const LoginStack = useCallback(() => {
    return (
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name={ScreenNames.onboarding} component={OnboardScreen} />
        <Stack.Screen name={ScreenNames.login} component={Login} />
      </Stack.Navigator>
    );
  }, []);
  const renderTabBar = useCallback((props: any) => <MyTabBar {...props} />, []);
  const getTabBarVisibility = useCallback((route: any) => {
    const routeName = getFocusedRouteNameFromRoute(route);
    if (
      routeName === undefined ||
      routeName === ScreenNames.home ||
      routeName === ScreenNames.account
    ) {
      return true;
    }
    return false;
  }, []);

  const getOption = useCallback(
    ({route}: any) => {
      return {
        tabBarVisible: getTabBarVisibility(route),
      } as any;
    },
    [getTabBarVisibility],
  );
  const Tabs = useCallback(() => {
    return (
      <Tab.Navigator screenOptions={screenOptions} tabBar={renderTabBar}>
        <Tab.Screen
          name={Languages.tabs.home}
          component={HomeStack}
          options={getOption}
        />
        <Tab.Screen
          name={Languages.tabs.group}
          component={GroupStack}
          options={getOption}
        />
        <Tab.Screen
          name={Languages.tabs.scan}
          component={ScanStack}
          options={getOption}
        />
        <Tab.Screen
          name={Languages.tabs.notify}
          component={NotificationStack}
          options={getOption}
        />
        <Tab.Screen
          name={Languages.tabs.setting}
          component={SettingStack}
          options={getOption}
        />
      </Tab.Navigator>
    );
  }, []);
  const AppStack = useCallback(() => {
    return (
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name={ScreenNames.auth} component={LoginStack} />
        <Stack.Screen name={ScreenNames.tabs} component={Tabs} />
      </Stack.Navigator>
    );
  }, [Tabs]);
  return <AppStack />;
});

export default RootStack;
