import {makeObservable, observable, action} from 'mobx';
import {G} from 'react-native-svg';

export interface GroupMember {
    userId?: string;
    email?: string;
    phoneNumber?: string;
    name: string;
    status: 'pending' | 'active';
    role: 'owner' | 'member';
}

export interface GroupStoreType {
    _id: string;
    name: string;
    category: string;
    currencyType: string;
    members: GroupMember[];
    createdAt: string;
    updatedAt: string;
}

export interface MemberStoreType {
    name: string;
    emailOrPhoneNumber: string;
    hasAccount?: boolean;
    userId?: string;
    status?: 'pending' | 'active';
}

class GroupStore {
    @observable currentGroup: GroupStoreType | null = null;
    @observable member: MemberStoreType[] = [];
    @observable pendingGroups: GroupStoreType[] = [];
    @observable activeGroups: GroupStoreType[] = [];

    constructor() {
        makeObservable(this);
    }

    @action addMember(member: MemberStoreType) {
        // Kiểm tra trùng lặp trước khi thêm
        const exists = this.member.some(m => 
            m.emailOrPhoneNumber === member.emailOrPhoneNumber
        );
        if (!exists) {
            this.member = [...this.member, member];
        }
    }
    @action resetMember() {
        this.member = [];
    }

    @action removeMember(member: MemberStoreType) {
        this.member = this.member.filter(
            (m) => m.emailOrPhoneNumber !== member.emailOrPhoneNumber
        );
    }

    @action removeMemberByPhone(phoneNumber: string) {
        this.member = this.member.filter(
            (m) => m.emailOrPhoneNumber !== phoneNumber
        );
    }

    @action setCurrentGroup(group: GroupStoreType) {
        this.currentGroup = group;
    }

    @action setGroups(groups: GroupStoreType[]) {
        this.pendingGroups = groups.filter(g => 
            g.members.some(m => m.status === 'pending')
        );
        this.activeGroups = groups.filter(g => 
            g.members.every(m => m.status === 'active')
        );
    }

    @action acceptGroupInvite(groupId: string) {
        // Update local state
        const group = this.pendingGroups.find(g => g._id === groupId);
        if (group) {
            // Move from pending to active
            this.pendingGroups = this.pendingGroups.filter(g => g._id !== groupId);
            group.members = group.members.map(m => ({...m, status: 'active'}));
            this.activeGroups = [...this.activeGroups, group];
        }
    }

    @action rejectGroupInvite(groupId: string) {
        // Remove from pending groups
        this.pendingGroups = this.pendingGroups.filter(g => g._id !== groupId);
    }
}

export default GroupStore;
