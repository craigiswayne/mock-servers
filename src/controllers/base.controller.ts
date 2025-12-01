import {Express, Request, Response} from 'express';
import {dirname, join} from 'node:path';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';

export abstract class BaseController<T> {

  protected readonly app: Express;
  protected abstract endpoint: string

  protected abstract generate_list_data(): T
  protected abstract find_one(request: Request): any
  protected abstract filter_data(data: T, query: string): T;

  constructor(app: Express) {
    this.app = app
    this.register_list_endpoint()
    this.register_get_endpoint()
  }

  protected get_list_data(): T {
    const cache_path = join(process.cwd(), `./.cache/${this.endpoint}/list.json`);
    const cache_path_directory = dirname(cache_path);
    if (existsSync(cache_path)) {
      const fileData = readFileSync(cache_path, 'utf-8');
      return JSON.parse(fileData)
    } else {
      mkdirSync(cache_path_directory, {recursive: true});
      const generated_data = this.generate_list_data();
      writeFileSync(cache_path, JSON.stringify(generated_data, null, 2));
      return generated_data;
    }
  }

  public register_list_endpoint(): void {
    this.app.get(this.endpoint, (req: Request, res: Response<T> ) => {
      const all_data = this.get_list_data();

      const search_query = req.query['q'] as string

      if (search_query) {
        console.log(`Searching for: ${search_query}`);
        const filtered_results = this.filter_data(all_data, search_query);
        res.json(filtered_results);
      } else {
        res.json(all_data);
      }
    });
  }

  public register_get_endpoint(): void {
    this.app.get(`${this.endpoint}/:id`, (req, res) => {
      const id = req.params.id;

      if (isNaN(Number(id))) {
        res.status(400).send('Invalid ID');
        return;
      }

      const found_item = this.find_one(req)
      if(found_item) {
        res.status(200).send(found_item);
      } else {
        res.status(204).send();
      }
    });
  }
}
