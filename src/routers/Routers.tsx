import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import SplashScreen from 'react-native-splash-screen';

import { NetworkProvider } from '@/providers/network-provider';
import { NotifyProvider } from '@/providers/notify-provider';
import { COLORS } from '@/theme';
import { LanguageProvider } from '../i18n/LanguageProvider';
import { AppStoreProvider } from '../providers/app-provider';
import { PopupsProvider } from '../providers/popups-provider';
import { navigationRef } from './Navigator';
import RootStack from './RootStack';

const MyTheme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        background: COLORS.WHITE
    }
};

const App = () => {
    const [isAppReady, setIsAppReady] = useState(false);

    useEffect(() => {
        // Hide splash screen after app is ready
        const timer = setTimeout(() => {
            SplashScreen.hide();
            setIsAppReady(true);
        }, 2000); // Show splash for 2 seconds

        return () => clearTimeout(timer);
    }, []);

    return (
        <AppStoreProvider>
            <NetworkProvider>
                <LanguageProvider>
                    <PopupsProvider>
                        <NotifyProvider>
                            <NavigationContainer ref={navigationRef} theme={MyTheme}>
                                <RootStack/>
                            </NavigationContainer>
                        </NotifyProvider>
                    </PopupsProvider>
                </LanguageProvider>
            </NetworkProvider>
        </AppStoreProvider>
    );
};

export default App;

