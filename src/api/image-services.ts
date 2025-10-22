/// <reference lib="dom" />
import { Platform } from 'react-native';

import Languages from '@/commons/Languages';
import ToastUtils from '@/utils/ToastUtils';
import Utils from '@/utils/Utils';
import { BaseService } from './base-service';
import { API_CONFIG } from './constants';

interface UploadResponse {
    success: boolean;
    url: string;
}

export class ImageServices extends BaseService {
    uploadImage = async (file: string): Promise<UploadResponse> => {
        const form = new FormData();
        const fileToUpload = Platform.select({
            android: {
                uri: file,
                type: 'image/jpeg',
                name: Utils.getFileNameByPath(file)
            },
            ios: {
                uri: file.replace('file://', ''),
                type: 'image/jpeg',
                name: Utils.getFileNameByPath(file)
            }
        });

        if (!fileToUpload) {
            throw new Error(Languages.errorMsg.errQuery);
        }

        form.append('file', fileToUpload as any);

        const config = {
            headers: {
                'Accept': 'multipart/form-data',
                'Content-Type': 'multipart/form-data'
            }
        };

        const resUpload =  await this.api().post(API_CONFIG.UPLOAD_GROUP_IMAGE, form, config) as any;
        
        if (resUpload?.success && resUpload?.data) {
            return {
                success: true,
                url: resUpload.data?.data?.imageUrl
            };
        }
        
        throw new Error(Languages.errorMsg.errQuery);
    };
}
