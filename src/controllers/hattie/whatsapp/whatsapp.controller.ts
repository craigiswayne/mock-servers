import {faker} from '@faker-js/faker';
import {BaseController} from '../../base.controller';
import {Request} from 'express';

import {
  Chat,
  ChatContact,
  ChatContactWithChat,
  ChatMessage, ChatOut,
  WhatsAppResponse
} from './whatsapp.interface';

export class WhatsAppController extends BaseController<WhatsAppResponse> {

  private contacts?: ChatContact[];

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
    const messages = Array.from({length: faker.number.int({min: 0, max: 3})}, () => this.generate_chat_message());
    const allUserIDs = this.contacts!.map(i => i.id)
    return {
      id: faker.number.int({min: 1, max: 100}),
      userId: faker.number.int({min: Math.min(...allUserIDs), max: Math.max(...allUserIDs)}),
      unseenMsgs: faker.number.int({min: 0, max: messages.length}),
      messages: messages
    }
  }

  private generate_chat_contact_with_chat(): ChatContactWithChat {
    const contact = this.generate_chat_contact();

    return {
      ...contact,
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
    this.contacts = Array.from({length: 5}, () => this.generate_chat_contact())

    const chats = Array.from({length: 100}, () => this.generate_chat())
    const chatsContacts = Array.from({length: 100}, () => this.generate_chat_contact_with_chat())
    const profileUser = this.generate_chat_contact()

    return {
      chats,
      chatsContacts,
      contacts: this.contacts,
      profileUser,
    }
  }

  protected find_one(request: Request<{id: string}>): { chat: ChatOut, contact: ChatContact } | null  {
    const list_data = this.get_list_data()
    const found_this_bitch = list_data.chatsContacts.find(i => i.id.toString() === request.params.id.toString())
    if(found_this_bitch) {
      return {
        chat: found_this_bitch.chat,
        contact: list_data.contacts.find(i => i.id.toString() === request.params.id)!
      }
    }
    return null
  }

  protected filter_data(data: WhatsAppResponse, search_term: string): WhatsAppResponse {
    const lowerQuery = search_term.toLowerCase();
    const response: WhatsAppResponse = {...data}
    response.chatsContacts = data.chatsContacts.filter(contact => contact.fullName.toLowerCase().includes(lowerQuery));
    console.log(`Found ${response.chatsContacts.length} contacts`)
    return response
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
