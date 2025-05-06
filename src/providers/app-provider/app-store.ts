import {makeObservable, observable, action} from 'mobx';

import {NetworkManager} from '@/managers/NetworkManager';
import {ApiServices} from '@/api';
import SessionManager from '@/managers/SessionManager';

class AppStore {
  @observable networkManager = new NetworkManager();

  apiServices = new ApiServices();

  @observable isLoggedIn: boolean = false;

  constructor() {
      makeObservable(this);
      // await this.checkLoginStatus();
  }

  @action setIsLoggedIn(value: boolean) {
      this.isLoggedIn = value;
  }

  @action async checkLoginStatus() {
      const user = await SessionManager.getUserInfo();
      this.isLoggedIn = !!user;
  }
}

export type AppStoreType = AppStore;
export default AppStore;
