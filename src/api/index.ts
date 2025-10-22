import {observable} from 'mobx';
import {AuthServices} from './auth-services';
import {ImageServices} from './image-services';
import GroupServices from './group-services';
import NotificationService from './notification-service';

export class ApiServices {
  @observable auth = new AuthServices();
  @observable imageServices = new ImageServices();
  @observable groupServices = new GroupServices();
  @observable notificationService = new NotificationService();
}
