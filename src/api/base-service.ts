import apiSauce from 'apisauce';

import StorageUtils from '../utils/StorageUtils';
import Validate from '../utils/Validate';
import { Events } from '../commons/constants';
import { TIMEOUT_API } from '../commons/Configs';
import Languages from '../commons/Languages';
import { EventEmitter } from '../utils/EventEmitter';
import ToastUtils from '../utils/ToastUtils';
import { API_CONFIG } from './constants';
import { HeaderType } from './types';
import SessionManager, { DeviceInfos } from '@/managers/SessionManager';
import i18n from '../i18n';

// Định nghĩa interface cho response API
export interface ApiResponse<T = any> {
    errorCode: number;
    message: string;
    data: T;
    errors?: string[];
}

export const ResponseCodes = {
    Success: 0, // Thành công
    Failed: -1, // Thất bại
    
    BadRequest: 400,
    NotFound: 404,
    ServerError: 500,
    TokenInvalid: 401,
    Timeout: 408,
    Permission: 403,
    InvalidUser: 102,
    UserLocked: 101,
    UserNotActive: 999,
    UserExits: 402,
    DeviceExits: 405,
    Expires: 406,
    Used: 407,
    UserProfileExits: 409,
    EmailNotNull: 410,
    DecryptFail: 411
};

const HEADER = {
    Accept: 'application/json',
    'Content-Type': 'application/json'
};

const getHeader = (tokenNotRequired?: boolean) => {
    const myHeader: HeaderType = {
        ...HEADER,
        DeviceId: DeviceInfos.DeviceId,
        DeviceName: DeviceInfos.DeviceName
    };
    if (!tokenNotRequired && SessionManager.accessToken) {
        myHeader.Authorization = `Bearer ${SessionManager.accessToken}`;
    }
    return myHeader;
};

export class BaseService {
    latestParamBeforeEncrypted = null; // use for case resume current request

    api = (baseURL?: string, tokenNotRequired?: boolean) => {
        const defHeader = getHeader(tokenNotRequired);
        const _api = apiSauce.create({
            baseURL: baseURL || API_CONFIG.DEV_URL,
            headers: defHeader,
            timeout: TIMEOUT_API
        });

        _api.addAsyncResponseTransform(async (response: any) => {
            if (response.data) {
                const { errorCode, message, data } = response.data;
                
                // Xử lý lỗi dựa vào errorCode
                this.handleErrorCode(errorCode, message);
                
                // Lưu token nếu có trong response
                if (data?.token) {
                    await SessionManager.setAccessToken(data.token);
                }
                
                // Cập nhật thông tin thành công/thất bại cho response
                response.success = errorCode === 0;
                response.message = message;
            }
        });

        return _api;
    };

    handleErrorCode(errorCode: number, message: string) {
        // Lấy message đa ngôn ngữ nếu là key
        let errorMsg = message;
        if (typeof message === 'string' && message.startsWith('errors.')) {
            errorMsg = i18n.t(message);
        }
        
        // Xử lý theo mã lỗi
        if (errorCode === 0) {
            // Thành công, không làm gì
            return;
        }
        switch (errorCode) {
            case ResponseCodes.TokenInvalid:
                // Không hiển thị toast ở đây, để RootStack xử lý thông báo
                // Chỉ emit event LOGOUT để các thành phần khác trong app có thể lắng nghe và xử lý
                EventEmitter.emit(Events.LOGOUT);
                break;
            case ResponseCodes.Permission:
                ToastUtils.showErrorToast(i18n.t('errors.forbidden') || errorMsg);
                break;
            default:
                // Các lỗi khác, hiển thị message từ server nếu có
                ToastUtils.showErrorToast(errorMsg || i18n.t('errors.default'));
                break;
        }
    }

    buildUrlEncoded = (data: any) => {
        const params = new URLSearchParams();
        Object.keys(data).map((key) => params.append(key, data[key]));
        return params;
    };

    buildFormData = (data: any) => {
        const formData = new FormData();
        const keys = Object.keys(data);
        
        if (keys && keys.length > 0) {
            keys.forEach((key) => {
                if (data[key] instanceof Array) {
                    if (data[key].length > 0) {
                        for (let i = 0; i < data[key].length; i++) {
                            formData.append(`${key}`, data[key][i]);
                        }
                    }
                } else if (key === 'avatar' && data[key]) {
                    // Xử lý file avatar đặc biệt
                    const fileUri = data[key]?.uri || data[key];
                    const fileType = data[key]?.type || 'image/jpeg';
                    const fileName = data[key]?.name || 'avatar.jpg';
                    
                    formData.append(key, {
                        uri: fileUri,
                        type: fileType,
                        name: fileName
                    } as any);
                } else if (data[key] !== undefined && data[key] !== null) {
                    formData.append(key, data[key]);
                }
            });
        }
        
        return formData;
    };

    appendFileToFormData = (uri: string, name: string) => {
        return {
            file: {
                name,
                uri,
                type: '*/*'
            }
        };
    };

    // getEncryptRSA = async (Data: string) =>
    //     this.api().post(API_CONFIG.ENCRYPT, { Data });

    insertDeviceInfo = (data: any) => {
        data.deviceId = DeviceInfos.DeviceId;
        data.deviceName = DeviceInfos.DeviceName;
        return data;
    };

    // cache data
    requestSavedData = async (endPoint: string, postParam?: any) => {
        const keySaved = endPoint;

        const savedData = await StorageUtils.getDataByKey(keySaved);
        if (savedData) {
            return { success: true, data: JSON.parse(savedData) };
        }
        let response;
        if (postParam) {
            response = await this.api().post(endPoint, postParam);
        } else {
            response = await this.api().get(endPoint);
        }

        if (response.success) {
            const resData = response.data;
            const jData = JSON.stringify(resData);
            await StorageUtils.saveDataToKey(keySaved, jData);
            return { success: true, data: resData };
        }
        return { success: false, data: null };
    };
    
    // Các hàm tiện ích cho API
    get = async <T>(endpoint: string, params?: any, tokenNotRequired?: boolean) => {
        const response = await this.api(undefined, tokenNotRequired).get<ApiResponse<T>>(endpoint, params);
        return response.data as ApiResponse<T>;
    };
    
    post = async <T>(endpoint: string, data?: any, tokenNotRequired?: boolean) => {
        const response = await this.api(undefined, tokenNotRequired).post<ApiResponse<T>>(endpoint, data);
        return response.data as ApiResponse<T>;
    };
    
    postForm = async <T>(endpoint: string, data?: any, tokenNotRequired?: boolean) => {
        const formData = this.buildFormData(data);
        const apiInstance = this.api(undefined, tokenNotRequired);
        apiInstance.setHeaders({
            'Content-Type': 'multipart/form-data'
        });
        const response = await apiInstance.post<ApiResponse<T>>(endpoint, formData);
        return response.data as ApiResponse<T>;
    };

    put = async <T>(endpoint: string, data?: any, tokenNotRequired?: boolean) => {
        const response = await this.api(undefined, tokenNotRequired).put<ApiResponse<T>>(endpoint, data);
        return response.data as ApiResponse<T>;
    };
}
