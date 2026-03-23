import {Model} from '@nozbe/watermelondb';
import {tableSchema} from '@nozbe/watermelondb';

export class TaskModel extends Model {
  static table = 'tasks';

  static associations = {};

  get remoteId(): string {
    return this._getRaw('remote_id') as string;
  }
  set remoteId(value: string) {
    this._setRaw('remote_id', value);
  }

  get title(): string {
    return this._getRaw('title') as string;
  }
  set title(value: string) {
    this._setRaw('title', value);
  }

  get completed(): boolean {
    return this._getRaw('completed') as boolean;
  }
  set completed(value: boolean) {
    this._setRaw('completed', value);
  }

  get userId(): number {
    return this._getRaw('user_id') as number;
  }
  set userId(value: number) {
    this._setRaw('user_id', value);
  }

  get attachmentUri(): string | null {
    return this._getRaw('attachment_uri') as string | null;
  }
  set attachmentUri(value: string | null) {
    this._setRaw('attachment_uri', value);
  }

  get updatedAt(): number {
    return this._getRaw('updated_at') as number;
  }
  set updatedAt(value: number) {
    this._setRaw('updated_at', value);
  }
}
