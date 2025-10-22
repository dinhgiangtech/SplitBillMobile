import React, { useEffect, useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    FlatList,
    SafeAreaView,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    PermissionsAndroid,
    Alert,
    Linking,
    AppState,
    AppStateStatus
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { observer } from 'mobx-react';
import Contacts from 'react-native-contacts';
import { EventRegister } from 'react-native-event-listeners';

import IconFB from '@/assets/icons/ic_facebook.svg';
import IconPhone from '@/assets/icons/phone.svg';
// import IconPlus from '@/assets/icons/ic_plus.svg';
import IcSearch from '@/assets/icons/ic_search.svg';
import IcClose from '@/assets/icons/ic_close.svg';
import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import Navigator from '@/routers/Navigator';
import { HeaderBar } from '@/components';
import ModalAddContact from './ModalAddContact';
import ScreenNames from '@/commons/ScreenNames';
import { useAppStore } from '@/hooks';
import { MemberStoreType } from '@/providers/app-provider/group-store';
import IconPlus from '@/assets/icons/ic_user_plus.svg';
import ToastUtils from '@/utils/ToastUtils';
import SettingsPermissionModal from '@/components/modal/SettingsPermissionModal';
import PhoneUtils from '@/utils/PhoneUtils';

interface Contact {
    id: string;
    name: string;
    isInGroup?: boolean;
    avatar?: string;
}

interface ApiResponse {
    data: {
        total: number;
        success: {
            count: number;
            items: Array<{ email?: string; phoneNumber?: string; }>;
        };
        existing: {
            count: number;
            items: Array<{ email?: string; phoneNumber?: string; }>;
        };
        errors: {
            count: number;
            items: Array<{ email?: string; phoneNumber?: string; }>;
        };
    };
}

const AddMemberScreen = observer(() => {
    const { t } = useTranslation();
    const [searchText, setSearchText] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
    const [contactPermissionStatus, setContactPermissionStatus] = useState<'granted' | 'denied' | 'checking'>('checking');
    const [appState, setAppState] = useState<AppStateStatus>(AppState.currentState);
    const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());
    const appStore = useAppStore();
    const [contactsList, setContactsList] = useState<Contacts.Contact[]>([]);
    const [showSettingsModal, setShowSettingsModal] = useState(false);

    useEffect(() => {
        checkContactPermission();

        const subscription = AppState.addEventListener('change', handleAppStateChange);

        return () => {
            subscription.remove();
        };
    }, []);

    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
        if (appState.match(/inactive|background/) && nextAppState === 'active') {
            // App has come to foreground
            if (contactPermissionStatus === 'denied') {
                // Recheck permission
                const hasPermission = Platform.OS === 'ios' 
                    ? await Contacts.checkPermission() === 'authorized'
                    : await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
                
                if (hasPermission) {
                    setContactPermissionStatus('granted');
                    await loadContacts();
                    setShowSettingsModal(false);
                }
            }
        }
        setAppState(nextAppState);
    };

    const checkContactPermission = async () => {
        try {
            if (Platform.OS === 'android') {
                const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
                if (!granted) {
                    // Request permission immediately if not granted
                    const permissionResult = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
                        {
                            title: t('permission.contacts.title'),
                            message: t('permission.contacts.message'),
                            buttonPositive: t('permission.contacts.allow'),
                            buttonNegative: t('permission.contacts.deny')
                        }
                    );
                    if (permissionResult === PermissionsAndroid.RESULTS.GRANTED) {
                        setContactPermissionStatus('granted');
                        await loadContacts();
                    } else {
                        setContactPermissionStatus('denied');
                        ToastUtils.showErrorToast(t('permission.contacts.denied'));
                    }
                } else {
                    setContactPermissionStatus('granted');
                    await loadContacts();
                }
            } else {
                const permission = await Contacts.checkPermission();
                if (permission !== 'authorized') {
                    // Request permission immediately if not authorized
                    const permissionResult = await Contacts.requestPermission();
                    if (permissionResult === 'authorized') {
                        setContactPermissionStatus('granted');
                        await loadContacts();
                    } else {
                        setContactPermissionStatus('denied');
                        ToastUtils.showErrorToast(t('permission.contacts.denied'));
                    }
                } else {
                    setContactPermissionStatus('granted');
                    await loadContacts();
                }
            }
        } catch (err) {
            setContactPermissionStatus('denied');
            ToastUtils.showErrorToast(t('permission.contacts.error'));
        }
    };

    const loadContacts = async () => {
        try {
            const allContacts = await Contacts.getAll();
            // Filter contacts with valid phone numbers
            setContacts(allContacts.filter(contact => {
                const phoneNumber = contact?.phoneNumbers[0]?.number;
                if (!phoneNumber) return false;
                // Remove all non-numeric characters and check if result is not empty
                const formattedPhone = phoneNumber.replace(/[\s\-()+ ]/g, '');
                return formattedPhone.length > 0;
            }));
        } catch (err) {
            // Handle error silently
        }
    };

    // Mock data - replace with real data later
    const friendsList: Contact[] = [];

    const handleContactSelect = (contact: Contacts.Contact) => {
        const rawPhone = contact?.phoneNumbers[0]?.number;
        if (!rawPhone) return;
        
        // Use PhoneUtils to normalize the phone number
        const phoneResult = PhoneUtils.normalizePhoneNumber(rawPhone);
        const normalizedPhone = phoneResult.isValid ? phoneResult.normalizedFormat : rawPhone.replace(/\D/g, '').slice(-10);
        
        const newSelectedContacts = new Set(selectedContacts);
        
        // Use normalized phone for selection tracking
        if (selectedContacts.has(normalizedPhone)) {
            // Unselect contact
            newSelectedContacts.delete(normalizedPhone);
            appStore.groupStore.removeMemberByPhone(normalizedPhone);
        } else {
            // Select contact
            newSelectedContacts.add(normalizedPhone);
            appStore.groupStore.addMember({
                emailOrPhoneNumber: normalizedPhone, // Send normalized phone
                name: `${contact.givenName} ${contact.familyName}`.trim() || t('addMember.unnamedContact')
            });
        }
        
        setSelectedContacts(newSelectedContacts);
    };

    const renderContactItem = ({ item }: { item: Contacts.Contact }) => {
        const rawPhone = item?.phoneNumbers[0]?.number;
        
        // Use PhoneUtils to normalize the phone number consistently with handleContactSelect
        const phoneResult = PhoneUtils.normalizePhoneNumber(rawPhone || '');
        const normalizedPhone = phoneResult.isValid ? phoneResult.normalizedFormat : rawPhone?.replace(/\D/g, '')?.slice(-10) || '';
        const isSelected = selectedContacts.has(normalizedPhone);
        
        return (
            <TouchableOpacity 
                style={styles.contactItem}
                onPress={() => handleContactSelect(item)}
            >
                <View style={styles.avatarContainer}>
                    <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarText}>
                            {(item.givenName?.[0] || item.familyName?.[0] || t('addMember.unnamedInitial')).toUpperCase()}
                        </Text>
                    </View>
                </View>
                <View style={styles.contactInfo}>
                    <Text style={styles.contactName}>
                        {`${item.givenName} ${item.familyName}`.trim() || t('addMember.unnamedContact')}
                    </Text>
                    <Text style={styles.contactDetail}>
                        {rawPhone || ''}
                    </Text>
                </View>
                <TouchableOpacity 
                    style={[styles.checkBox, isSelected && styles.checkBoxSelected]}
                    onPress={() => handleContactSelect(item)}
                >
                    <View style={[styles.checkBoxInner, isSelected && styles.checkBoxInnerSelected]} />
                </TouchableOpacity>
            </TouchableOpacity>
        );
    };

    const renderSectionHeader = (title: string) => (
        <Text style={styles.sectionHeader}>{title}</Text>
    );

    const handleSubmit = async () => {
        if (appStore.groupStore.member.length === 0) {
            return;
        }
//         console.log('appStore.groupStore.member', appStore.groupStore.member);
// return
        // Format members data to match API requirements
        const members = appStore.groupStore.member.map(member => {
            const isEmail = member.emailOrPhoneNumber.includes('@');
            // Chỉ gửi lên một trong hai field: email hoặc phoneNumber
            return {
                email: isEmail ? member.emailOrPhoneNumber : undefined,
                phoneNumber: !isEmail ? member.emailOrPhoneNumber : undefined,
                name: member.name
            };
        });

        try {
            const response = await appStore.apiServices.groupServices.addMember(
                appStore.groupStore.currentGroup?._id || '', 
                members   // Wrap members array in an object
            );
            // console.log('ffff',response?.data?.errors)
            if ((response.data as ApiResponse['data'])?.errors?.count > 0) {
                // Show error message for failed additions
                const errorMembers = (response.data as ApiResponse['data']).errors.items
                    .map((err: { email?: string; phoneNumber?: string }) => err.email || err.phoneNumber)
                    .join(', ');
                // console.log('errorMembers', errorMembers)
                ToastUtils.showErrorToast(
                    t('addMember.error.memberExists', { members: errorMembers })
                );
            } else if ((response.data as ApiResponse['data'])?.success?.count > 0) {
                // Show success message only when there are no errors and no existing members
                ToastUtils.showSuccessToast(t('addMember.success.addMember'));
                // Emit event to reload members list
                EventRegister.emit('MEMBER_ADDED');
                Navigator.goBack();
                return;
            }
            else if ((response.data as ApiResponse['data'])?.existing?.count > 0) {
                // Show message for existing members
                const existingMembers = (response.data as ApiResponse['data']).existing.items
                    .map((member: { email?: string; phoneNumber?: string }) => member.email || member.phoneNumber)
                    .join(', ');
                // console.log("existingMembers", existingMembers)
                ToastUtils.showErrorToast(
                    t('addMember.error.memberExists', { members: existingMembers })
                );
                return
            }
        } catch (error) {
            ToastUtils.showErrorToast(t('addMember.error.addMember'));
        }
    };
    const handleAddFromFacebook = () => {
        // Navigator.navigateScreen(ScreenNames.addMemberFromFacebook);
    }
    const showSettingsPopup = () => {
        Alert.alert(
            t('permission.contacts.settings.title'),
            t('permission.contacts.settings.message'),
            [
                {
                    text: t('permission.contacts.settings.cancel'),
                    style: 'cancel'
                },
                {
                    text: t('permission.contacts.settings.settings'),
                    onPress: async () => {
                        if (Platform.OS === 'ios') {
                            await Linking.openURL('app-settings:');
                        } else {
                            await Linking.openSettings();
                        }
                    }
                }
            ]
        );
    };
    const handleAddFromContacts = async () => {
        try {
            if (Platform.OS === 'android') {
                const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
                if (!granted) {
                    setShowSettingsModal(true);
                } else {
                    await loadContacts();
                }
            } else {
                const permission = await Contacts.checkPermission();
                if (permission !== 'authorized') {
                    setShowSettingsModal(true);
                } else {
                    await loadContacts();
                }
            }
        } catch (err) {
            ToastUtils.showErrorToast(t('permission.contacts.error'));
        }
    };

    return (
        <View style={styles.container}>
            <HeaderBar 
                hasBack 
                title={t('addMember.title')}
            />
           
            <View style={styles.searchContainer}>
                <IcSearch/>
                <TextInput
                    style={styles.searchInput}
                    placeholder={t('addMember.searchPlaceholder')}
                    value={searchText}
                    onChangeText={setSearchText}
                />
            </View>
                
            {appStore.groupStore.member.length > 0 && (
                <View style={styles.addedMembersContainer}>
                    {/* <Text style={styles.addedMembersTitle}>{t('addMember.addedMembers')}</Text> */}
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.addedMembersContent}
                    >
                        {appStore.groupStore.member.map((member) => (
                            <View key={member.emailOrPhoneNumber} style={styles.addedMemberItem}>
                                <View style={styles.addedMemberAvatarContainer}>
                                    <View style={styles.addedMemberAvatar}>
                                        <Text style={styles.addedMemberInitial}>
                                            {member.name.charAt(0).toUpperCase()}
                                        </Text>
                                    </View>
                                    <TouchableOpacity 
                                        style={styles.removeButton}
                                        onPress={() => appStore.groupStore.removeMember(member)}
                                    >
                                        <IcClose width={16} height={16} color={COLORS.WHITE} />
                                    </TouchableOpacity>
                                </View>
                                <Text style={styles.addedMemberName} numberOfLines={2}>
                                    {member.name}
                                </Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            )}
            <ScrollView 
                style={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                
                {/* Add Contact Options */}
                <View style={styles.addOptionsContainer}>
                    <TouchableOpacity onPress={() => Navigator.navigateScreen(ScreenNames.addContact)} style={styles.addOption}>
                        <View style={styles.addIcon}>
                            <IconPlus width={24} height={24} color={COLORS.BLUE_500} />
                        </View>
                        <Text style={styles.addOptionText}>{t('addMember.addNewContact')}</Text>
                    </TouchableOpacity>

                    {/* <TouchableOpacity style={styles.addOption}>
                        <View style={[styles.addIcon, { backgroundColor: COLORS.GRAY_50 }]}>
                            <IconFB width={24} height={24} color={COLORS.BLUE_500} />
                        </View>
                        <Text style={styles.addOptionText}>{t('addMember.addFromFacebook')}</Text>
                    </TouchableOpacity> */}

                    {contactPermissionStatus === 'denied' && (
                        <TouchableOpacity onPress={handleAddFromContacts} style={styles.addOption}>
                            <View style={[styles.addIcon, { backgroundColor: COLORS.GRAY_50 }]}>
                                <IconPhone width={20} height={20} color={COLORS.GRAY_500} />
                            </View>
                            <Text style={styles.addOptionText}>{t('addMember.addFromContacts')}</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* {renderSectionHeader(t('addMember.friendsOnSplitwise'))} */}
                {/* Friends list */}
                {/* <View style={styles.listContainer}>
                    {friendsList.length > 0 && friendsList.map((item) => (
                        <TouchableOpacity key={item.id} style={styles.contactItem}>
                            <View style={styles.avatarContainer}>
                                {item.avatar ? (
                                    <Image source={{ uri: item.avatar }} style={styles.avatar} />
                                ) : (
                                    <View style={styles.avatarPlaceholder}>
                                        <Text style={styles.avatarText}>
                                            {item.name.charAt(0).toUpperCase()}
                                        </Text>
                                    </View>
                                )}
                            </View>
                            <View style={styles.contactInfo}>
                                <Text style={styles.contactName}>{item.name}</Text>
                                {item.isInGroup && (
                                    <Text style={styles.inGroupText}>Already in group</Text>
                                )}
                            </View>
                            {!item.isInGroup && (
                                <TouchableOpacity style={styles.checkBox}>
                                    <View style={styles.checkBoxInner} />
                                </TouchableOpacity>
                            )}
                        </TouchableOpacity>
                    ))}
                </View> */}

                {/* Contacts list */}
                {contacts.length > 0 && contactPermissionStatus === 'granted' && (
                    <>
                        {renderSectionHeader(t('addMember.fromContacts'))}
                        <View style={styles.listContainer}>
                            {contacts
                                .filter(contact => 
                                    // Only show contacts with phone numbers
                                    contact.phoneNumbers?.length > 0 &&
                                    // Apply search filter if searchText exists
                                    (!searchText || 
                                        `${contact.givenName} ${contact.familyName}`.toLowerCase().includes(searchText.toLowerCase()) ||
                                        contact.phoneNumbers.some(phone => phone.number.includes(searchText))
                                    )
                                )
                                .map((contact, index) => (
                                    <React.Fragment key={contact.recordID || index}>
                                        {renderContactItem({ item: contact })}
                                    </React.Fragment>
                                ))
                            }
                        </View>
                    </>
                )}
            </ScrollView>

            {/* Submit Button */}
            {appStore.groupStore.member.length > 0 && (
                <View style={styles.submitContainer}>
                    <TouchableOpacity 
                        style={styles.submitButton}
                        onPress={handleSubmit}
                    >
                        <Text style={styles.submitText}>
                            {t('addMember.submit', {
                                count: appStore.groupStore.member.length
                            })}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            <SettingsPermissionModal
                visible={showSettingsModal}
                onClose={() => setShowSettingsModal(false)}
                permissionType="contacts"
            />
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    scrollContainer: {
        flex: 1
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderBottomColor: COLORS.GRAY_100,
        flexDirection: 'row',
        alignItems: 'center'
    },
    searchInput: {
        height: 40,
        paddingHorizontal: 12,
        fontSize: 16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        width: '100%'
    },
    addedMembersContainer: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100,
        paddingVertical: 8
    },
    addedMembersContent: {
        paddingHorizontal: 16
    },
    addedMemberItem: {
        alignItems: 'center',
        marginRight: 20,
        maxWidth: 140
    },
    addedMemberAvatarContainer: {
        position: 'relative',
        marginBottom: 8
    },
    addedMemberAvatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.BLUE_50,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.WHITE
    },
    addedMemberInitial: {
        fontSize: Configs.FontSize.size20,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.BLUE_500
    },
    addedMemberName: {
        fontSize: Configs.FontSize.size13,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_900,
        textAlign: 'center',
        width: '100%'
    },
    removeButton: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: COLORS.WHITE,
        justifyContent: 'center',
        alignItems: 'center'
    },
    addOptionsContainer: {
        marginTop: 16
    },
    addOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 16
    },
    addIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.GRAY_50,
        justifyContent: 'center',
        alignItems: 'center'
    },
    addOptionText: {
        marginLeft: 12,
        fontSize: Configs.FontSize.size15,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900
    },
    sectionHeader: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_700
    },
    listContainer: {
        paddingBottom: 16
    },
    contactItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12
    },
    avatarContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden'
    },
    avatarPlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.BLUE_50,
        justifyContent: 'center',
        alignItems: 'center'
    },
    avatarText: {
        fontSize: Configs.FontSize.size20,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.BLUE_500
    },
    contactInfo: {
        flex: 1,
        marginLeft: 12
    },
    contactName: {
        fontSize: Configs.FontSize.size15,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900
    },
    checkBox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: COLORS.GRAY_300,
        justifyContent: 'center',
        alignItems: 'center'
    },
    checkBoxSelected: {
        borderColor: COLORS.BLUE_500,
        backgroundColor: COLORS.BLUE_500
    },
    checkBoxInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: COLORS.WHITE
    },
    checkBoxInnerSelected: {
        backgroundColor: COLORS.WHITE
    },
    submitContainer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: COLORS.GRAY_100,
        backgroundColor: COLORS.WHITE
    },
    submitButton: {
        backgroundColor: COLORS.BLUE_500,
        borderRadius: 8,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center'
    },
    submitText: {
        color: COLORS.WHITE,
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold
    },
    contactDetail: {
        fontSize: Configs.FontSize.size13,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500,
        marginTop: 2
    }
});

export default AddMemberScreen;
