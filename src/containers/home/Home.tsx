import {observer} from 'mobx-react';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import {GroupItem} from '@/api/group-services';
import IcFilter from '@/assets/icons/ic_filter.svg';
import IconLink from '@/assets/icons/ic_link.svg';
import IcPlus from '@/assets/icons/ic_plus.svg';
import IcSearch from '@/assets/icons/ic_search.svg';
import IcPlane from '@/assets/icons/plane-solid.svg';
import IcHome from '@/assets/icons/home-solid.svg';
import IcCouple from '@/assets/icons/heart-solid.svg';
import IcParty from '@/assets/icons/beer-solid.svg';
import IcCompany from '@/assets/icons/work-solid.svg';
import IcOther from '@/assets/icons/pen-solid.svg';
import {Configs} from '@/commons/Configs';
import ScreenNames from '@/commons/ScreenNames';
import {AvatarGroup, Touchable} from '@/components';
import HeaderHome from '@/components/HeaderHomeScreen';
import {useAppStore} from '@/hooks';
import Navigator from '@/routers/Navigator';
import {COLORS} from '@/theme';
import Utils from '@/utils/Utils';

const CATEGORY_ICONS = {
  Home: IcHome,
  Trip: IcPlane,
  Couple: IcCouple,
  Party: IcParty,
  Company: IcCompany,
  Other: IcOther,
};

const CATEGORY_COLORS = {
  Home: {
    background: '#E8F5E9',
    icon: '#43A047',
  },
  Trip: {
    background: '#E3F2FD',
    icon: '#1E88E5',
  },
  Couple: {
    background: '#FCE4EC',
    icon: '#E91E63',
  },
  Party: {
    background: '#FFF3E0',
    icon: '#FB8C00',
  },
  Company: {
    background: '#EDE7F6',
    icon: '#5E35B1',
  },
  Other: {
    background: '#ECEFF1',
    icon: '#546E7A',
  },
};

const CATEGORY_OPTIONS = [
  {key: 'Home', label: 'home', icon: IcHome, color: CATEGORY_COLORS.Home},
  {key: 'Trip', label: 'trip', icon: IcPlane, color: CATEGORY_COLORS.Trip},
  {
    key: 'Couple',
    label: 'couple',
    icon: IcCouple,
    color: CATEGORY_COLORS.Couple,
  },
  {key: 'Party', label: 'party', icon: IcParty, color: CATEGORY_COLORS.Party},
  {
    key: 'Company',
    label: 'company',
    icon: IcCompany,
    color: CATEGORY_COLORS.Company,
  },
  {key: 'Other', label: 'other', icon: IcOther, color: CATEGORY_COLORS.Other},
];

const HomeScreen = observer(() => {
  const [isOptionsVisible, setOptionsVisible] = useState(false);
  // Removed animation ref - no longer needed
  const {t} = useTranslation();
  const appStore = useAppStore();
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalBalance, setTotalBalance] = useState({
    totalUserDebt: 0,
    totalUserCredit: 0,
    netTotalBalance: 0,
  });
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // Search states
  const [searchText, setSearchText] = useState('');
  const searchInputRef = useRef<any>(null);

  // Pagination refs (use ref to avoid re-render)
  const currentPageRef = useRef(1);
  const pageSizeRef = useRef(10);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    fetchGroups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch lại groups khi filter thay đổi
  useEffect(() => {
    if (!loading) {
      resetAndFetchGroups();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, searchText]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchText !== '') {
        resetAndFetchGroups();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchText]);

  const resetAndFetchGroups = async () => {
    currentPageRef.current = 1;
    setHasMoreData(true);
    await fetchGroups(true);
  };

  const fetchGroups = async (reset = false) => {
    if (refreshing && !reset) return; // Prevent multiple simultaneous fetches
    if (reset) {
      setLoading(true);
      currentPageRef.current = 1;
    } else {
      setLoadingMore(true);
    }
    setError(null);

    try {
      const params: any = {
        page: currentPageRef.current,
        pageSize: pageSizeRef.current,
      };

      // Only add category filter if a category is selected
      if (selectedCategory) {
        params.category = selectedCategory;
      }

      // Add search filter if search text exists
      if (searchText.trim()) {
        params.search = searchText.trim();
      }

      const res = await appStore.apiServices.groupServices.getGroupsByUser(
        params,
      );
      if (res?.data) {
        const responseData = res.data as any;

        if (reset) {
          setGroups(responseData.items);
        } else {
          setGroups(prev => [...prev, ...responseData.items]);
        }

        setTotalBalance({
          totalUserDebt: responseData.totalUserDebt || 0,
          totalUserCredit: responseData.totalUserCredit || 0,
          netTotalBalance: responseData.netTotalBalance || 0,
        });

        // Check if there's more data
        setHasMoreData(responseData.items.length === pageSizeRef.current);
        if (!reset && responseData.items.length > 0) {
          currentPageRef.current = currentPageRef.current + 1;
        }
      }
    } catch (e) {
      setError(t('errors.default'));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    currentPageRef.current = 1;
    setHasMoreData(true);
    await fetchGroups(true);
    setRefreshing(false);
  };

  const toggleOptions = () => {
    setOptionsVisible(!isOptionsVisible);
  };

  const hideOptions = () => {
    setOptionsVisible(false);
  };

  const clearSearch = () => {
    setSearchText('');
    searchInputRef.current?.blur();
  };

  // Removed optionStyle - no longer needed

  const renderTotal = () => {
    const isPositive = totalBalance.netTotalBalance >= 0;
    const displayText = isPositive
      ? t('groupDetail.youLent')
      : t('groupDetail.youBorrowed');
    const displayAmount = Math.abs(totalBalance.netTotalBalance);

    return (
      <View style={styles.totalRow}>
        <View>
          <Text style={styles.totalTitle}>{displayText}</Text>
          <Text
            style={[
              styles.totalValue,
              {color: isPositive ? COLORS.GREEN_500 : COLORS.RED_600},
            ]}>
            {Utils.formatAmountByCurrency(displayAmount.toString(), 'VND')} VNĐ
          </Text>
        </View>
        <Touchable
          style={styles.filterBtn}
          onPress={() => setShowCategoryDropdown(!showCategoryDropdown)}>
          <IcFilter />
          {selectedCategory && <View style={styles.filterBadge} />}
        </Touchable>
      </View>
    );
  };
  const onPressGroup = (group: GroupItem) => {
    Navigator.navigateScreen(ScreenNames.groupDetail, {
      group: group,
    });
  };

  const renderItem = ({item}: {item: GroupItem}) => {
    return (
      <TouchableOpacity onPress={() => onPressGroup(item)} activeOpacity={0.8}>
        <View style={styles.groupCard}>
          <View style={styles.groupHeader}>
            <View style={styles.groupHeaderLeft}>
              <AvatarGroup
                image={item?.image}
                name={item?.name}
                category={
                  item?.category as
                    | 'Home'
                    | 'Trip'
                    | 'Couple'
                    | 'Party'
                    | 'Company'
                    | 'Other'
                }
                size={56}
              />
              <View>
                <Text style={styles.groupName}>{item?.name}</Text>
                <Text style={styles.groupCategory}>
                  {t(`createGroup.type.${item.category?.toLowerCase()}`) ||
                    item.category}
                </Text>
              </View>
            </View>
            <View style={styles.groupHeaderRight}>
              <Text
                style={[
                  styles.groupHeaderRightText,
                  item.netBalance >= 0
                    ? {color: COLORS.GREEN_500}
                    : {color: COLORS.RED_600},
                ]}>
                {item.netBalance >= 0
                  ? t('groupDetail.youLent')
                  : t('groupDetail.youBorrowed')}
              </Text>
              <Text
                style={[
                  styles.groupTotalDebt,
                  {
                    color:
                      item.netBalance >= 0 ? COLORS.GREEN_500 : COLORS.RED_600,
                  },
                ]}>
                {Utils.formatAmountByCurrency(
                  Math.abs(item.netBalance).toString(),
                  'VND',
                )}{' '}
                VNĐ
              </Text>
            </View>
          </View>
          <View style={styles.groupInfoBlock}>
            {item.recentExpenses && item.recentExpenses.length > 0 ? (
              <>
                {item.recentExpenses.map((expense, index) => (
                  <View
                    key={expense._id || index}
                    style={[
                      styles.recentExpenseContainer,
                      index < item.recentExpenses.length - 1 &&
                        styles.recentExpenseBorder,
                    ]}>
                    <Text style={styles.recentExpenseText} numberOfLines={1}>
                      {expense.paidBy.name || t('expenses.someone')} đã trả{' '}
                      {expense.title}{' '}
                      <Text style={styles.recentExpenseAmount}>
                        {Utils.formatAmountByCurrency(
                          expense.amount.toString(),
                          'VND',
                        )}
                        đ
                      </Text>
                    </Text>
                  </View>
                ))}
              </>
            ) : (
              <Text style={styles.groupCreatedAt}>{t('home.noActivity')}</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const handleCreateGroup = () => {
    Navigator.navigateScreen(ScreenNames.createGroup);
  };

  const renderContent = () => {
    if (loading && !refreshing) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.BLUE_500} />
        </View>
      );
    }

    if (error && !refreshing) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchGroups}>
            <Text style={styles.retryText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <FlatList
        data={groups}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.BLUE_500]}
            tintColor={COLORS.BLUE_500}
          />
        }
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>
              {searchText ? t('common.noResults') : t('home.noGroups')}
            </Text>
          </View>
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.loadingMoreContainer}>
              <ActivityIndicator size="small" color={COLORS.BLUE_500} />
              <Text style={styles.loadingMoreText}>{t('common.loading')}</Text>
            </View>
          ) : null
        }
        onEndReached={() => {
          if (hasMoreData && !loadingMore && !loading) {
            fetchGroups(false);
          }
        }}
        onEndReachedThreshold={0.5}
        contentContainerStyle={styles.listContainer}
      />
    );
  };

    return (
      <TouchableWithoutFeedback
        onPress={() => {
          hideOptions();
          setShowCategoryDropdown(false);
        }}>
        <View style={styles.container}>
        <HeaderHome />

        {/* Search Bar - Always visible in header */}
        <View style={styles.headerSearchContainer}>
          <View style={styles.headerSearchBar}>
            <IcSearch width={20} height={20} color={COLORS.GRAY_500} />
            <TextInput
              ref={searchInputRef}
              style={styles.headerSearchInput}
              placeholder={t('common.search')}
              placeholderTextColor={COLORS.GRAY_400}
              value={searchText}
              onChangeText={setSearchText}
              returnKeyType="search"
              autoCapitalize="none"
            />
            {searchText.length > 0 && (
              <TouchableOpacity
                onPress={clearSearch}
                style={styles.headerClearButton}>
                <Text style={styles.headerClearText}>×</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {renderTotal()}
        {renderContent()}

        {/* Category Dropdown - Render outside to ensure proper z-index */}
        {showCategoryDropdown && (
          <View style={styles.categoryDropdownOverlay}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.categoryDropdown}>
              {CATEGORY_OPTIONS.map(option => (
                <TouchableOpacity
                  key={option.key || 'all'}
                  style={[
                    styles.categoryDropdownOption,
                    selectedCategory === option.key &&
                      styles.categoryDropdownOptionActive,
                  ]}
                  onPress={() => {
                    // If clicking the same category, clear the filter
                    if (selectedCategory === option.key) {
                      setSelectedCategory(null);
                    } else {
                      setSelectedCategory(option.key);
                    }
                    setShowCategoryDropdown(false);
                  }}>
                  <View
                    style={[
                      styles.categoryIconContainer,
                      {backgroundColor: option.color?.background},
                    ]}>
                    <option.icon
                      width={20}
                      height={20}
                      fill={option.color?.icon}
                    />
                  </View>
                  <Text
                    style={[
                      styles.categoryDropdownText,
                      selectedCategory === option.key &&
                        styles.categoryDropdownTextActive,
                    ]}>
                    {t(`categories.${option.label}`)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <Touchable
          style={styles.fab}
          activeOpacity={0.8}
          onPress={toggleOptions}>
          <Text style={styles.fabIcon}>+</Text>
        </Touchable>
        {isOptionsVisible && (
          <View style={styles.optionsContainer}>
          <TouchableOpacity
            style={[styles.option, styles.optionStart]}
            onPress={handleCreateGroup}>
            <View style={styles.optionIcon}>
              <IcPlus width={16} height={16} color={COLORS.WHITE} />
            </View>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionText}>{t('home.startNewGroup')}</Text>
              <Text style={styles.optionSubtitle}>
                {t('home.startNewGroupDescription')}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Navigator.navigateScreen(ScreenNames.joinGroup)}
            style={[styles.option, styles.optionJoin]}>
            <View style={styles.optionIcon}>
              <IconLink width={24} height={24} color={COLORS.WHITE} />
            </View>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionText}>
                {t('home.joinExistingGroup')}
              </Text>
              <Text style={styles.optionSubtitle}>
                {t('home.joinExistingGroupDescription')}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
});

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },
  headerSearchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.WHITE,
  },
  headerSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.GRAY_200,
    shadowColor: COLORS.BLACK,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerSearchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontFamily: Configs.FontFamily.regular,
    color: COLORS.GRAY_900,
    paddingVertical: 0,
  },
  headerClearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.GRAY_300,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  headerClearText: {
    fontSize: 16,
    color: COLORS.GRAY_600,
    fontFamily: Configs.FontFamily.bold,
    lineHeight: 16,
  },
  searchHeaderContainer: {
    backgroundColor: COLORS.BLUE_500,
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchBackButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  searchBackIcon: {
    fontSize: 24,
    color: COLORS.WHITE,
    fontFamily: Configs.FontFamily.bold,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    borderRadius: 28,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  searchIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.BLUE_50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontFamily: Configs.FontFamily.medium,
    color: COLORS.GRAY_900,
    paddingVertical: 0,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.GRAY_200,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  clearButtonText: {
    fontSize: 20,
    color: COLORS.GRAY_700,
    fontFamily: Configs.FontFamily.bold,
    lineHeight: 20,
  },
  searchResultsInfo: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.BLUE_50,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BLUE_100,
  },
  searchResultsText: {
    fontSize: 14,
    color: COLORS.BLUE_700,
    fontFamily: Configs.FontFamily.medium,
  },
  loadingMoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingMoreText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.GRAY_500,
    fontFamily: Configs.FontFamily.regular,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  totalRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    borderBottomWidth: 1,
    paddingBottom: 16,
    borderBottomColor: COLORS.GRAY_50,
  },
  totalTitle: {
    fontFamily: Configs.FontFamily.bold,
    color: COLORS.GRAY_900,
    fontSize: 16,
  },
  totalValue: {
    fontFamily: Configs.FontFamily.bold,
    color: COLORS.BLUE_500,
    fontSize: 16,
  },
  categoryDropdownOverlay: {
    position: 'absolute',
    top: 120,
    right: 16,
    zIndex: 9999,
  },
  filterBtn: {
    backgroundColor: COLORS.WHITE_300,
    padding: 14,
    borderRadius: 30,
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.BLUE_500,
  },
  categoryDropdown: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.GRAY_200,
    shadowColor: COLORS.GRAY_900,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 20,
    minWidth: 200,
    maxHeight: 300,
  },
  categoryDropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.GRAY_100,
  },
  categoryDropdownOptionActive: {
    backgroundColor: COLORS.BLUE_50,
  },
  categoryIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  categoryDropdownText: {
    fontSize: 14,
    fontFamily: Configs.FontFamily.medium,
    color: COLORS.GRAY_700,
    flex: 1,
  },
  categoryDropdownTextActive: {
    color: COLORS.BLUE_500,
    fontFamily: Configs.FontFamily.semiBold,
  },
  groupCard: {
    marginBottom: 20,
    borderRadius: 14,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: COLORS.GRAY_100,
    marginHorizontal: 16,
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
    borderColor: COLORS.GRAY_100,
  },
  groupHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupName: {
    color: COLORS.BLACK_2,
    fontFamily: Configs.FontFamily.semiBold,
    marginLeft: 12,
    fontSize: 18,
  },
  groupHeaderRight: {
    alignItems: 'flex-end',
  },
  groupHeaderRightText: {
    color: COLORS.GRAY_500,
    fontFamily: Configs.FontFamily.semiBold,
    fontSize: 14,
  },
  groupTotalDebt: {
    color: COLORS.BLUE_500,
    fontFamily: Configs.FontFamily.semiBold,
    fontSize: 16,
    marginTop: 4,
  },
  groupInfoBlock: {
    padding: 12,
    borderBottomStartRadius: 12,
    borderBottomEndRadius: 12,
  },
  groupCategory: {
    color: COLORS.GRAY_500,
    fontSize: 14,
    fontFamily: Configs.FontFamily.regular,
    marginLeft: 12,
  },
  groupCreatedAt: {
    color: COLORS.GRAY_400,
    fontSize: 13,
    fontFamily: Configs.FontFamily.regular,
  },
  optionsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    padding: 4,
    shadowColor: COLORS.GRAY_900,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 20,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  optionStart: {
    backgroundColor: COLORS.GRAY_50,
  },
  optionJoin: {
    backgroundColor: COLORS.GRAY_50,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionText: {
    fontSize: 16,
    fontFamily: Configs.FontFamily.semiBold,
    color: COLORS.GRAY_900,
  },
  optionSubtitle: {
    fontSize: 14,
    color: COLORS.GRAY_600,
    fontFamily: Configs.FontFamily.regular,
  },
  listContainer: {
    flexGrow: 1,
    paddingTop: 16,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.GRAY_500,
    fontFamily: Configs.FontFamily.regular,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: COLORS.RED_200,
    fontFamily: Configs.FontFamily.regular,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    backgroundColor: COLORS.BLUE_500,
    borderRadius: 8,
  },
  retryText: {
    fontSize: 14,
    color: COLORS.WHITE,
    fontFamily: Configs.FontFamily.semiBold,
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
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: COLORS.WHITE,
    zIndex: 10,
  },
  fabIcon: {
    color: COLORS.WHITE_100,
    fontSize: 28,
    fontWeight: '600',
  },
  recentExpenseText: {
    fontFamily: Configs.FontFamily.regular,
    color: COLORS.GRAY_500,
    fontSize: 14,
  },
  recentExpenseContainer: {
    paddingVertical: 8,
  },
  recentExpenseBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.GRAY_100,
    marginBottom: 8,
  },
  recentExpenseAmount: {
    fontFamily: Configs.FontFamily.bold,
    color: COLORS.BLACK_2,
    fontSize: 14,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.BLUE_500,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
});
