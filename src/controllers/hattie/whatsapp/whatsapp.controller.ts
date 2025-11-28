import { Express, Request, Response } from 'express';
import {dirname} from 'node:path';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {faker} from '@faker-js/faker';

interface WhatsAppChat {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: Date;
  unreadCount: number;
  isOnline: boolean;
}

export class WhatsAppController {

  private readonly endpoint = '/mock/hattie/whatsapp'
  private readonly app: Express
  constructor(app: Express) {
    this.app = app
    this.register()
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

  public register(): void {
    this.app.get(this.endpoint, (req: Request, res: Response<WhatsAppChat[] | { error: string }> ) => {
      const cache_path = join(process.cwd(), `./.cache/${req.url}/${req.method.toLowerCase()}.json`);
      const cache_path_directory = dirname(cache_path);

      try {
        if (existsSync(cache_path)) {
          const fileData = readFileSync(cache_path, 'utf-8');
          res.json(JSON.parse(fileData));
        } else {
          mkdirSync(cache_path_directory, {recursive: true});
          const generated_data = this.generate();
          writeFileSync(cache_path, JSON.stringify(generated_data, null, 2));
          res.json(generated_data);
        }
      } catch (error) {
        console.error('Mock DB Error:', error);
        res.status(500).json({error: 'Failed to handle mock data'});
      }
    });
  }
}
