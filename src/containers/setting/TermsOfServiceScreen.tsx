import React from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    StatusBar
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';

import { HeaderBar } from '@/components';
import { COLORS } from '@/theme';


const TermsOfServiceScreen = observer(() => {
    const { t } = useTranslation();

    return (
        <View style={styles.container}>
            <HeaderBar title={t('legal.termsOfService.title')} />
      
            <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Last Updated */}
                <Text style={styles.lastUpdated}>
                    {t('legal.termsOfService.lastUpdated')}
                </Text>

                {/* Introduction */}
                <Text style={styles.introduction}>
                    {t('legal.termsOfService.introduction')}
                </Text>

                {/* 1. Acceptance of Terms */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.acceptance.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.acceptance.content')}
                    </Text>
                </View>

                {/* 2. Description of Service */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.serviceDescription.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.serviceDescription.content')}
                    </Text>
                </View>

                {/* 3. User Accounts */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.userAccounts.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.userAccounts.content')}
                    </Text>
                </View>

                {/* 4. User Responsibilities */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.userResponsibilities.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.userResponsibilities.content')}
                    </Text>
                </View>

                {/* 5. Financial Transactions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.financialTransactions.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.financialTransactions.content')}
                    </Text>
                </View>

                {/* 6. Prohibited Activities */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.prohibitedActivities.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.prohibitedActivities.content')}
                    </Text>
                </View>

                {/* 7. Intellectual Property */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.intellectualProperty.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.intellectualProperty.content')}
                    </Text>
                </View>

                {/* 8. Privacy Policy */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.privacyPolicy.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.privacyPolicy.content')}
                    </Text>
                </View>

                {/* 9. Limitation of Liability */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.limitationOfLiability.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.limitationOfLiability.content')}
                    </Text>
                </View>

                {/* 10. Termination */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.termination.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.termination.content')}
                    </Text>
                </View>

                {/* 11. Changes to Terms */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.changesTo.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.changesTo.content')}
                    </Text>
                </View>

                {/* 12. Governing Law */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.governingLaw.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.governingLaw.content')}
                    </Text>
                </View>

                {/* Contact Information */}
                <View style={styles.contactSection}>
                    <Text style={styles.sectionTitle}>
                        {t('legal.termsOfService.contact.title')}
                    </Text>
                    <Text style={styles.sectionContent}>
                        {t('legal.termsOfService.contact.content')}
                    </Text>
          
                    <View style={styles.contactInfo}>
                        <Text style={styles.contactLabel}>
                            {t('legal.termsOfService.contactInfo.email')}: 
                            <Text style={styles.contactValue}> truonggiangdinh1862@gmail.com</Text>
                        </Text>
                        <Text style={styles.contactLabel}>
                            {t('legal.termsOfService.contactInfo.address')}: 
                            <Text style={styles.contactValue}>Tòa nhà VJCO GROUP, lô A10, D21 ngõ 11 Duy Tân, Cầu Giấy, Hà Nội</Text>
                        </Text>
                        <Text style={styles.contactLabel}>
                            {t('legal.termsOfService.contactInfo.phone')}: 
                            <Text style={styles.contactValue}> +84 353 989 788</Text>
                        </Text>
                    </View>
                </View>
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
    contentContainer: {
        padding: 20,
        paddingBottom: 40
    },
    lastUpdated: {
        fontSize: 14,
        color: COLORS.GRAY_700,
        // fontFamily: ,
        marginBottom: 20,
        textAlign: 'center',
        fontStyle: 'italic'
    },
    introduction: {
        fontSize: 16,
        // color: Colors.black,
        // fontFamily: Fonts.regular,
        lineHeight: 24,
        marginBottom: 24,
        textAlign: 'justify'
    },
    section: {
        marginBottom: 24
    },
    sectionTitle: {
        fontSize: 18,
        color: COLORS.BLACK,
        marginBottom: 12,
        lineHeight: 24
    },
    sectionContent: {
        fontSize: 15,
        color: COLORS.BLACK,
        // fontFamily: Fonts.regular,
        lineHeight: 22,
        textAlign: 'justify'
    },
    contactSection: {
        marginTop: 20,
        paddingTop: 20,
        borderTopWidth: 1,
        // borderTopColor: COLORS.lightGray
    },
    contactInfo: {
        marginTop: 16,
        padding: 16,
        // backgroundColor: Colors.lightBlue,
        borderRadius: 8
    },
    contactLabel: {
        fontSize: 14,
        // color: Colors.black,
        // fontFamily: Fonts.medium,
        marginBottom: 8
    },
    contactValue: {
        fontSize: 14,
        // color: Colors.primary,
        // fontFamily: Fonts.regular
    }
});

export default TermsOfServiceScreen;
