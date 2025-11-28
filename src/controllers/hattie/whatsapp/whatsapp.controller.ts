import {faker} from '@faker-js/faker';
import {BaseController} from '../../base.controller';

interface WhatsAppChat {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: Date;
  unreadCount: number;
  isOnline: boolean;
}

export class WhatsAppController extends BaseController<WhatsAppChat>{

  protected get endpoint(): string {
    return '/mock/hattie/whatsapp';
  }

  public generate(count: number = 15): WhatsAppChat[] {
    return Array.from({length: count}, () => ({
      id: faker.string.uuid(),
      name: faker.person.fullName(),
      avatar: faker.image.avatar(),
      lastMessage: faker.lorem.sentence(),
      timestamp: faker.date.recent(),
      unreadCount: faker.number.int({min: 0, max: 10}),
      isOnline: faker.datatype.boolean()
    }))
  }

  // public static generate_request_hash(req) {
  //   // 1. Create a string combining the method and URL with a separator
  //   //    Separator (:) prevents "GET /users" and "GE T/users" from hashing the same
  //   const dataToHash = `${req.method}:${req.url}`;
  //
  //   // 2. Create the hash
  //   //    'sha256' is standard. Use 'md5' if you need a shorter string and security isn't critical.
  //   const hash = crypto.createHash('sha256')
  //     .update(dataToHash)
  //     .digest('hex');
  //
  //   return hash;
  // }
}
