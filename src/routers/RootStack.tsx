import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {getFocusedRouteNameFromRoute} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {observer} from 'mobx-react';
import React, {useCallback, useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {StyleSheet, View, ActivityIndicator, StatusBar} from 'react-native';
import SplashScreen from 'react-native-splash-screen';

import {COLORS} from '@/theme';
import ScreenNames, {TabNames} from '@/commons/ScreenNames';
import GroupScreen from '@/containers/group/Group';
import HomeScreen from '@/containers/home/Home';
import NotificationScreen from '@/containers/notification/Notifications';
import ScanScreen from '@/containers/scan/ScanScreen';
import SettingScreen from '@/containers/setting/SettingScreen';
import MyTabBar from './MyTabBar';
// import Login from '@/containers/auth/Register';
import Logo from '@/assets/icons/logo.svg';
import {Events} from '@/commons/constants';
import ContactScreen from '@/containers/Contact';
import AddExpenseScreen from '@/containers/add-expense';
import AddMemberScreen from '@/containers/add-member';
import AddContactScreen from '@/containers/add-member/AddContactScreen';
import LoginScreen from '@/containers/auth/Login';
import Register from '@/containers/auth/Register';
import CreateGroupScreen from '@/containers/create-group';
import GroupDetailScreen from '@/containers/group-detail';
import {useAppStore} from '@/hooks/use-app-store';
import SessionManager from '@/managers/SessionManager';
import {EventEmitter} from '@/utils/EventEmitter';
import ToastUtils from '@/utils/ToastUtils';
import AddMemberFromContactsScreen from '@/containers/add-member/AddMemberFromContactsScreen';
import SettingGroup from '@/containers/add-member/SettingGroup';
import BalancesScreen from '@/containers/group-detail/BalancesScreen';
import ExpenseDetail from '@/containers/group-detail/ExpenseDetail';
import SettleDebtScreen from '@/containers/group-detail/SettleDebtScreen';
import SettleDetailScreen from '@/containers/group-detail/SettleDetailScreen';
import JoinGroupScreen from '@/containers/group/JoinGroup';
import EditProfileScreen from '@/containers/setting/EditProfileScreen';
import PrivacyPolicyScreen from '@/containers/setting/PrivacyPolicyScreen';
import TermsOfServiceScreen from '@/containers/setting/TermsOfServiceScreen';
import SelectLanguageScreen from '@/containers/setting/SelectLanguageScreen';
const Stack = createNativeStackNavigator();
const screenOptions = {headerShown: false};

const Tab = createBottomTabNavigator();
const SplashInintScreen = () => (
    <View style={styles.splashContainer}>
        <Logo width={180} height={60} style={styles.logo} />
        <ActivityIndicator
            size="large"
            color={COLORS.BLUE_500}
            style={styles.indicator}
        />
    </View>
);

const RootStack = observer(() => {
    const appStore = useAppStore();
    const {t} = useTranslation();
    const [isInitializing, setIsInitializing] = useState(true);
    // console.log("fff")

    // Xử lý khởi tạo session
    useEffect(() => {
    // SplashScreen.hide();
        const initializeApp = async () => {
            if (!isInitializing) return; // Prevent multiple initializations

            try {
                await SessionManager.initData();
                const hasAuth =
          !!SessionManager.accessToken && !!SessionManager.userInfo;
                appStore.setIsLoggedIn(hasAuth);
                setIsInitializing(false);
            } catch (error) {
                appStore.setIsLoggedIn(false);
                setIsInitializing(false);
            } finally {
                SplashScreen.hide();
                setIsInitializing(false);
            }
        };

        initializeApp();
    }, [appStore, isInitializing]);

    useEffect(() => {
    // Hide splash screen after app is ready
        const timer = setTimeout(() => {
            SplashScreen.hide();
        }, 2000); // Show splash for 2 seconds

        return () => clearTimeout(timer);
    }, []);

    // Xử lý logout
    // useEffect(() => {
    //     const logoutListener = EventEmitter.addListener(Events.LOGOUT, async () => {
    //         try {
    //             setIsInitializing(true); // Prevent interaction during logout
    //             ToastUtils.showErrorToast(t('errors.sessionExpired'));

    //             // Cleanup session
    //             await SessionManager.logout();

    //             // Reset app state
    //             appStore.setIsLoggedIn(false);
    //         } catch (error) {
    //             // Ensure logout even if there's an error
    //             appStore.setIsLoggedIn(false);
    //         } finally {
    //             setIsInitializing(false);
    //         }
    //     });

    //     return () => {
    //         logoutListener.remove();
    //     };
    // }, [appStore, t]);

    // Show splash screen while initializing
    // if (isInitializing) {
    //     return <SplashScreen />;
    // }

    const HomeStack = useCallback(() => {
        return (
            <Stack.Navigator screenOptions={screenOptions}>
                <Stack.Screen name={ScreenNames.home} component={HomeScreen} />
                <Stack.Screen
                    name={ScreenNames.createGroup}
                    component={CreateGroupScreen}
                />
                <Stack.Screen
                    name={ScreenNames.groupDetail}
                    component={GroupDetailScreen}
                />
                <Stack.Screen
                    name={ScreenNames.addMember}
                    component={AddMemberScreen}
                />
                <Stack.Screen
                    name={ScreenNames.addContact}
                    component={AddContactScreen}
                />

                <Stack.Screen
                    name={ScreenNames.addExpense}
                    component={AddExpenseScreen}
                />
                <Stack.Screen
                    name={ScreenNames.listContact}
                    component={ContactScreen}
                />
                <Stack.Screen
                    name={ScreenNames.addMemberFromContacts}
                    component={AddMemberFromContactsScreen}
                />
                <Stack.Screen
                    name={ScreenNames.settingGroup}
                    component={SettingGroup}
                />
                <Stack.Screen name={ScreenNames.balances} component={BalancesScreen} />
                <Stack.Screen
                    name={ScreenNames.expenseDetail}
                    component={ExpenseDetail}
                />
                <Stack.Screen
                    name={ScreenNames.settleDebt}
                    component={SettleDebtScreen}
                />
                <Stack.Screen
                    name={ScreenNames.settleDetail}
                    component={SettleDetailScreen}
                />
                <Stack.Screen
                    name={ScreenNames.joinGroup}
                    component={JoinGroupScreen}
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
                <Stack.Screen
                    name={ScreenNames.expenseDetail}
                    component={ExpenseDetail}
                />
                <Stack.Screen
                    name={ScreenNames.groupDetail}
                    component={GroupDetailScreen}
                />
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
                <Stack.Screen
                    name={ScreenNames.profile}
                    component={EditProfileScreen}
                />
                <Stack.Screen
                    name={ScreenNames.privacyPolicy}
                    component={PrivacyPolicyScreen}
                />
                <Stack.Screen
                    name={ScreenNames.termsOfService}
                    component={TermsOfServiceScreen}
                />
                <Stack.Screen
                    name={ScreenNames.selectLanguage}
                    component={SelectLanguageScreen}
                />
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
    const renderTabBar = useCallback((props: any) => <MyTabBar {...props} />, []);
    const getTabBarVisibility = useCallback((route: any) => {
        const routeName = getFocusedRouteNameFromRoute(route);
        if (
            routeName === undefined ||
      routeName === ScreenNames.home ||
      routeName === ScreenNames.group
        ) {
            return true;
        }
        // Ẩn tab bar cho các màn hình setting
        if (
            routeName === ScreenNames.profile ||
      routeName === ScreenNames.privacyPolicy ||
      routeName === ScreenNames.termsOfService ||
      routeName === ScreenNames.selectLanguage
        ) {
            return false;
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
                    name={TabNames.homeTab}
                    component={HomeStack}
                    options={getOption}
                />
                <Tab.Screen
                    name={TabNames.groupTab}
                    component={GroupStack}
                    options={getOption}
                />
                <Tab.Screen
                    name={TabNames.scanTab}
                    component={ScanStack}
                    options={getOption}
                />
                <Tab.Screen
                    name={TabNames.notificationTab}
                    component={NotificationStack}
                    options={getOption}
                />
                <Tab.Screen
                    name={TabNames.settingTab}
                    component={SettingStack}
                    options={getOption}
                />
            </Tab.Navigator>
        );
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // if (appStore.isLoggedIn === null) {
    //     // Có thể trả về splash/loading ở đây
    //     return null;
    // }

    return (
        <Stack.Navigator screenOptions={screenOptions}>
            {isInitializing ? (
                <Stack.Screen
                    name={'SplashScreen'}
                    component={SplashInintScreen}
                />
            ) : appStore.isLoggedIn ? (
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
        backgroundColor: COLORS.WHITE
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
