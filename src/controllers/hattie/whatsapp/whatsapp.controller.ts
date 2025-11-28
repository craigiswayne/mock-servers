import {faker} from '@faker-js/faker';
import {BaseController} from '../../base.controller';
import {Request} from 'express';

import {
  Chat,
  ChatContact,
  ChatContactWithChat,
  ChatMessage,
  WhatsAppResponse
} from './whatsapp.interface';

export class WhatsAppController extends BaseController<WhatsAppResponse> {

  protected get endpoint(): string {
    return '/mock/hattie/whatsapp';
  }

  private generate_chat_message(): ChatMessage {
    return {
      message: faker.lorem.sentence(),
      time: faker.date.recent().toString(),
      // time: 'Mon Dec 10 2018 07:45:00 GMT+0000 (GMT)',
      senderId: faker.number.int(),
      feedback: {
        isSent: faker.datatype.boolean(),
        isDelivered: faker.datatype.boolean(),
        isSeen: faker.datatype.boolean()
      }
    }
  }

  private generate_chat(): Chat {

    return {
      id: faker.number.int({min: 1, max: 100}),
      userId: faker.number.int({min: 1, max: 10}),
      unseenMsgs: faker.number.int({min: 0, max: 5}),
      messages: Array.from({length: 3}, () => this.generate_chat_message()),
    }
  }

  private generate_chat_contact_with_chat(): ChatContactWithChat {
    const chat = this.generate_chat_contact();

    return {
      ...chat,
      ...{
        chat: {
          ...this.generate_chat(),
          ...{
            // lastMessage: faker.lorem.sentence()
            lastMessage: this.generate_chat_message()
          }
        }
      }
    }
  }

  private generate_chat_contact(): ChatContact {
    return {
      id: faker.number.int({min: 1, max: 10}),
      avatar: faker.image.avatar(),
      fullName: faker.person.fullName(),
      role: faker.person.jobTitle(),
      about: faker.person.jobDescriptor(),
      status: 'online',
      settings: {
        isTwoStepAuthVerificationEnabled: true,
        isNotificationsOn: false
      }
    }
  }

  protected generate_list_data(count: number = 15): WhatsAppResponse {
    return {
      chats: Array.from({length: 6}, () => this.generate_chat()),
      chatsContacts: Array.from({length: 6}, () => this.generate_chat_contact_with_chat()),
      contacts: Array.from({length: 5}, () => this.generate_chat_contact()),
      profileUser: this.generate_chat_contact()
    }
  }

  protected find_one(request: Request<{id: string}>): any {
    const list_data = this.get_list_data()
    return list_data.chats.find(i => i.id.toString() === request.params.id.toString())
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
