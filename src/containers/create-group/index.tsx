import React, {useState} from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Image,
    Alert,
    Dimensions,
    Animated,
    Pressable,
    Platform,
    ActivityIndicator
} from 'react-native';
import {observer} from 'mobx-react';
import {useTranslation} from 'react-i18next';
import * as ImagePicker from 'react-native-image-picker';

import {HeaderBar} from '@/components';
import {COLORS} from '@/theme';
import {Configs} from '@/commons/Configs';
import Navigator from '@/routers/Navigator';
import ToastUtils from '@/utils/ToastUtils';
import IcCamera from '@/assets/icons/ic_camera.svg';
import { useAppStore } from '@/hooks';
import ScreenNames from '@/commons/ScreenNames';
import IcPlane from '@/assets/icons/plane-solid.svg';
import IcHome from '@/assets/icons/home-solid.svg';
import IcCouple from '@/assets/icons/heart-solid.svg';
import IcParty from '@/assets/icons/beer-solid.svg';
import IcCompany from '@/assets/icons/work-solid.svg';
import IcOther from '@/assets/icons/pen-solid.svg';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const BUTTON_WIDTH = (SCREEN_WIDTH - 48) / 2; // 48 = padding left 16 + padding right 16 + gap 16

const CURRENCIES = [
    {code: 'VND', symbol: '₫', name: 'Vietnamese Dong'},
    {code: 'USD', symbol: '$', name: 'US Dollar'},
    {code: 'EUR', symbol: '€', name: 'Euro'},
    {code: 'GBP', symbol: '£', name: 'British Pound'},
    {code: 'JPY', symbol: '¥', name: 'Japanese Yen'},
    {code: 'KRW', symbol: '₩', name: 'Korean Won'}
];

interface GroupData {
    name: string;
    category: 'Trip' | 'Home' | 'Couple' | 'Party' | 'Company' | 'Other';
    currencyType: string;
    image: string;
}

const CreateGroupScreen = observer(() => {
    const {t} = useTranslation();
    const [isUploading, setIsUploading] = useState(false);
    
    const [groupData, setGroupData] = useState<GroupData>({
        name: '',
        category: 'Trip',
        currencyType: 'VND',
        image: ''
    });     
    const [showCurrencyTooltip, setShowCurrencyTooltip] = useState(false);
    const tooltipAnim = React.useRef(new Animated.Value(0)).current;
    const appStore = useAppStore();

    const openTooltip = () => {
        setShowCurrencyTooltip(true);
        Animated.timing(tooltipAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true
        }).start();
    };
    const closeTooltip = () => {
        Animated.timing(tooltipAnim, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true
        }).start(() => setShowCurrencyTooltip(false));
    };

    const handleImagePicker = async () => {
        try {
            const response = await ImagePicker.launchImageLibrary({
                mediaType: 'photo',
                quality: 0.8,
                selectionLimit: 1
            });

            if (response.didCancel) {
                return;
            }

            if (response.errorCode) {
                ToastUtils.showErrorToast(response.errorMessage || t('common.unknownError'));
                return;
            }

            if (response.assets?.[0]?.uri) {
                try {
                    setIsUploading(true);
                    const result = await appStore.apiServices.imageServices.uploadImage(response.assets[0].uri);
                    // console.log("result", result);

                    if(result.success) {
                        setGroupData(prev => ({
                            ...prev,
                            image: result?.url
                        }));
                    }
                } catch (error: any) {
                    ToastUtils.showErrorToast(error?.message || t('common.uploadFailed'));
                } finally {
                    setIsUploading(false);
                }
            }
        } catch (error: any) {
            ToastUtils.showErrorToast(error?.message || t('common.unknownError'));
            setIsUploading(false);
        }
    };

    const handleCreateGroup = async () => {
        try {
            if (!groupData.name.trim()) {
                ToastUtils.showErrorToast(t('createGroup.validation.groupName.required'));
                return;
            }
            

            // Call API to create group here
            const response = await appStore.apiServices.groupServices.createGroup(groupData);
            // console.log('response', response);
            if(response.errorCode===0) {
                ToastUtils.showSuccessToast(t('createGroup.success.createGroup'));
                Navigator.replaceScreen(ScreenNames.groupDetail, {group: response.data});
                // Navigator.goBack();
            } else {
                ToastUtils.showErrorToast(t('createGroup.error.createGroup'));
            }
            // Handle success
            // ToastUtils.showSuccessToast(t('createGroup.success'));
            // Navigator.goBack();
        } catch (error) {
            ToastUtils.showErrorToast(t('common.unknownError'));
        }
    };

    const groupTypes = [
        {id: 'Trip', icon: IcPlane, label: t('createGroup.type.trip')},
        {id: 'Home', icon: IcHome, label: t('createGroup.type.home')},
        {id: 'Couple', icon: IcCouple, label: t('createGroup.type.couple')},
        {id: 'Party', icon: IcParty, label: t('createGroup.type.party')},
        {id: 'Company', icon: IcCompany, label: t('createGroup.type.company')},
        {id: 'Other', icon: IcOther, label: t('createGroup.type.other')}
    ];
    // console.log("groupData", groupData);

    return (
        <View style={styles.container}>
            <HeaderBar 
                title={t('createGroup.title')} 
                hasBack
                rightComponent={
                    <TouchableOpacity onPress={handleCreateGroup}>
                        <Text style={styles.doneText}>{t('common.done')}</Text>
                    </TouchableOpacity>
                }
            />
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Group Name & Image Section */}
                <View style={styles.section}>
                    <View style={styles.nameImageContainer}>
                        <TouchableOpacity 
                            style={styles.imageContainer}
                            onPress={handleImagePicker}
                            activeOpacity={0.7}
                            disabled={isUploading}
                        >
                            {isUploading ? (
                                <View style={styles.loadingContainer}>
                                    <ActivityIndicator color={COLORS.BLUE_500} />
                                </View>
                            ) : groupData.image ? (
                                <Image 
                                    source={{uri: groupData.image}} 
                                    style={styles.groupImage}
                                    resizeMode="cover"
                                />
                            ) : (
                                <View style={styles.imagePlaceholder}>
                                    <IcCamera width={24} height={24} color={COLORS.GRAY_500} />
                                </View>
                            )}
                        </TouchableOpacity>
                        <View style={styles.nameContainer}>
                            <Text style={styles.nameLabel}>{t('createGroup.groupName.label')}</Text>
                            <TextInput
                                style={styles.nameInput}
                                value={groupData.name}
                                onChangeText={text => setGroupData(prev => ({...prev, name: text}))}
                                placeholder={t('createGroup.groupName.placeholder')}
                                placeholderTextColor={COLORS.GRAY_400}
                                maxLength={50}
                            />
                        </View>
                    </View>
                </View>

                {/* Type Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('createGroup.type.title')}</Text>
                    <View style={styles.typeContainer}>
                        {groupTypes.map(type => (
                            <TouchableOpacity
                                key={type.id}
                                style={[
                                    styles.typeButton,
                                    groupData.category === type.id && styles.typeButtonActive
                                ]}
                                onPress={() => setGroupData(prev => ({...prev, category: type.id as GroupData['category']}))}
                                activeOpacity={0.7}
                            >
                                <View style={[
                                    styles.iconContainer,
                                    groupData.category === type.id && styles.iconContainerActive
                                ]}>
                                    <type.icon 
                                        width={32} 
                                        height={32} 
                                        fill={groupData.category === type.id ? COLORS.WHITE : COLORS.GRAY_100} 
                                    />
                                </View>
                                <Text style={[
                                    styles.typeLabel,
                                    groupData.category === type.id && styles.typeLabelActive
                                ]}>
                                    {type.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Currency Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('createGroup.currency.title')}</Text>
                    <TouchableOpacity 
                        style={styles.currencySelector}
                        activeOpacity={0.7}
                        onPress={openTooltip}
                    >
                        <View style={styles.currencyInfo}>
                            <Text style={styles.currencySymbol}>
                                {CURRENCIES.find(c => c.code === groupData.currencyType)?.symbol || '₫'}
                            </Text>
                            <View style={styles.currencyTextContainer}>
                                <Text style={styles.currencyCode}>{groupData.currencyType}</Text>
                                <Text style={styles.currencyName}>
                                    {CURRENCIES.find(c => c.code === groupData.currencyType)?.name || 'Vietnamese Dong'}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.currencyArrowContainer}>
                            <Text style={styles.currencyArrow}>▼</Text>
                        </View>
                    </TouchableOpacity>
                    {showCurrencyTooltip && (
                        <Pressable style={styles.tooltipOverlay} onPress={closeTooltip}>
                            <Animated.View
                                style={[
                                    styles.currencyTooltip,
                                    {
                                        opacity: tooltipAnim,
                                        transform: [{
                                            translateY: tooltipAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [10, 0]
                                            })
                                        }]
                                    }
                                ]}
                            >
                                <ScrollView style={styles.tooltipScroll}>
                                    {CURRENCIES.map(currency => (
                                        <TouchableOpacity
                                            key={currency.code}
                                            style={[
                                                styles.tooltipItem,
                                                groupData.currencyType === currency.code && styles.tooltipItemActive
                                            ]}
                                            onPress={() => {
                                                setGroupData(prev => ({...prev, currencyType: currency.code}));
                                                closeTooltip();
                                            }}
                                        >
                                            <Text style={styles.tooltipSymbol}>{currency.symbol}</Text>
                                            <View style={styles.tooltipTextContainer}>
                                                <Text style={styles.tooltipCode}>{currency.code}</Text>
                                                <Text style={styles.tooltipName}>{currency.name}</Text>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </Animated.View>
                        </Pressable>
                    )}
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
    content: {
        flex: 1
    },
    doneText: {
        color: COLORS.BLUE_500,
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium
    },
    section: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    nameImageContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 8
    },
    nameContainer: {
        flex: 1,
        marginLeft: 16,
        justifyContent: 'center'
    },
    nameLabel: {
        fontSize: Configs.FontSize.size14,
        color: COLORS.GRAY_800,
        fontFamily: Configs.FontFamily.semiBold,
        marginBottom: 8
    },
    imageContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.GRAY_50,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.GRAY_200,
        overflow: 'hidden'
    },
    groupImage: {
        width: '100%',
        height: '100%',
        borderRadius: 40
    },
    imagePlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.GRAY_100
    },
    nameInput: {
        fontSize: Configs.FontSize.size16,
        color: COLORS.GRAY_900,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_200,
        paddingVertical: 8,
        fontFamily: Configs.FontFamily.regular
    },
    sectionTitle: {
        fontSize: Configs.FontSize.size14,
        color: COLORS.GRAY_900,
        marginBottom: 12,
        fontFamily: Configs.FontFamily.semiBold
    },
    typeContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 8
    },
    typeButton: {
        width: BUTTON_WIDTH,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: COLORS.WHITE,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 3
    },
    typeButtonActive: {
        backgroundColor: COLORS.BLUE_50,
        borderColor: COLORS.BLUE_500,
        shadowColor: COLORS.BLUE_500,
        shadowOpacity: 0.15,
        elevation: 4
    },
    iconContainer: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: COLORS.GRAY_50,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 3
    },
    iconContainerActive: {
        backgroundColor: COLORS.BLUE_500,
        shadowOpacity: 0.2,
        elevation: 4
    },
    typeLabel: {
        flex: 1,
        fontSize: Configs.FontSize.size14,
        color: COLORS.GRAY_800,
        fontFamily: Configs.FontFamily.medium
    },
    typeLabelActive: {
        color: COLORS.BLUE_500
    },
    currencySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.WHITE,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2
    },
    currencyInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1
    },
    currencySymbol: {
        fontSize: Configs.FontSize.size20,
        color: COLORS.GRAY_900,
        fontFamily: Configs.FontFamily.semiBold,
        marginRight: 12
    },
    currencyTextContainer: {
        flex: 1
    },
    currencyCode: {
        fontSize: Configs.FontSize.size16,
        color: COLORS.GRAY_900,
        fontFamily: Configs.FontFamily.medium,
        marginBottom: 4
    },
    currencyName: {
        fontSize: Configs.FontSize.size12,
        color: COLORS.GRAY_500,
        fontFamily: Configs.FontFamily.regular
    },
    currencyArrowContainer: {
        marginLeft: 12,
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.GRAY_50,
        borderRadius: 12
    },
    currencyArrow: {
        fontSize: Configs.FontSize.size12,
        color: COLORS.GRAY_500
    },
    currencyTooltip: {
        position: 'absolute',
        bottom: 70,
        left: '50%',
        width: 220,
        transform: [{translateX: -110}],
        backgroundColor: COLORS.WHITE,
        borderRadius: 12,
        paddingVertical: 6,
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 8,
        zIndex: 100
    },
    tooltipOverlay: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 99
    },
    tooltipItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 18,
        paddingHorizontal: 20
    },
    tooltipItemActive: {
        backgroundColor: COLORS.BLUE_50
    },
    tooltipSymbol: {
        fontSize: 20,
        marginRight: 12
    },
    tooltipTextContainer: {
        flex: 1
    },
    tooltipCode: {
        fontSize: Configs.FontSize.size16,
        color: COLORS.GRAY_900,
        fontFamily: Configs.FontFamily.medium
    },
    tooltipName: {
        fontSize: Configs.FontSize.size12,
        color: COLORS.GRAY_500,
        fontFamily: Configs.FontFamily.regular
    },
    tooltipScroll: {
        maxHeight: 320
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.GRAY_50
    }
});

export default CreateGroupScreen; 