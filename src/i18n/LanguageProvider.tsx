/* global console: true */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import AsyncStorage from '@react-native-community/async-storage';

import i18n from './index';

// Tạo context để lưu trữ và cập nhật ngôn ngữ
interface LanguageContextType {
    currentLanguage: string;
    changeLanguage: (language: string) => Promise<void>;
    isReady: boolean;
}

const LANGUAGE_KEY = 'app_language';

const LanguageContext = createContext<LanguageContextType>({
    currentLanguage: 'vi',
    changeLanguage: async () => {},
    isReady: false
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentLanguage, setCurrentLanguage] = useState(i18n.language);
    const [isReady, setIsReady] = useState(false);

    // Lấy ngôn ngữ đã lưu từ AsyncStorage khi khởi động
    useEffect(() => {
        const loadLanguage = async () => {
            try {
                const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
                if (savedLanguage) {
                    await i18n.changeLanguage(savedLanguage);
                    setCurrentLanguage(savedLanguage);
                }
                setIsReady(true);
            } catch (error) {
                // eslint-disable-next-line no-console
                console.error('Failed to load language:', error);
                setIsReady(true);
            }
        };
        
        loadLanguage();
    }, []);

    // Hàm đổi ngôn ngữ và lưu vào AsyncStorage
    const changeLanguage = async (language: string) => {
        try {
            await i18n.changeLanguage(language);
            await AsyncStorage.setItem(LANGUAGE_KEY, language);
            setCurrentLanguage(language);
        } catch (error) {
            // eslint-disable-next-line no-console
            console.error('Failed to change language:', error);
        }
    };

    // Nếu chưa load xong ngôn ngữ, có thể hiển thị màn hình loading
    if (!isReady) {
        return null; // Hoặc component loading
    }

    return (
        <LanguageContext.Provider value={{ currentLanguage, changeLanguage, isReady }}>
            <I18nextProvider i18n={i18n}>
                {children}
            </I18nextProvider>
        </LanguageContext.Provider>
    );
}; 