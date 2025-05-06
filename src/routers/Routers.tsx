import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';

import { NetworkProvider } from '@/providers/network-provider';
import { COLORS } from '@/theme';
import { AppStoreProvider } from '../providers/app-provider';
import { PopupsProvider } from '../providers/popups-provider';
import { navigationRef } from './Navigator';
import RootStack from './RootStack';
import { LanguageProvider } from '../i18n/LanguageProvider';
import { Logo } from '@/assets/icons/logo.svg';
import SessionManager from '@/managers/SessionManager';
import { useAppStore } from '@/hooks';
const MyTheme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        background: COLORS.WHITE
    }
};
const SplashScreen = () => {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
            <Logo width={180} height={60} />
        </View>
    );
};

const App = () => {
    return (
        <AppStoreProvider>
            <NetworkProvider>
                <LanguageProvider>
                    <PopupsProvider>
                        <NavigationContainer ref={navigationRef} theme={MyTheme}>
                            <RootStack/>
                        </NavigationContainer>
                    </PopupsProvider>
                </LanguageProvider>
            </NetworkProvider>
        </AppStoreProvider>
    );
};

export default App;

