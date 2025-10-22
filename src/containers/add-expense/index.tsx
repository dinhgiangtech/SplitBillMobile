import { observer } from 'mobx-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Animated,
    FlatList,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
    Alert
} from 'react-native';
import DatePicker from 'react-native-date-picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Modal from 'react-native-modal';
import { useNavigation } from '@react-navigation/native';

import IconCheck from '@/assets/icons/check.svg';
import IconCamera from '@/assets/icons/ic_camera.svg';
import IconCalendar from '@/assets/icons/ic_celendar.svg';
import IconPerson from '@/assets/icons/ic_person.svg';
import IconSort from '@/assets/icons/sort.svg';
import { Configs } from '@/commons/Configs';
import { HeaderBar, MyTextInput, Touchable } from '@/components';
import { TextFieldActions } from '@/components/elements/textfield/types';
import { COLORS } from '@/theme';
import Utils from '@/utils/Utils';
import MemberItem from './components/MemberItem';
import ToastUtils from '@/utils/ToastUtils';
import { useAppStore } from '@/hooks';

interface MemberInfo {
    userId: string;
    name: string;
    email: string | null;
    phoneNumber: string | null;
    balance: number;
    isOwner: boolean;
    percentage?: string;
    customAmount?: string;
    shares?: string;
}

interface GroupInfo {
    _id: string;
    name: string;
    description: string;
    category: string;
    currencyType: string;
    image?: string;
    members: MemberInfo[];
}

interface AddExpenseProps {
    route: {
        params: {
            group: GroupInfo;
            onExpenseAdded?: () => void;
        };
    };
}

const AddExpenseScreen = observer((props: AddExpenseProps) => {
    const {t} = useTranslation();
    const {group, onExpenseAdded} = props.route.params;
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const currentUser = group.members.find(member => member.isOwner);
    const [selectedPayer, setSelectedPayer] = useState<MemberInfo | null>(currentUser || null);
    const [isPayerModalVisible, setPayerModalVisible] = useState(false);
    const [isDatePickerVisible, setDatePickerVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isImagePickerVisible, setImagePickerVisible] = useState(false);
    const refTitle = useRef<TextFieldActions>(null);
    const refAmount = useRef<TextFieldActions>(null);
    const [splitType, setSplitType] = useState('equal');
    const [showSplitTooltip, setShowSplitTooltip] = useState(false);
    const tooltipAnim = React.useRef(new Animated.Value(0)).current;
    const [remainingAmount, setRemainingAmount] = useState(0);
    const [customAmounts, setCustomAmounts] = useState<{[key: string]: string}>({});
    const prevAmountsRef = useRef<{[key: string]: string}>({});
    const [memberAmounts, setMemberAmounts] = useState<{[key: string]: string}>({});
    const activeInputRef = useRef<string | null>(null);
    const updateTimerRef = useRef<NodeJS.Timeout>();
    const amountRef = useRef(amount);
    const navigation = useNavigation();
    const shakeAnim = useRef(new Animated.Value(0)).current;
    const appStore = useAppStore()

    const getMemberId = (member: MemberInfo) => {
        const text = member.email || member.phoneNumber || member.userId;
        return text.trim().toString();
    };

    const [selectedMembers, setSelectedMembers] = useState<string[]>(
        group.members.map(member => getMemberId(member))
    );

    const toggleMember = (member: MemberInfo) => {
        const memberId = getMemberId(member);
        
        setSelectedMembers(prev => {
            // Không cho phép bỏ chọn thành viên cuối cùng
            if (prev.includes(memberId) && prev.length === 1) {
                return prev;
            }
            
            // Thêm/xóa thành viên khỏi danh sách
            if (prev.includes(memberId)) {
                return prev.filter(id => id !== memberId);
            } else {
                return [...prev, memberId];
            }
        });
    };


    const onChangeText = (value: string, tag?: string) => {
        switch (tag) {
            case 'title': {
                setTitle(value);
                refTitle.current?.setErrorMsg('');
                break;
            }
            case 'amount': {
                // Remove all non-numeric characters
                const numericValue = value.replace(/[^0-9]/g, '');
                
                // Limit to 9 digits (999,999,999)
                const limitedValue = numericValue.slice(0, 9);
                
                // Format number with thousand separator based on currency
                let formattedAmount = '';
                if (limitedValue) {
                    switch (group.currencyType) {
                        case 'VND':
                            // Format: 123.456.789
                            formattedAmount = limitedValue.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
                            break;
                        case 'USD':
                        case 'EUR':
                        case 'GBP':
                            // Format: 123,456,789
                            formattedAmount = limitedValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                            break;
                        default:
                            formattedAmount = limitedValue;
                    }
                }
                
                setAmount(formattedAmount);
                amountRef.current = formattedAmount;
                refAmount.current?.setErrorMsg('');
                break;
            }
            default:
                break;
        }
    };

    const onEndEditing = (value: string, tag?: string) => {
        if (tag === 'amount') {
            const numericValue = value.replace(/[^0-9]/g, '');
            if (numericValue && selectedMembers.length > 0) {
                if (splitType === 'custom') {
                    // Tự động chia đều cho các thành viên được chọn
                    const baseAmount = Math.floor(Number(numericValue) / selectedMembers.length);
                    const extra = Number(numericValue) % selectedMembers.length;
                    
                    const initialAmounts: {[key: string]: string} = {};
                    selectedMembers.forEach((memberId, index) => {
                        const currentAmount = Number(prevAmountsRef.current[memberId]?.replace(/[^0-9]/g, '') || '0');
                        const newAmount = currentAmount + baseAmount + (index < extra ? 1 : 0);
                        const roundedAmount = Utils.roundByCurrency(newAmount, group.currencyType);
                        initialAmounts[memberId] = Utils.formatAmountByCurrency(String(roundedAmount), group.currencyType);
                    });
                    setCustomAmounts(initialAmounts);
                }
            }
        }
    };

    // Image picker functions
    const handleTakePhoto = () => {
        launchCamera({mediaType: 'photo'}, (response) => {
            if (response.assets && response.assets.length > 0) {
                setSelectedImage(response.assets[0].uri || null);
            }
            setImagePickerVisible(false);
        });
    };

    const handleChooseFromLibrary = () => {
        launchImageLibrary({mediaType: 'photo'}, (response) => {
            if (response.assets && response.assets.length > 0) {
                setSelectedImage(response.assets[0].uri || null);
            }
            setImagePickerVisible(false);
        });
    };

    const openSplitTooltip = () => {
        setShowSplitTooltip(true);
        Animated.timing(tooltipAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true
        }).start();
    };

    const closeSplitTooltip = () => {
        Animated.timing(tooltipAnim, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true
        }).start(() => setShowSplitTooltip(false));
    };

    const SPLIT_OPTIONS = [
        { id: 'equal', icon: '=', label: t('expenses.splitEqually') },
        { id: 'shares', icon: '⚖', label: t('expenses.splitByShares') },
        { id: 'custom', icon: '✎', label: t('expenses.splitCustom') }
    ];

    const [groupMembers, setGroupMembers] = useState<MemberInfo[]>(() => 
        group.members.map(member => ({
            ...member,
            shares: '1',
            customAmount: '0'
        }))
    );

    const adjustShares = (memberId: string, increment: boolean) => {
        setGroupMembers(prevMembers => {
            const totalAmount = Number(amount.replace(/[^0-9]/g, ''));
            const totalMembers = prevMembers.length;
            const baseAmount = Math.floor(totalAmount / totalMembers);
            
            return prevMembers.map(member => {
                if (getMemberId(member) === memberId) {
                    const currentShares = Number(member.shares || '1');
                    let newShares = increment ? currentShares + 1 : Math.max(0, currentShares - 1);
                    
                    // Adjust other members' shares to maintain total
                    if (increment) {
                        const otherMembers = prevMembers.filter(m => getMemberId(m) !== memberId);
                        const totalOtherShares = otherMembers.reduce((sum, m) => sum + Number(m.shares || 1), 0);
                        const newTotalShares = totalOtherShares + newShares;
                        
                        // If total shares would exceed reasonable limit, cap the increase
                        if (newTotalShares > totalMembers * 5) {
                            newShares = currentShares;
                        }
                    }
                    
                    return { ...member, shares: String(newShares) };
                }
                return member;
            });
        });
    };

    const calculateMemberAmount = (member: MemberInfo) => {
        try {
            const totalAmount = Number(amount.replace(/[^0-9]/g, ''));
            if (isNaN(totalAmount) || totalAmount <= 0) return 0;
            
            const memberId = getMemberId(member);
            const isSelected = selectedMembers.includes(memberId);
            
            if (!isSelected) return 0;
            
            let splitAmount = 0;
            if (splitType === 'equal') {
                const exactAmount = totalAmount / selectedMembers.length;
                splitAmount = Utils.roundByCurrency(exactAmount, group.currencyType);
            } else if (splitType === 'shares') {
                const totalShares = groupMembers
                    .filter(m => selectedMembers.includes(getMemberId(m)))
                    .reduce((sum, m) => sum + Number(m.shares || 0), 0);
                
                const exactAmount = (totalAmount * Number(member.shares || 0)) / totalShares;
                splitAmount = Utils.roundByCurrency(exactAmount, group.currencyType);
            } else if (splitType === 'custom') {
                const customAmountValue = Number(customAmounts[memberId]?.replace(/[^0-9]/g, '') || '0');
                splitAmount = Utils.roundByCurrency(customAmountValue, group.currencyType);
            }
            return splitAmount;
        } catch (error) {
            console.error('Error calculating member amount:', error);
            return 0;
        }
    };

    const handleSplitTypeChange = (newSplitType: string) => {
        setSplitType(newSplitType);
    };

    // Tách riêng logic tính toán số tiền còn lại
    const calculateTotalCustomAmount = useCallback((amounts: {[key: string]: string}) => {
        return Object.entries(amounts).reduce((sum, [memberId, value]) => {
            if (selectedMembers.includes(memberId)) {
                const numericValue = value.replace(/[^0-9]/g, '');
                return sum + Number(numericValue || '0');
            }
            return sum;
        }, 0);
    }, [selectedMembers]);

    const handleCustomAmountChange = useCallback((memberId: string, value: string) => {
        setCustomAmounts(prev => {
            const newCustomAmounts = {
                ...prev,
                [memberId]: value
            };
            return newCustomAmounts;
        });
    }, [amount, group.currencyType]);

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (updateTimerRef.current) {
                clearTimeout(updateTimerRef.current);
            }
        };
    }, []);

    // Cập nhật prevAmountsRef khi customAmounts thay đổi từ bên ngoài
    useEffect(() => {
        prevAmountsRef.current = customAmounts;
    }, [customAmounts]);

    const distributeRemainingAmount = useCallback(() => {
        const totalAmount = Number(amount.replace(/[^0-9]/g, ''));
        const totalCustomAmount = calculateTotalCustomAmount(customAmounts);
        const remaining = totalAmount - totalCustomAmount;
        
        if (remaining <= 0 || selectedMembers.length === 0) return;

        const baseAmount = Math.floor(remaining / selectedMembers.length);
        const extra = remaining % selectedMembers.length;

        setCustomAmounts(prev => {
            const newAmounts = {...prev};
            selectedMembers.forEach((memberId, index) => {
                const currentAmount = Number(prev[memberId]?.replace(/[^0-9]/g, '') || '0');
                const newAmount = currentAmount + baseAmount + (index < extra ? 1 : 0);
                const roundedAmount = Utils.roundByCurrency(newAmount, group.currencyType);
                newAmounts[memberId] = Utils.formatAmountByCurrency(String(roundedAmount), group.currencyType);
            });
            return newAmounts;
        });
    }, [amount, selectedMembers, calculateTotalCustomAmount, group.currencyType]);

    const handleQuickDistribute = useCallback((memberId: string) => {
        const totalAmount = Number(amount.replace(/[^0-9]/g, ''));
        const otherMembersTotal = Object.entries(customAmounts).reduce((sum, [id, val]) => {
            if (id !== memberId && selectedMembers.includes(id)) {
                return sum + Number(val.replace(/[^0-9]/g, '') || '0');
            }
            return sum;
        }, 0);

        if (totalAmount > otherMembersTotal) {
            const remainingAmount = totalAmount - otherMembersTotal;
            const roundedAmount = Utils.roundByCurrency(remainingAmount, group.currencyType);
            const formattedAmount = Utils.formatAmountByCurrency(String(roundedAmount), group.currencyType);
            setCustomAmounts(prev => ({
                ...prev,
                [memberId]: formattedAmount
            }));
        } else {
            const adjustedAmount = Math.max(0, totalAmount - otherMembersTotal);
            const roundedAmount = Utils.roundByCurrency(adjustedAmount, group.currencyType);
            const formattedAmount = Utils.formatAmountByCurrency(String(roundedAmount), group.currencyType);
            setCustomAmounts(prev => ({
                ...prev,
                [memberId]: formattedAmount
            }));
        }
    }, [amount, customAmounts, selectedMembers, group.currencyType]);

    // Helper để loại bỏ trường rỗng/null/undefined
    const cleanObject = (obj: any) => {
        const newObj: any = {};
        Object.keys(obj).forEach(key => {
            if (obj[key] !== null && obj[key] !== undefined && obj[key] !== '') {
                newObj[key] = obj[key];
            }
        });
        return newObj;
    };

    const handleAddExpense = async () => {
        try {
            // Validate dữ liệu cơ bản
            if (!title.trim()) {
                refTitle.current?.setErrorMsg(t('expenses.descriptionRequired'));
                return;
            }

            if (!amount.trim()) {
                refAmount.current?.setErrorMsg(t('expenses.amountRequired'));
                return;
            }

            if (!selectedPayer) {
                return;
            }

            // Validate tổng tiền trong chế độ chia tùy chỉnh
            const numericAmount = Number(amount.replace(/[^0-9]/g, ''));
            if (splitType === 'custom') {
                const totalCustomAmount = calculateTotalCustomAmount(customAmounts);
                if (totalCustomAmount !== numericAmount) {
                    shake();
                    ToastUtils.showErrorToast(t('expenses.totalAmountMismatch'));
                    return;
                }
            }

            // Chuẩn bị dữ liệu
            const splits = selectedMembers.map(memberId => {
                const member = groupMembers.find(m => getMemberId(m) === memberId);
                if (!member) return null;
                
                let splitAmount = 0;
                if (splitType === 'equal') {
                    const exactAmount = numericAmount / selectedMembers.length;
                    splitAmount = Utils.roundByCurrency(exactAmount, group.currencyType);
                } else if (splitType === 'shares') {
                    const totalShares = groupMembers
                        .filter(m => selectedMembers.includes(getMemberId(m)))
                        .reduce((sum, m) => sum + Number(m.shares || 0), 0);
                    const exactAmount = numericAmount * Number(member.shares || 0) / totalShares;
                    splitAmount = Utils.roundByCurrency(exactAmount, group.currencyType);
                } else if (splitType === 'custom') {
                    const customAmountValue = Number(customAmounts[memberId]?.replace(/[^0-9]/g, '') || '0');
                    splitAmount = Utils.roundByCurrency(customAmountValue, group.currencyType);
                }

                return cleanObject({
                    userId: member.userId,
                    email: member.email,
                    phoneNumber: member.phoneNumber,
                    amount: splitAmount
                });
            }).filter(Boolean);

            const payload = {
                groupId: group._id,
                title: title.trim(),
                amount: numericAmount,
                paidBy: cleanObject({
                    userId: selectedPayer.userId,
                    email: selectedPayer.email,
                    phoneNumber: selectedPayer.phoneNumber,
                    name: selectedPayer.name
                }),
                splits: splits,
                date: selectedDate.toISOString(),
                category: 'Ăn uống',
                splitType: splitType,
                note: ''
            };

            const response = await appStore.apiServices.groupServices.createExpense(payload);
            if(response.errorCode === 0){
                ToastUtils.showSuccessToast(t('expenses.addSuccess'));
                
                // Call callback để reload data ở màn trước
                if (onExpenseAdded) {
                    onExpenseAdded();
                }
                
                navigation.goBack();
            }
        } catch (error) {
            // Xử lý lỗi
        }
    };

    const renderTitleInput = () => (
        <View style={styles.inputContainer}>
            <Text style={styles.label}>{t('expenses.description')}</Text>
            <View style={styles.rowContainer}>
                <View style={styles.flex1}>
                    <MyTextInput
                        ref={refTitle}
                        placeHolder={t('expenses.description')}
                        containerInput={styles.inputWrapper}
                        value={title}
                        onChangeText={(text) => onChangeText(text, 'title')}
                        inputStyle={styles.input}
                        onEndEditing={() => refAmount.current?.focus()}
                    />
                </View>
                <Touchable 
                    style={styles.cameraButton}
                    onPress={() => setImagePickerVisible(true)}
                >
                    <IconCamera width={24} height={24} color={COLORS.GRAY_500} />
                </Touchable>
            </View>
        </View>
    );

    const renderAmountInput = () => (
        <View style={styles.inputContainer}>
            <Text style={styles.label}>{t('expenses.amount')}</Text>
            <View style={styles.amountContainer}>
                <MyTextInput
                    ref={refAmount}
                    placeHolder="0"
                    containerInput={[styles.inputWrapper, styles.flex1]}
                    value={amount}
                    onChangeText={(text) => onChangeText(text, 'amount')}
                    onEndEditing={(text) => onEndEditing(text, 'amount')}
                    inputStyle={[styles.input, styles.amountInput]}
                    keyboardType="NUMBER"
                    maxLength={11} // Account for dots/commas in 999.999.999
                />
                <View style={styles.currencyDisplay}>
                    <Text style={styles.currencyText}>{Utils.getCurrencySymbol(group.currencyType)}</Text>
                </View>
            </View>
        </View>
    );

    const renderPaidByAndDateSection = () => (
        <View style={styles.rowContainer}>
            <View style={[styles.inputContainer, styles.flex1, styles.marginRight8]}>
                <Text style={styles.label}>{t('expenses.paidBy')}</Text>
                <Touchable 
                    style={styles.selectButton}
                    onPress={() => setPayerModalVisible(true)}
                >
                    <IconPerson width={20} height={20} color={COLORS.GRAY_500} />
                    <Text numberOfLines={1} style={styles.selectButtonText}>
                        {selectedPayer?.name || t('expenses.selectPayer')}
                    </Text>
                    <IconSort width={16} height={16} color={COLORS.GRAY_400} style={styles.sortIcon} />
                </Touchable>
            </View>
            <View style={[styles.inputContainer, styles.flex1]}>
                <Text style={styles.label}>{t('expenses.date')}</Text>
                <Touchable 
                    style={styles.selectButton}
                    onPress={() => setDatePickerVisible(true)}
                >
                    <IconCalendar width={20} height={20} color={COLORS.GRAY_500} />
                    <Text style={styles.selectButtonText}>
                        {selectedDate.toLocaleDateString('vi-VN', {
                            day: 'numeric',
                            month: 'numeric',
                            year: 'numeric'
                        })}
                    </Text>
                </Touchable>
            </View>
        </View>
    );

    const renderMemberItem = useCallback((member: MemberInfo) => {
        const memberId = getMemberId(member);
        
        return (
            <MemberItem
                key={memberId}
                member={member}
                splitType={splitType}
                isSelected={selectedMembers.includes(memberId)}
                memberAmount={calculateMemberAmount(member)}
                customAmount={customAmounts[memberId] || ''}
                remainingAmount={remainingAmount}
                currencyType={group.currencyType}
                customAmounts={customAmounts}
                selectedMembers={selectedMembers}
                onToggleMember={toggleMember}
                onCustomAmountChange={handleCustomAmountChange}
                onAdjustShares={adjustShares}
                onQuickDistribute={handleQuickDistribute}
            />
        );
    }, [splitType, selectedMembers, memberAmounts, customAmounts, remainingAmount, group.currencyType, calculateMemberAmount, toggleMember, handleCustomAmountChange, adjustShares, handleQuickDistribute]);

    const renderSplitSection = useCallback(() => (
        <View style={styles.splitContainer}>
            <View style={styles.splitHeader}>
                <Touchable 
                    style={styles.splitTitleContainer}
                    onPress={openSplitTooltip}
                >
                    <View style={styles.splitTypeInfo}>
                        <Text style={styles.splitTypeIcon}>
                            {SPLIT_OPTIONS.find(option => option.id === splitType)?.icon}
                        </Text>
                        <Text style={styles.splitTitle}>
                            {SPLIT_OPTIONS.find(option => option.id === splitType)?.label}
                        </Text>
                    </View>
                    <IconSort width={16} height={16} color={COLORS.GRAY_400} style={styles.sortIcon} />
                </Touchable>
            </View>
            <FlatList
                data={groupMembers}
                keyExtractor={(item) => getMemberId(item)}
                renderItem={({item}) => renderMemberItem(item)}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
                removeClippedSubviews={true}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={5}
            />
            {splitType === 'custom' && remainingAmount !== 0 && (
                <Touchable 
                    style={styles.distributeButton}
                    onPress={distributeRemainingAmount}
                >
                    <Text style={styles.distributeButtonText}>
                        {remainingAmount > 0 
                            ? t('expenses.distributeRemaining', { amount: Utils.formatAmountByCurrency(String(remainingAmount), group.currencyType) })
                            : t('expenses.amountExceeded', { amount: Utils.formatAmountByCurrency(String(Math.abs(remainingAmount)), group.currencyType) })
                        }
                    </Text>
                </Touchable>
            )}
        </View>
    ), [splitType, groupMembers, remainingAmount, group.currencyType, t, renderMemberItem, distributeRemainingAmount]);

    const renderImagePickerModal = () => (
        <Modal
            isVisible={isImagePickerVisible}
            onBackdropPress={() => setImagePickerVisible(false)}
            style={styles.bottomModal}
            animationIn="slideInUp"
            animationOut="slideOutDown"
        >
            <View style={styles.bottomModalContent}>
                <View style={styles.bottomSheetHeader}>
                    <View style={styles.bottomSheetIndicator} />
                    <Text style={styles.modalTitle}>{t('common.selectImage')}</Text>
                </View>
                <View style={styles.imagePickerOptions}>
                    <Touchable style={styles.modalOption} onPress={handleTakePhoto}>
                        <Text style={styles.modalOptionText}>{t('common.takePhoto')}</Text>
                    </Touchable>
                    <Touchable style={styles.modalOption} onPress={handleChooseFromLibrary}>
                        <Text style={styles.modalOptionText}>{t('common.chooseFromLibrary')}</Text>
                    </Touchable>
                </View>
            </View>
        </Modal>
    );

    const renderPayerModal = () => (
        <Modal
            isVisible={isPayerModalVisible}
            onBackdropPress={() => setPayerModalVisible(false)}
            style={styles.bottomModal}
            animationIn="slideInUp"
            animationOut="slideOutDown"
        >
            <View style={styles.bottomModalContent}>
                <View style={styles.bottomSheetHeader}>
                    <View style={styles.bottomSheetIndicator} />
                    <Text style={styles.modalTitle}>{t('expenses.selectPayer')}</Text>
                </View>
                <ScrollView style={styles.modalScroll}>
                    {group.members.map((member) => (
                        <Touchable
                            key={member.userId}
                            style={styles.payerOption}
                            onPress={() => {
                                setSelectedPayer(member);
                                setPayerModalVisible(false);
                            }}
                        >
                            <View style={styles.memberInfo}>
                                <Text style={styles.memberName}>{member.name}</Text>
                                <Text style={styles.memberEmail}>{member.email}</Text>
                            </View>
                            {selectedPayer?.userId === member.userId && (
                                <IconCheck width={20} height={20} color={COLORS.BLUE_500} />
                            )}
                        </Touchable>
                    ))}
                </ScrollView>
            </View>
        </Modal>
    );

    const renderDatePicker = () => (
        <DatePicker
            modal
            open={isDatePickerVisible}
            date={selectedDate}
            onConfirm={(date) => {
                setDatePickerVisible(false);
                setSelectedDate(date);
            }}
            onCancel={() => {
                setDatePickerVisible(false);
            }}
            mode="date"
        />
    );

    const shake = () => {
        shakeAnim.setValue(0);
        Animated.sequence([
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -6, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true })
        ]).start();
    };

    return (
       
        <View style={styles.container}>
            <HeaderBar 
                hasBack 
                title={t('expenses.add')}
            />
            <KeyboardAwareScrollView
                style={{flex: 1}}
                contentContainerStyle={{flexGrow: 1}}
                enableOnAndroid={true}
                extraScrollHeight={80}
                keyboardShouldPersistTaps="handled"
            >
                <ScrollView>
                    <View style={styles.content}>
                        {renderTitleInput()}
                        {renderAmountInput()}
                        {renderPaidByAndDateSection()}
                        <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
                            {renderSplitSection()}
                        </Animated.View>
                    </View>
                </ScrollView>
            </KeyboardAwareScrollView>
            <View style={styles.footer}>
                <Touchable 
                    style={styles.addButton}
                    onPress={handleAddExpense}
                >
                    <Text style={styles.addButtonText}>{t('common.add')}</Text>
                </Touchable>
            </View>
            {renderPayerModal()}
            {renderImagePickerModal()}
            {renderDatePicker()}
            {showSplitTooltip && (
                <Pressable style={styles.tooltipOverlay} onPress={closeSplitTooltip}>
                    <Animated.View
                        style={[
                            styles.tooltipContainer,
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
                            {SPLIT_OPTIONS.map(option => (
                                <Touchable
                                    key={option.id}
                                    style={[
                                        styles.tooltipItem,
                                        splitType === option.id && styles.tooltipItemActive
                                    ]}
                                    onPress={() => {
                                        handleSplitTypeChange(option.id);
                                        closeSplitTooltip();
                                    }}
                                >
                                    <Text style={styles.tooltipSymbol}>{option.icon}</Text>
                                    <View style={styles.tooltipTextContainer}>
                                        <Text style={styles.tooltipCode}>{option.label}</Text>
                                    </View>
                                </Touchable>
                            ))}
                        </ScrollView>
                    </Animated.View>
                </Pressable>
            )}
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16
    },
    footer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.GRAY_100,
        backgroundColor: COLORS.WHITE
    },
    flex1: {
        flex: 1
    },
    marginRight8: {
        marginRight: 8
    },
    rowContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end'
    },
    inputContainer: {
        marginBottom: 24
    },
    label: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_500,
        marginBottom: 4
    },
    inputWrapper: {
        width: '100%',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_200
    },
    input: {
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_500,
        fontSize: Configs.FontSize.size16,
    },
    amountInput: {
        fontSize: Configs.FontSize.size16,
        color: COLORS.GRAY_900
    },
    cameraButton: {
        width: 48,
        height: 48,
        borderRadius: 8,
        backgroundColor: COLORS.GRAY_50,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 12,
        marginBottom: 8
    },
    currencyText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900
    },
    selectButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_200,
        paddingHorizontal: 4,
        paddingVertical: 18,
        gap: 8
    },
    selectButtonText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_500,
        width: '70%'
    },
    sortIcon: {
        marginLeft: 'auto'
    },
   
    splitContainer: {
        backgroundColor: COLORS.WHITE,
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200,
        marginBottom: 24
    },
    splitHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    splitTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flex: 1,
        paddingVertical: 8
    },
    splitTypeInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    splitTypeIcon: {
        fontSize: 20,
        color: COLORS.BLUE_500,
        fontFamily: Configs.FontFamily.semiBold
    },
    splitTitle: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900
    },
   
    memberInfo: {
        flex: 1,
        marginRight: 12,
        flexDirection: 'column'
    },
    memberName: {
        fontSize: 15,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginBottom: 4
    },
    
    addButton: {
        backgroundColor: COLORS.BLUE_500,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center'
    },
    addButtonText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.WHITE
    },
    bottomModal: {
        margin: 0,
        justifyContent: 'flex-end'
    },
    bottomModalContent: {
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingBottom: Platform.OS === 'ios' ? 34 : 24,
        maxHeight: '80%'
    },
    bottomSheetHeader: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    bottomSheetIndicator: {
        width: 40,
        height: 4,
        backgroundColor: COLORS.GRAY_300,
        borderRadius: 2,
        marginBottom: 16
    },
    imagePickerOptions: {
        paddingTop: 8
    },
    modalScroll: {
        maxHeight: 400
    },
    modalOption: {
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    modalOptionText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        textAlign: 'left'
    },
    payerOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16
    },
    memberEmail: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500
    },
    amountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    currencyDisplay: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.GRAY_50,
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderRadius: 8
    },
    tooltipOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99
    },
    tooltipContainer: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: 220,
        transform: [{translateX: -110}, {translateY: -200}],
        backgroundColor: COLORS.WHITE,
        borderRadius: 16,
        paddingVertical: 8,
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
        zIndex: 100
    },
    tooltipScroll: {
        maxHeight: 320
    },
    tooltipItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 20,
        gap: 16
    },
    tooltipItemActive: {
        backgroundColor: COLORS.BLUE_50
    },
    tooltipSymbol: {
        fontSize: 20,
        width: 24,
        height: 24,
        textAlign: 'center',
        lineHeight: 24,
        backgroundColor: COLORS.GRAY_50,
        borderRadius: 12,
        overflow: 'hidden',
        color: COLORS.BLUE_500
    },
    tooltipTextContainer: {
        flex: 1
    },
    tooltipCode: {
        fontSize: Configs.FontSize.size15,
        color: COLORS.GRAY_900,
        fontFamily: Configs.FontFamily.medium
    },
  
    modalTitle: {
        fontSize: Configs.FontSize.size18,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_900,
        textAlign: 'center',
        marginBottom: 16
    },
    distributeButton: {
        marginTop: 16,
        padding: 12,
        backgroundColor: COLORS.BLUE_50,
        borderRadius: 8,
        alignItems: 'center'
    },
    distributeButtonText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.BLUE_500
    }
});

export default AddExpenseScreen;
