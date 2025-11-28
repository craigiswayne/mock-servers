import {Express, Request, Response} from 'express';
import {dirname, join} from 'node:path';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';

export abstract class BaseController<T> {

  protected readonly app: Express;
  protected abstract endpoint: string

  abstract generate(): T[]

  constructor(app: Express) {
    this.app = app
    this.register_endpoint()
  }

  public register_endpoint(): void {
    this.app.get(this.endpoint, (req: Request, res: Response<T[] | { error: string }> ) => {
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
