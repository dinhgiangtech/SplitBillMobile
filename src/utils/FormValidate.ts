// import { CommonServices } from '@/api';
import Languages from '@/commons/Languages';
import Utils from './Utils';
import Validate from './Validate';

const validateEmoji = (username: string) => {
    return /!(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/.test(
        username
    );
};
const validateSpecialCharacters = (username: string) => {
    const reg = /^[a-zA-Z- ]+$/;
    return reg.test(removeAscent(username));
};
const validateNumber = (username: string) => {
    const reg = /^([^0-9]*)$/;
    return reg.test(username);
};
const validatePhone = (username: string) => {
    const reg = /((09|03|07|08|05)+([0-9]{8})\b)/g;
    return reg.test(username);
};
const validateEmail = (email: string) => {
    return email.match(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w\w+)+$/);
};
function removeAscent (str: string) {
    if (str === null || str === undefined) return str;
    str = str.toLowerCase();
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
    str = str.replace(/đ/g, 'd');
    return str;
}

function userNameValidate (userName: string, messages: any) {
    let errMsg = '';
    if (Validate.isStringEmpty(userName)) {
        errMsg = messages.userNameRequired;
    } else if (userName.length < 8) {
        errMsg = messages.userNameLength;
    } else if (!validateEmoji(userName) && !validateNumber(userName)) {
        errMsg = messages.userNameRegex;
    } else if (!validateSpecialCharacters(userName)) {
        errMsg = messages.userNameRegex;
    }
    return errMsg;
}
function emailValidate (email: string, messages: any) {
    let errMsg = '';
    if (Validate.isStringEmpty(email)) {
        errMsg = messages.emptyEmail;
    } else if (!validateEmail(email)) {
        errMsg = messages.invalidEmail;
    }
    return errMsg;
}
function cardValidate (card: string, messages: any) {
    let errMsg = '';
    if (Validate.isStringEmpty(card)) {
        errMsg = messages.cardNull;
    } else if (Number(card.length) !== 9 && card.length !== 12) {
        errMsg = messages.cardCheck;
    } else if (validateNumber(card)) {
        errMsg = messages.cardRegex;
    }
    return errMsg;
}

function passValidate (pwd: string, messages: any) {
    let errMsg = '';
    if (Validate.isStringEmpty(pwd)) {
        errMsg = messages.pwdNull;
    } else if (pwd.length < 8) {
        errMsg = messages.pwdCheck;
    }
    return errMsg;
}
function passConFirmValidate (pwd: string, conFirmPwd: string, messages: any) {
    let errMsg = '';
    if (Validate.isStringEmpty(conFirmPwd)) {
        errMsg = messages.pwdNull;
    } else if (pwd !== conFirmPwd) {
        errMsg = messages.conFirmPwd;
    }
    return errMsg;
}
function passConFirmPhone (phone: string, messages: any) {
    let errMsg = '';
    if (Validate.isStringEmpty(phone)) {
        errMsg = messages.phoneIsEmpty;
    } else if (!validatePhone(phone)) {
        errMsg = messages.phoneRegex;
    } else if (phone.length < 10 || phone.length > 10) {
        errMsg = messages.phoneCount;
    }
    return errMsg;
}
function birthdayValidator (value: string, messages: any) {
    let errMsg = '';
    const regexVar = /^([0-9]{2})\/([0-9]{2})\/([0-9]{4})$/; // add anchors; use literal
    const regexVarTest = regexVar.test(value); // pass the string, not the Date
    const userBirthDate = new Date(value.replace(regexVar, '$3-$2-$1')); // Use YYYY-MM-DD format
    const todayYear = new Date().getFullYear(); // Always use FullYear!!
    const cutOff19 = new Date(); // should be a Date
    cutOff19.setFullYear(todayYear - 18); // ...
    const cutOff95 = new Date();
    cutOff95.setFullYear(todayYear - 95);
    if (Validate.isStringEmpty(value)) {
        errMsg = messages.birthdayEmpty;
    } else if (!regexVarTest) {
    // Test this before the other tests
        errMsg = messages.birthdayNotNumber;
    } else if (userBirthDate > cutOff19) {
        errMsg = messages.birthdayAge18;
    } else if (userBirthDate < cutOff95) {
        errMsg = messages.birthdayAge95;
    } else {
        errMsg = '';
    }
    return errMsg;
}
function validateMoneyLoan (value: string, money: number, messages: any) {
    let err = '';
    const temp = Utils.formatTextToNumber(value) || 0;
    if (parseInt(temp.toString(), 10) === 0) {
        err = messages.notEqualZero;
    }
    if (Validate.isStringEmpty(value)) {
        err = messages.loanMoneyEmpty;
    }
    if (typeof temp === 'number' && temp > money) {
        err = messages.loanMoneyNotValid;
    }
    return err;
}
function inputNameEmpty (value: any, errEmpty: string) {
    let errMsg = '';
    if (Validate.isStringEmpty(value)) {
        errMsg = errEmpty;
    }
    return errMsg;
}
function validateCustomCode (value: string, messages: any) {
    let error = '';
    if (Validate.isStringEmpty(value)) {
        error = messages.customerCodeEmpty;
    }
    return error;
}
export default {
    userNameValidate,
    emailValidate,
    cardValidate,
    passValidate,
    passConFirmValidate,
    passConFirmPhone,
    birthdayValidator,
    validateMoneyLoan,
    validateCustomCode,
    inputNameEmpty
};
