import { Injectable, signal } from '@angular/core';
import { AVAILABLE_POETS, SupportedPoetId, poetForId, poetForUrl } from '../models/domain.constants';

/** A shared, lightweight poet choice; old favorites/history remain untouched. */
@Injectable({ providedIn: 'root' })
export class PoetSelectionService {
  readonly poets = AVAILABLE_POETS;
  readonly selectedId = signal<SupportedPoetId>(5);
  get selected() { return poetForId(this.selectedId()); }
  select(id: SupportedPoetId): void { this.selectedId.set(poetForId(id).id); }
  selectFromPoemUrl(url: string): void { this.selectedId.set(poetForUrl(url).id); }
}
