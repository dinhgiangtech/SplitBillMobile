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
import HeaderBar from '@/components/header';

const PrivacyPolicyScreen = observer(() => {
    const { t } = useTranslation();

    return (
        <View style={styles.container}>
            <HeaderBar 
                title={t('legal.privacyPolicy.title')}
            />
            
            <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>{t('legal.privacyPolicy.title')}</Text>
                    <Text style={styles.lastUpdated}>{t('legal.privacyPolicy.lastUpdated')}</Text>
                </View>

                {/* Introduction */}
                <View style={styles.section}>
                    <Text style={styles.content}>
                        {t('legal.privacyPolicy.introduction')}
                    </Text>
                </View>

                {/* Information We Collect */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.dataCollection.title')}</Text>
                    
                    <Text style={styles.subTitle}>{t('legal.privacyPolicy.dataCollection.personalInfo.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.dataCollection.personalInfo.content')}</Text>
                    
                    <Text style={styles.subTitle}>{t('legal.privacyPolicy.dataCollection.expenseInfo.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.dataCollection.expenseInfo.content')}</Text>
                    
                    <Text style={styles.subTitle}>{t('legal.privacyPolicy.dataCollection.deviceInfo.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.dataCollection.deviceInfo.content')}</Text>
                </View>

                {/* How We Use Information */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.dataUsage.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.dataUsage.content')}</Text>
                </View>

                {/* Information Sharing */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.dataSharing.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.dataSharing.content')}</Text>
                </View>

                {/* Data Security */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.dataSecurity.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.dataSecurity.content')}</Text>
                </View>

                {/* Your Rights */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.userRights.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.userRights.content')}</Text>
                </View>

                {/* Data Retention */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.dataRetention.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.dataRetention.content')}</Text>
                </View>

                {/* Third Party Services */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.thirdParty.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.thirdParty.content')}</Text>
                </View>

                {/* Children's Privacy */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.childrenPrivacy.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.childrenPrivacy.content')}</Text>
                </View>

                {/* Changes to Privacy Policy */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.policyChanges.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.policyChanges.content')}</Text>
                </View>

                {/* Contact Information */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.privacyPolicy.contact.title')}</Text>
                    <Text style={styles.content}>{t('legal.privacyPolicy.contact.content')}</Text>
                    
                    <View style={styles.contactInfo}>
                        <Text style={styles.contactText}>{t('legal.privacyPolicy.contactInfo.email')}: truonggiangdinh1862@gmail.com</Text>
                        <Text style={styles.contactText}>{t('legal.privacyPolicy.contactInfo.address')}: Tòa nhà VJCO GROUP, lô A10, D21 ngõ 11 Duy Tân, Cầu Giấy, Hà Nội</Text>
                        <Text style={styles.contactText}>{t('legal.privacyPolicy.contactInfo.phone')}: +84 353 989 788</Text>
                    </View>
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
        flex: 1,
        paddingBottom: 20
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
        marginBottom: 8
    },
    lastUpdated: {
        fontSize: 14,
        color: COLORS.GRAY_500,
        textAlign: 'center'
    },
    section: {
        marginBottom: 25
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.GRAY_900,
        marginBottom: 12,
        lineHeight: 24
    },
    subTitle: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.GRAY_800,
        marginTop: 15,
        marginBottom: 8,
        lineHeight: 22
    },
    content: {
        fontSize: 15,
        color: COLORS.GRAY_700,
        lineHeight: 22,
        textAlign: 'justify'
    },
    contactInfo: {
        marginTop: 15,
        padding: 15,
        backgroundColor: COLORS.GRAY_50,
        borderRadius: 8,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.BLUE_500
    },
    contactText: {
        fontSize: 14,
        color: COLORS.GRAY_700,
        marginBottom: 5,
        lineHeight: 20
    },
    bottomSpacing: {
        height: 30
    }
});

export default PrivacyPolicyScreen;
