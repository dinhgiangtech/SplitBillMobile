import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    StatusBar
} from 'react-native';
import { observer } from 'mobx-react';
import { useTranslation } from 'react-i18next';

import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import HeaderBar from '@/components/header';
import { Touchable } from '@/components/elements/touchable';
import { useLanguage } from '@/i18n/LanguageProvider';
import Navigator from '@/routers/Navigator';
import IconCheck from '@/assets/icons/check.svg';

const SelectLanguageScreen = observer(() => {
    const { t } = useTranslation();
    const { currentLanguage, changeLanguage } = useLanguage();

    const languages = [
        {
            code: 'vi',
            name: 'Tiếng Việt',
            englishName: 'Vietnamese',
            flag: '🇻🇳'
        },
        {
            code: 'en',
            name: 'English',
            englishName: 'English',
            flag: '🇺🇸'
        }
    ];

    const handleLanguageSelect = async (languageCode: string) => {
        if (languageCode !== currentLanguage) {
            await changeLanguage(languageCode);
            // Quay lại màn hình trước sau khi đổi ngôn ngữ
            Navigator.goBack();
        }
    };

    const renderLanguageItem = (language: any) => {
        const isSelected = language.code === currentLanguage;
        
        return (
            <Touchable
                key={language.code}
                style={[
                    styles.languageItem,
                    isSelected && styles.selectedLanguageItem
                ]}
                onPress={() => handleLanguageSelect(language.code)}
            >
                <View style={styles.languageInfo}>
                    <Text style={styles.flag}>{language.flag}</Text>
                    <View style={styles.languageText}>
                        <Text style={[
                            styles.languageName,
                            isSelected && styles.selectedLanguageName
                        ]}>
                            {language.name}
                        </Text>
                        <Text style={[
                            styles.languageEnglishName,
                            isSelected && styles.selectedLanguageEnglishName
                        ]}>
                            {language.englishName}
                        </Text>
                    </View>
                </View>
                
                {isSelected && (
                    <View style={styles.checkIconContainer}>
                        <IconCheck width={20} height={20} color={COLORS.BLUE_500} />
                    </View>
                )}
            </Touchable>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.WHITE} />
            <HeaderBar 
                title={t('settings.selectLanguage')}
            />
            
            <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <Text style={styles.title}>{t('settings.selectLanguage')}</Text>
                    <Text style={styles.subtitle}>{t('settings.selectLanguageDescription')}</Text>
                </View>

                <View style={styles.languageList}>
                    {languages.map(renderLanguageItem)}
                </View>

                <View style={styles.bottomSpacing} />
            </ScrollView>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    scrollView: {
        flex: 1
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 40
    },
    header: {
        marginTop: 20,
        marginBottom: 30,
        alignItems: 'center'
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.GRAY_900,
        textAlign: 'center',
        marginBottom: 8,
        fontFamily: Configs.FontFamily.bold
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.GRAY_500,
        textAlign: 'center',
        fontFamily: Configs.FontFamily.regular
    },
    languageList: {
        marginTop: 20
    },
    languageItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 20,
        paddingHorizontal: 16,
        backgroundColor: COLORS.WHITE,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 2,
        borderColor: COLORS.GRAY_100
    },
    selectedLanguageItem: {
        borderColor: COLORS.BLUE_500,
        backgroundColor: COLORS.BLUE_50
    },
    languageInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1
    },
    flag: {
        fontSize: 24,
        marginRight: 16
    },
    languageText: {
        flex: 1
    },
    languageName: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.GRAY_900,
        marginBottom: 4,
        fontFamily: Configs.FontFamily.semiBold
    },
    selectedLanguageName: {
        color: COLORS.BLUE_600
    },
    languageEnglishName: {
        fontSize: 14,
        color: COLORS.GRAY_500,
        fontFamily: Configs.FontFamily.regular
    },
    selectedLanguageEnglishName: {
        color: COLORS.BLUE_500
    },
    checkIconContainer: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center'
    },
    bottomSpacing: {
        height: 30
    }
});

export default SelectLanguageScreen;
