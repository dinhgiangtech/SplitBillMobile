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

const TermsOfService = observer(() => {
    const { t } = useTranslation();

    return (
        <View style={styles.container}>
            <HeaderBar 
                title={t('legal.termsOfService.title')}
            />
            
            <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>{t('legal.termsOfService.title')}</Text>
                    <Text style={styles.lastUpdated}>{t('legal.termsOfService.lastUpdated')}</Text>
                </View>

                {/* Introduction */}
                <View style={styles.section}>
                    <Text style={styles.content}>
                        {t('legal.termsOfService.introduction')}
                    </Text>
                </View>

                {/* 1. Acceptance of Terms */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.acceptance.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.acceptance.content')}</Text>
                </View>

                {/* 2. Description of Service */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.serviceDescription.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.serviceDescription.content')}</Text>
                </View>

                {/* 3. User Accounts */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.userAccounts.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.userAccounts.content')}</Text>
                </View>

                {/* 4. User Responsibilities */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.userResponsibilities.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.userResponsibilities.content')}</Text>
                </View>

                {/* 5. Financial Transactions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.financialTransactions.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.financialTransactions.content')}</Text>
                </View>

                {/* 6. Prohibited Activities */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.prohibitedActivities.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.prohibitedActivities.content')}</Text>
                </View>

                {/* 7. Intellectual Property */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.intellectualProperty.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.intellectualProperty.content')}</Text>
                </View>

                {/* 8. Privacy Policy */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.privacyPolicy.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.privacyPolicy.content')}</Text>
                </View>

                {/* 9. Limitation of Liability */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.limitationOfLiability.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.limitationOfLiability.content')}</Text>
                </View>

                {/* 10. Termination */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.termination.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.termination.content')}</Text>
                </View>

                {/* 11. Changes to Terms */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.changesTo.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.changesTo.content')}</Text>
                </View>

                {/* 12. Governing Law */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.governingLaw.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.governingLaw.content')}</Text>
                </View>

                {/* Contact Information */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('legal.termsOfService.contact.title')}</Text>
                    <Text style={styles.content}>{t('legal.termsOfService.contact.content')}</Text>
                    
                    <View style={styles.contactInfo}>
                        <Text style={styles.contactText}>{t('legal.termsOfService.contactInfo.email')}: support@splitty.com</Text>
                        <Text style={styles.contactText}>{t('legal.termsOfService.contactInfo.address')}: 123 Nguyễn Văn Cừ, Quận 5, TP.HCM</Text>
                        <Text style={styles.contactText}>{t('legal.termsOfService.contactInfo.phone')}: +84 123 456 789</Text>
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

export default TermsOfService; 