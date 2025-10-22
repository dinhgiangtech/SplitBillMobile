export enum CONTACT {
  PHONE = '19006907'
}


const baseUrl = 'https://api.closefriends.io.vn/api';


const url = {
    // Auth
    LOGIN: `${baseUrl}/signin`,
    REGISTER: `${baseUrl}/signup`,
    LOGOUT: `${baseUrl}/logout`,
    GOOGLE_LOGIN: `${baseUrl}/google-login`,
    FACEBOOK_LOGIN: `${baseUrl}/facebook-login`,
    APPLE_LOGIN: `${baseUrl}/apple-login`,

    // User
    GET_PROFILE: `${baseUrl}/user-profile`,
    UPDATE_PROFILE: `${baseUrl}/update-user-profile`,
    UPLOAD_GROUP_IMAGE: `${baseUrl}/upload-group-image`,
    CREATE_GROUP: `${baseUrl}/create-group`,
    GET_GROUPS_BY_USER: `${baseUrl}/groups`,
    GET_GROUP_MEMBERS: `${baseUrl}/get-group-members`,
    ADD_MEMBER_TO_GROUP: `${baseUrl}/add-member-to-group`,
    GET_GROUP_BY_ID: `${baseUrl}/get-group-detail`,
    //Expense
    CREATE_EXPENSE: `${baseUrl}/create-expense`,
    DETAIL_EXPENSE: `${baseUrl}/expense`,
    GET_GROUP_EXPENSES: `${baseUrl}/list-expenses`,
    GET_GROUP_BALANCES: `${baseUrl}/list-balances`,
    SETTLE_DEBT: `${baseUrl}/settle-debt`,
    LIST_SETTLES: `${baseUrl}/list-settles`,
    NOTIFICATIONS: `${baseUrl}/notifications`,
    SETTLE_DETAIL: `${baseUrl}/settle`,
    GET_GROUP_PREVIEW: `${baseUrl}/groups/preview`,
    JOIN_GROUP_BY_CODE: `${baseUrl}/join-group-by-code`,
    GET_GROUP_INVITE_LINK: `${baseUrl}/get-group-invite-link`
};

export const API_CONFIG = {
    ...url
};

