import React from 'react';
import { StyleSheet, View, Text, Button } from 'react-native';
import { observer } from 'mobx-react';

import { COLORS, Styles } from '@/theme';
import SessionManager from '@/managers/SessionManager';
import { useAppStore } from '@/hooks/use-app-store';

const SettingScreen = observer(() => {
    const appStore = useAppStore();
    const onLogout = () => {
        SessionManager.logout();
        appStore.setIsLoggedIn(false);
    };
    return (
        <View style={styles.container}>
            <Text style={styles.txtTitle}>SettingScreen</Text>
            <Button title="Logout" onPress={onLogout} color={COLORS.RED || 'red'} />
        </View>
    );
});

export default SettingScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    txtTitle: {
        ...Styles.typography.heading.h1_medium
    }
});

