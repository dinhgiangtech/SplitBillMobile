import {BaseService} from './base-service';
import {API_CONFIG} from './constants';

export interface RecentExpense {
    _id: string;
    title: string;
    amount: number;
    date: string;
    paidBy: {
        name?: string;
        email?: string;
        phoneNumber?: string;
    };
}

export interface GroupItem {
    _id: string;
    name: string;
    description?: string;
    category: string;
    currencyType: string;
    image?: string;
    createdAt: string;
    totalBalance: number;
    memberCount: number;
    userRole: string;
    userStatus: string;
    isOwner: boolean;
    lastActivityAt: string;
    userDebt: number; // Tổng số tiền user nợ trong group này
    userCredit: number; // Tổng số tiền user được nợ trong group này
    netBalance: number; // Số dư ròng (âm = nợ, dương = được nợ)
    recentExpenses: RecentExpense[]; // 2 expense gần nhất
}

export interface GroupListResponse {
    data: {
        items: GroupItem[];
        total: number;
        totalUserDebt: number; // Tổng số tiền user nợ trong tất cả groups
        totalUserCredit: number; // Tổng số tiền user được nợ trong tất cả groups
        netTotalBalance: number; // Tổng số dư ròng
    };
    message?: string;
    errorCode?: number;
}

// export interface GroupResponse= {
    
// }

class GroupServices extends BaseService {
    createGroup = async (groupData: any) => {
        return this.post(API_CONFIG.CREATE_GROUP, groupData);
    };
    getGroupsByUser = async (params?: {
        search?: string;
        category?: string;
        page?: number;
        pageSize?: number;
    }) => {
        return this.get<GroupListResponse>(API_CONFIG.GET_GROUPS_BY_USER, params);
    };
    addMember = async (groupId: string, members: any[]) => {
        return this.post(API_CONFIG.ADD_MEMBER_TO_GROUP, {groupId, members});
    };
    getGroupMembers = async (groupId: string) => {
        return this.get<GroupListResponse>(API_CONFIG.GET_GROUP_MEMBERS, {groupId: groupId});
    };
    getGroupById = async (groupId: string) => {
        return this.get<GroupListResponse>(API_CONFIG.GET_GROUP_BY_ID, {groupId: groupId});
    };
    createExpense = async (expenseData: any) => {
        return this.post(API_CONFIG.CREATE_EXPENSE, expenseData);
    };
    getGroupExpenses = async (groupId: string) => {
        return this.get<GroupListResponse>(API_CONFIG.GET_GROUP_EXPENSES, {groupId: groupId});
    };
    getGroupBalances = async (groupId: string) => {
        return this.get<GroupListResponse>(API_CONFIG.GET_GROUP_BALANCES, {groupId: groupId});
    };
    settleDebt = async (settlementData: any) => {
        return this.post(API_CONFIG.SETTLE_DEBT, settlementData);
    };
    listSettles = async (groupId: string) => {
        return this.get<GroupListResponse>(API_CONFIG.LIST_SETTLES, {groupId: groupId});
    };
    getExpenseDetail = async (expenseId: string) => {
        return this.get<any>(API_CONFIG.DETAIL_EXPENSE, {expenseId: expenseId});
    };
    getSettleDetail = async (settleId: string) => {
        return this.get<any>(API_CONFIG.SETTLE_DETAIL, {settleId: settleId});
    };
    getGroupPreview = async (groupId: string) => {
        return this.get<any>(API_CONFIG.GET_GROUP_PREVIEW, {groupId: groupId});
    };
    getGroupPreviewByCode = async (groupCode: string) => {
        return this.get<any>(API_CONFIG.GET_GROUP_PREVIEW, {groupCode: groupCode});
    };
    joinGroupByCode = async (groupCode: string) => {
        return this.post(API_CONFIG.JOIN_GROUP_BY_CODE, {groupCode: groupCode});
    };
    getGroupInviteLink = async (groupId: string) => {
        return this.get<any>(API_CONFIG.GET_GROUP_INVITE_LINK, {groupId: groupId});
    };
}

export default GroupServices;
