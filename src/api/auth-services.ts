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
    // if (userData.avatar) {
    // Nếu có avatar, sử dụng postForm để gửi multipart/form-data
        return this.postForm<RegisterResponse>(API_CONFIG.REGISTER, userData);
    // } else {
    //   // Nếu không có avatar, sử dụng post JSON bình thường
    //   return this.post<RegisterResponse>(API_CONFIG.REGISTER, userData);
    // }
    };

    // Đăng xuất
    // logout = async () => {
    //     return this.post('/auth/logout');
    // };

    // // Lấy thông tin user
    // getUserProfile = async () => {
    //     return this.get('/auth/profile');
    // };

    // Đăng nhập bằng token từ mạng xã hội
    // loginWithSocial = async (
    //     type: 'facebook' | 'google',
    //     token: string,
    //     deviceId?: string,
    // ) => {
    //     return this.post<LoginResponse>('/auth/social-login', {
    //         provider: type,
    //         token,
    //         deviceId
    //     });
    // };

    facebookLogin = async (
        accessToken: string,
        deviceId?: string,
        fcmToken?: string
    ) => {
        return this.post<LoginResponse>(API_CONFIG.FACEBOOK_LOGIN, {
            accessToken,
            deviceId,
            fcmToken
        });
    };

    googleLogin = async (
        accessToken: string,
        deviceId?: string,
        fcmToken?: string
    ) => {
        return this.post<LoginResponse>(API_CONFIG.GOOGLE_LOGIN, {
            accessToken,
            deviceId,
            fcmToken
        });
    };
}
