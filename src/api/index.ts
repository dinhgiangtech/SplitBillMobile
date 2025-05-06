import {observable} from 'mobx';
import {AuthServices} from './auth-services';
import {ImageServices} from './image-services';

export class ApiServices {
  @observable auth = new AuthServices();
  @observable imageServices = new ImageServices();
}
