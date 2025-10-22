import RNNetInfo from '@react-native-community/netinfo';
import { observer, useLocalObservable } from 'mobx-react';
import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, AndroidVisibility, EventType } from '@notifee/react-native';

import { NotifyContext } from './context';
import Navigator from '@/routers/Navigator';
import ScreenNames, { TabNames } from '@/commons/ScreenNames';

export const NotifyProvider = ({ children }: any) => {
    // const  = useLocalObservable(() => ({}));

    useEffect(() => {
        // Create channel first, before anything else
        createChannel();
        requestUserPermission();
        setupNotifeeListeners();
    }, []);

    const createChannel = async () => {
        try {
            console.log('🔔 Creating notification channel with Notifee...');
            
            const channelId = await notifee.createChannel({
                id: 'default',
                name: 'Thông báo SplitBill',
                description: 'Nhận thông báo từ ứng dụng SplitBill',
                importance: AndroidImportance.HIGH,
                visibility: AndroidVisibility.PUBLIC,
                sound: 'default',
                vibration: true,
                lights: true,
                lightColor: '#0066FF'
            });
            
            console.log('✅ Notification channel created:', channelId);
        } catch (error) {
            console.log('❌ Error creating channel:', error);
        }
    };

    const setupNotifeeListeners = () => {
        // Handle notification events
        const unsubscribe = notifee.onForegroundEvent(({ type, detail }) => {
            switch (type) {
                case EventType.DISMISSED:
                    console.log('👋 User dismissed notification', detail.notification);
                    break;
                case EventType.PRESS:
                    console.log('👆 User pressed notification', detail.notification);
                    Navigator.navigateToDeepScreen([ScreenNames.tabs, TabNames.homeTab], ScreenNames.notification);
                    break;
            }
        });

        return unsubscribe;
    };

    const requestUserPermission = async () => {
        try {
            console.log('🔐 Requesting FCM permission...');
            const authStatus = await messaging().requestPermission({
                alert: true,
                announcement: false,
                badge: true,
                carPlay: false,
                provisional: false,
                sound: true
            });
            
            const enabled = authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                           authStatus === messaging.AuthorizationStatus.PROVISIONAL;
        
            // console.log('🔐 FCM Permission status:', authStatus, 'Enabled:', enabled);
            
            // Request Notifee permission for Android 13+
            const notifeeSettings = await notifee.requestPermission();
            console.log('🔔 Notifee permission:', notifeeSettings);
            
        } catch (error) {
            console.log('❌ Permission error:', error);
        }
    };

    useEffect(() => {
        console.log('🚀 Setting up FCM messaging...');
        getToken();
        
        const unsubscribe = messaging().onMessage(async (remoteMessage) => {
            console.log('📨 FCM Message received!', remoteMessage);
            console.log('📨 Title:', remoteMessage?.notification?.title);
            console.log('📨 Body:', remoteMessage?.notification?.body);
            
            try {
                // Display notification using Notifee
                await notifee.displayNotification({
                    title: remoteMessage?.notification?.title || 'Thông báo',
                    body: remoteMessage?.notification?.body || 'Bạn có thông báo mới',
                    android: {
                        channelId: 'default',
                        importance: AndroidImportance.HIGH,
                        pressAction: {
                            id: 'default'
                        },
                        sound: 'default',
                        vibrationPattern: [300, 500],
                        lights: ['#0066FF', 300, 1000]
                    }
                });
                console.log('✅ Notification displayed successfully');
            } catch (error) {
                console.log('❌ Error displaying notification:', error);
            }
        });
        
        messaging().setBackgroundMessageHandler(async (remoteMessage) => {
            console.log('📨 Background message:', remoteMessage);
        });
        
        messaging().onNotificationOpenedApp((remoteMessage) => {
            console.log('📱 App opened from notification:', remoteMessage);
            if (remoteMessage) {
                // Navigate to notification screen
            }
        });
        
        messaging()
            .getInitialNotification()
            .then((remoteMessage) => {
                console.log('📱 Initial notification:', remoteMessage);
                if (remoteMessage) {
                    // Navigate to notification screen
                }
            });
            
        return unsubscribe;
    }, []);

    const getToken = useCallback(() => {
        console.log('🔑 Getting FCM token...');
        messaging().getToken()
            .then(fcmToken => {
                if(fcmToken) {
                    console.log('✅ FCM Token:', fcmToken);
                    console.log('🎯 Copy this token for testing!');
                } else {
                    console.log('❌ No FCM token available');
                } 
            }).catch(error => {
                console.log('❌ FCM Token error:', error);
            });
    }, []);

    return (
        <NotifyContext.Provider value={{}}>
            {children}
        </NotifyContext.Provider>
    );
}
