import {observer} from 'mobx-react';
import React from 'react';
import {StyleSheet, View, Text, FlatList, Image, TouchableOpacity} from 'react-native';
import HTMLView from 'react-native-htmlview';

import {HeaderBar, Touchable, Button} from '@/components';
import HeaderHome from '@/components/HeaderHomeScreen';
import {COLORS, HtmlStyles, Styles} from '@/theme';

// import
import IcSearch from '@/assets/icons/ic_search.svg';
import IcFilter from '@/assets/icons/ic_filter.svg';
import {Configs} from '@/commons/Configs';
import Navigator from '@/routers/Navigator';
import ScreenNames from '@/commons/ScreenNames';

const fakeData = [
    {
        groupName: 'Cà phê',
        totalDebt: '200.000 VNĐ',
        information: [
            { text: 'Đinh Giang nợ bạn 200.000VNĐ', status: 'normal' },
            { text: 'Trường Giang nợ bạn 200.000VNĐ', status: 'normal' }
        ]
    },
    {
        groupName: 'Ăn trưa',
        totalDebt: '240.000 VNĐ',
        information: [
            { text: 'Nguyễn Cường nợ bạn 200.000VNĐ', status: 'normal' },
            { text: 'Trường Giang nợ bạn 200.000VNĐ', status: 'normal' }
        ]
    },
    {
        groupName: 'Cùng phòng',
        totalDebt: '240.000 VNĐ',
        information: [
            { text: 'Đinh Phong nợ bạn 1.000.000.000VNĐ', status: 'normal' },
            { text: 'Đinh Dũng nợ bạn 1.000.000.000VNĐ', status: 'normal' }
        ]
    }
];

const HomeScreen = observer(() => {
    const renderRightIcon = () => {
        return (
            <Touchable
                onPress={() => {
                    Navigator.navigateScreen(ScreenNames.listContact);
                }}
                style={styles.headerRightBtn}
            >
                <Text style={styles.headerRightText}>Tạo nhóm</Text>
            </Touchable>
        );
    };
    const renderTotal = () => {
        return (
            <View style={styles.totalRow}>
                <View>
                    <Text style={styles.totalTitle}>Tổng cộng bạn đang nợ</Text>
                    <Text style={styles.totalValue}>60,000 VNĐ</Text>
                </View>
                <Touchable style={styles.filterBtn}>
                    <IcFilter />
                </Touchable>
            </View>
        );
    };
    const renderItem = ({item}: any) => {
        return (
            <View style={styles.groupCard}>
                <View style={styles.groupHeader}>
                    <View style={styles.groupHeaderLeft}>
                        <Image
                            style={styles.groupAvatar}
                            source={require('../../assets/images/illustrations/ic_fake.png')}
                        />
                        <Text style={styles.groupName}>{item?.groupName}</Text>
                    </View>
                    <View style={styles.groupHeaderRight}>
                        <Text style={styles.groupHeaderRightText}>Bạn đang nợ</Text>
                        <Text style={styles.groupTotalDebt}>{item?.totalDebt}</Text>
                    </View>
                </View>
                <View style={styles.groupInfoBlock}>
                    {item?.information.map((info: any, index: number) => {
                        const isLast = item?.information?.length - 1 === index;
                        return (
                            <View
                                key={index}
                                style={[
                                    styles.groupInfoRow,
                                    !isLast && { borderBottomWidth: 1, borderBottomColor: COLORS.GRAY_100 },
                                    isLast && { borderBottomEndRadius: 12, borderBottomStartRadius: 12 }
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.infoText,
                                        info.status === 'paid' && { textDecorationLine: 'line-through', color: '#A259FF' }
                                    ]}
                                    numberOfLines={1}
                                >
                                    {info.text}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            </View>
        );
    };
    return (
        <View style={styles.container}>
            <HeaderHome
                leftIcon={<IcSearch width={24} height={24} />}
                rightIcon={renderRightIcon()}
            />
            {renderTotal()}
            <FlatList
                contentContainerStyle={styles.flatListContent}
                data={fakeData}
                renderItem={renderItem}
            />
            <TouchableOpacity
                style={styles.fab}
                activeOpacity={0.8}
                onPress={() => Navigator.navigateScreen(ScreenNames.addExpense)}
            >
                <Text style={styles.fabIcon}>+</Text>
            </TouchableOpacity>
        </View>
    );
});

export default HomeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    headerRightBtn: {
        // Không cần style riêng nếu chỉ là text, nhưng có thể thêm nếu muốn
    },
    headerRightText: {
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.BLUE_500,
        fontSize: 16
    },
    totalRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        borderBottomWidth: 1,
        paddingBottom: 16,
        borderBottomColor: COLORS.GRAY_50
    },
    totalTitle: {
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_900,
        fontSize: 16
    },
    totalValue: {
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.BLUE_500,
        fontSize: 16
    },
    filterBtn: {
        backgroundColor: COLORS.WHITE_300,
        padding: 14,
        borderRadius: 30
    },
    groupCard: {
        marginBottom: 20,
        borderRadius: 14,
        flex: 1,
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GRAY_100,
        marginHorizontal: 16
    },
    groupHeader: {
        flexDirection: 'row',
        borderTopStartRadius: 14,
        borderTopEndRadius: 14,
        backgroundColor: COLORS.WHITE,
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 14,
        borderBottomWidth: 1,
        borderColor: COLORS.GRAY_100
    },
    groupHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    groupAvatar: {
        width: 44,
        height: 44,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.GRAY_100
    },
    groupName: {
        color: COLORS.BLUE_500,
        fontFamily: Configs.FontFamily.semiBold,
        marginLeft: 12,
        fontSize: 18
    },
    groupHeaderRight: {},
    groupHeaderRightText: {
        color: COLORS.BLUE_500,
        fontFamily: Configs.FontFamily.semiBold,
        marginLeft: 8,
        fontSize: 16
    },
    groupTotalDebt: {
        color: COLORS.BLUE_500,
        fontFamily: Configs.FontFamily.semiBold,
        marginLeft: 8,
        fontSize: 16
    },
    groupInfoBlock: {
        borderBottomStartRadius: 12,
        borderBottomEndRadius: 12
    },
    groupInfoRow: {
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: COLORS.WHITE
    },
    infoText: {
        color: COLORS.GRAY_700,
        fontSize: 15
    },
    btnAddExpense: {
        marginHorizontal: 16,
        marginTop: 24,
        marginBottom: 32,
        borderRadius: 12,
        paddingVertical: 18,
        width: '92%',
        alignSelf: 'center'
    },
    flatListContent: {
        marginTop: 16
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 28,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.BLUE_500,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.BLUE_500,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        elevation: 4,
        borderWidth: 2,
        borderColor: COLORS.WHITE,
        zIndex: 10
    },
    fabIcon: {
        color: COLORS.WHITE_100,
        fontSize: 28,
        fontWeight: '600'
    }
});

