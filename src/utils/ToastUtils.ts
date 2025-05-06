import { Events, ToastTypes } from '../commons/constants';
import { EventEmitter } from './EventEmitter';

function showToast(msg: string, type: keyof typeof ToastTypes) {
    console.log("msg",msg)
    if (msg) {
        const obj = {
            msg,
            type
        };
        // Emit event để hiển thị toast
        console.log("obj",obj)
        EventEmitter.emit(Events.TOAST, obj);
    }
}

function showSuccessToast(msg: string) {
    console.log("showSuccessToast",msg)
    showToast(msg, 'SUCCESS');
}

function showErrorToast(msg: string) {
    showToast(msg, 'ERR');
}

function showMsgToast(msg: string) {
    showToast(msg, 'MSG');
}

export default {
    showSuccessToast,
    showErrorToast,
    showMsgToast
};
