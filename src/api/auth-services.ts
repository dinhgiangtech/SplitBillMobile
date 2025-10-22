// External imports
import {Platform} from 'react-native';
import DeviceInfo from 'react-native-device-info';

// Internal imports
import {BaseService, ApiResponse} from './base-service';
import {API_CONFIG} from './constants';

// Định nghĩa interface cho response đăng nhập
export interface LoginResponse {
  token: string;
  userId: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  avatar?: string;
}

// Định nghĩa interface cho response đăng ký
export interface RegisterResponse {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  avatar?: string;
  token: string;
  userId: string;
}

export interface LogoutResponse {
  success: boolean;
}

export class AuthServices extends BaseService {
    // Đăng nhập bằng email và password
    login = async (
        email: string,
        password: string,
        deviceId?: string,
        fcmToken?: string,
    ) => {
        return this.post<LoginResponse>(API_CONFIG.LOGIN, {
            email,
            password,
            deviceId,
            fcmToken
        });
    };

    // Đăng ký tài khoản mới
    register = async (userData: {
    email: string;
    password: string;
    fullName: string;
    phoneNumber?: string;
    avatar?: any;
  }) => {
        return this.postForm<RegisterResponse>(API_CONFIG.REGISTER, userData);
    };

    // Đăng xuất
    logout = async (deviceId?: string) => {
        try {
            // Đảm bảo có deviceId - nếu không có, truyền chuỗi rỗng thay vì undefined
            const actualDeviceId = deviceId || '';
            
            // Token sẽ được thêm tự động trong Authorization header từ base-service
            return this.post<LogoutResponse>(API_CONFIG.LOGOUT, {
                deviceId: actualDeviceId,
                platform: Platform.OS
            }, false);
        } catch (error) {
            // Xử lý lỗi khi gọi API logout
            console.error('Logout error:', error);
            // Vẫn trả về một đối tượng để logic xử lý không bị lỗi
            return {
                errorCode: 500,
                message: 'Error during logout',
                data: { success: false }
            };
        }
    };

    facebookLogin = async (
        accessToken: string,
        deviceId?: string,
        fcmToken?: string,
    ) => {
        return this.post<LoginResponse>(API_CONFIG.FACEBOOK_LOGIN, {
            accessToken,
            deviceId,
            fcmToken
        });
    };

    googleLogin = async (
        idToken: string,
        deviceId?: string,
        fcmToken?: string,
    ) => {
        return this.post<LoginResponse>(API_CONFIG.GOOGLE_LOGIN, {
            idToken,
            deviceId,
            fcmToken
        });
    };

    appleLogin = async (
        idToken: string,
        fullName?: string,
        deviceId?: string,
        fcmToken?: string,
        platform?: string,
        appVersion?: string,
    ) => {
        return this.post<LoginResponse>(API_CONFIG.APPLE_LOGIN, {
            idToken,
            fullName,
            deviceId,
            fcmToken,
            platform,
            appVersion
        });
    };

    getUserInfo = async () => {
        return this.get<any>(API_CONFIG.GET_PROFILE);
    };

    updateProfile = async (profileData: {
        fullName?: string;
        phoneNumber?: string;
        avatar?: string;
        dob?: string;
        gender?: number;
    }) => {
        return this.post<any>(API_CONFIG.UPDATE_PROFILE, profileData);
    };
}
