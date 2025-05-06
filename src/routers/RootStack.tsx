import React, {useCallback, useEffect, useState} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {getFocusedRouteNameFromRoute} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {observer} from 'mobx-react';
import { ActivityIndicator,View,StyleSheet, Image } from 'react-native';

import Languages from '@/commons/Languages';
import ScreenNames from '@/commons/ScreenNames';
import GroupScreen from '@/containers/group/Group';
import HomeScreen from '@/containers/home/Home';
import NotificationScreen from '@/containers/notification/Notifications';
import OnboardScreen from '@/containers/onboard/OnboardScreen';
import ScanScreen from '@/containers/scan/ScanScreen';
import SettingScreen from '@/containers/setting/SettingScreen';
import MyTabBar from './MyTabBar';
// import Login from '@/containers/auth/Register';
import AddExpenseScreen from '@/containers/add-expense';
import GroupDetailScreen from '@/containers/group-detail';
import ContactScreen from '@/containers/Contact';
import Register from '@/containers/auth/Register';
import LoginScreen from '@/containers/auth/Login';
import SessionManager from '@/managers/SessionManager';
import { useAppStore } from '@/hooks/use-app-store';
import Logo from '@/assets/icons/logo.svg';

const Stack = createNativeStackNavigator();
const screenOptions = {headerShown: false};

const Tab = createBottomTabNavigator();
const SplashScreen = () => (
    <View style={styles.splashContainer}>
        <Logo width={180} height={60} style={styles.logo} />
    </View>
);

const RootStack = observer(() => {
    const appStore = useAppStore();

    useEffect(() => {
        SessionManager.initData(() => {
            appStore.setIsLoggedIn(!!SessionManager.accessToken && !!SessionManager.userInfo);
        }).finally(() => {
            // setLoading(false);
        });
    }, [appStore]);
   
    const HomeStack = useCallback(() => {
        return (
            <Stack.Navigator screenOptions={screenOptions}>
                <Stack.Screen name={ScreenNames.home} component={HomeScreen} />
                <Stack.Screen
                    name={ScreenNames.groupDetail}
                    component={GroupDetailScreen}
                />
                <Stack.Screen
                    name={ScreenNames.addExpense}
                    component={AddExpenseScreen}
                />
                <Stack.Screen
                    name={ScreenNames.listContact}
                    component={ContactScreen}
                />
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
                {/* <Stack.Screen name={ScreenNames.onboarding} component={OnboardScreen} /> */}
                <Stack.Screen name={ScreenNames.login} component={LoginScreen} />
                <Stack.Screen name={ScreenNames.register} component={Register} />

            </Stack.Navigator>
        );
    }, []);
    const renderTabBar = useCallback(
        (props: any) => <MyTabBar {...props} />, []);
    const getTabBarVisibility = useCallback((route: any) => {
        const routeName = getFocusedRouteNameFromRoute(route);
        if (
            routeName === undefined ||
            routeName === ScreenNames.home ||
            routeName === ScreenNames.group
        ) {
            return true;
        }
        return false;
    }, []);

    const getOption = useCallback(
        ({route}: any) => {
            return {
                tabBarStyle: {display: getTabBarVisibility(route) ? 'flex' : 'none'}
            } as any;
        },
        [getTabBarVisibility],
    );
    const Tabs = useCallback(() => {
        return (
            <Tab.Navigator
                initialRouteName=""
                screenOptions={({route}) => ({
                    tabBarStyle: {
                        display: 'none',
                        backgroundColor: 'red'
                    },
                    headerShown: false
                })}
                tabBar={renderTabBar}>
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

    if (appStore.isLoggedIn === null) {
        // Có thể trả về splash/loading ở đây
        return null;
    }

    return (
        <Stack.Navigator screenOptions={screenOptions}>
            {appStore.isLoggedIn ? (
                <Stack.Screen name={ScreenNames.tabs} component={Tabs} />
            ) : (
                <Stack.Screen name={ScreenNames.auth} component={LoginStack} />
            )}
        </Stack.Navigator>
    );
});

export default RootStack;
const styles = StyleSheet.create({
    splashContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff'
    },
    logo: {
        width: 120,
        height: 120,
        marginBottom: 32
    },
    indicator: {
        marginTop: 16
    }
});