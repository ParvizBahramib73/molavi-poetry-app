import {
  ChangeDetectionStrategy, Component, ElementRef, HostListener, Input, OnChanges, ViewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Poem } from '../../models/models';
import { findPoemMeaning } from '../../core/poem-meanings';

/**
 * A deliberately small, opt-in meaning panel. Never changes player state,
 * never initiates a request and never presents an unreviewed AI interpretation.
 */
@Component({
  selector: 'app-poem-meaning',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (poem) {
      <div class="meaning" [class.meaning--sheet]="variant === 'sheet'" dir="rtl">
        <button type="button" class="meaning__trigger"
          [attr.aria-expanded]="open" [attr.aria-controls]="panelId"
          (click)="toggle()">
          <span aria-hidden="true">✦</span> معنی و مفهوم
          <span aria-hidden="true">{{ open ? '⌃' : '⌄' }}</span>
        </button>
        <ng-template #meaningBody>
          <section class="meaning__panel" [id]="panelId"
            role="region" aria-label="معنی و مفهوم شعر">
            <header class="meaning__header">
              <h2>معنی و مفهوم</h2>
              <button type="button" class="meaning__close"
                (click)="close()" aria-label="بستن معنی و مفهوم">بستن ×</button>
            </header>
            @if (meaning; as info) {
              <p class="meaning__scope">{{ info.scope }}</p>
              <h3>به زبان ساده</h3>
              <p>{{ info.simple }}</p>
              <h3>برداشتی از مفهوم</h3>
              <p>{{ info.interpretation }}</p>
              @if (info.words.length) {
                <h3>واژه‌های دشوار</h3>
                <dl>
                  @for (item of info.words; track item.word) {
                    <div><dt>{{ item.word }}</dt><dd>{{ item.meaning }}</dd></div>
                  }
                </dl>
              }
              <p class="meaning__note">این توضیح، برداشت مقدماتی برای فهم ساده‌تر شعر است و جایگزین شرح تخصصی یا نظر قطعی شاعر نیست.</p>
            } @else {
              <p class="meaning__empty">برای این شعر هنوز توضیح بررسی‌شده‌ای آماده نشده است.</p>
              <p class="meaning__note">برای جلوگیری از نمایش معنی حدسی، فقط توضیح‌های آماده و قابل بازبینی نشان داده می‌شوند.</p>
            }
          </section>
        </ng-template>
        @if (variant === 'sheet') {
          <dialog #dialog class="meaning__dialog" aria-label="معنی و مفهوم شعر"
            (click)="onDialogClick($event)" (close)="onNativeClose()">
            <ng-container [ngTemplateOutlet]="meaningBody" />
          </dialog>
        } @else if (open) {
          <ng-container [ngTemplateOutlet]="meaningBody" />
        }
      </div>
    }
  `,
  styles: [`
    :host { display: block; min-width: 0; }
    .meaning { width: 100%; font-family: Vazirmatn, system-ui, sans-serif; }
    .meaning__trigger { display: flex; align-items: center; justify-content: center; gap: .45rem;
      width: 100%; min-height: 46px; padding: .5rem .8rem; border-radius: 13px;
      border: 1px solid rgba(212,175,55,.5); background: rgba(212,175,55,.16);
      color: inherit; font: inherit; font-size: .91rem; font-weight: 700; cursor: pointer; }
    .meaning__trigger:focus-visible,.meaning__close:focus-visible { outline: 2px solid #c2982f; outline-offset: 2px; }
    .meaning__panel { box-sizing: border-box; width: 100%; margin-top: .6rem; padding: 1.15rem;
      border: 1px solid rgba(212,175,55,.38); border-radius: 17px;
      background: #f9f4e9; color: #30271c; line-height: 2; text-align: right;
      max-height: min(72vh, 680px); overflow-y: auto; overscroll-behavior: contain; }
    .meaning__header { display:flex; align-items:center; justify-content:space-between; gap:1rem; }
    .meaning__header h2 { font-size:1.12rem; margin:0; color:#694d20; }
    .meaning__close { min-height:44px; padding:.3rem .6rem; border:0; border-radius:8px;
      font:inherit; background:#ede2cb; color:#382b19; cursor:pointer; }
    .meaning__panel h3 { font-size: .98rem; color:#6a501c; margin: .8rem 0 .2rem; }
    .meaning__panel p { margin: .2rem 0 .7rem; font-size:.94rem; }
    .meaning__scope,.meaning__note { color:#695b48; font-size:.83rem !important; }
    .meaning__panel dl { margin:0; }
    .meaning__panel dl div { display:flex; align-items:baseline; gap:.65rem; padding:.2rem 0; }
    .meaning__panel dt { font-weight:800; min-width:4rem; }
    .meaning__panel dd { margin:0; }
    /* Native modal dialog is promoted to the browser top layer. Unlike fixed
       descendants, it cannot be clipped by the player's overflow:hidden or
       hidden by other stacking contexts on mobile browsers. */
    .meaning__dialog { box-sizing:border-box; position:fixed; inset:auto 0 0;
      width:100%; max-width:540px; max-height:80dvh; margin:0 auto; padding:0;
      border:0; border-radius:24px 24px 0 0; overflow-y:auto; overscroll-behavior:contain;
      color:#30271c; background:#f9f4e9; box-shadow:0 -8px 36px rgba(0,0,0,.33); }
    .meaning__dialog::backdrop { background:rgba(5,9,18,.73); }
    .meaning__dialog .meaning__panel { max-height:none; overflow:visible; margin:0;
      border:0; border-radius:24px 24px 0 0;
      padding-bottom:calc(1rem + env(safe-area-inset-bottom)); }
    @media (prefers-reduced-motion: reduce) { .meaning * { scroll-behavior:auto; } }
  `],
})
export class PoemMeaningComponent implements OnChanges {
  private static nextId = 0;
  @Input() poem: Poem | null = null;
  @Input() variant: 'sheet' | 'inline' = 'inline';
  readonly panelId = 'poem-meaning-panel-' + (++PoemMeaningComponent.nextId);
  @ViewChild('dialog') dialog?: ElementRef<HTMLDialogElement>;
  open = false;
  get meaning() { return findPoemMeaning(this.poem); }
  ngOnChanges(): void { this.close(); }
  toggle(): void {
    if (this.open) { this.close(); return; }
    if (this.variant === 'sheet') {
      const dialog = this.dialog?.nativeElement;
      if (!dialog) return;
      dialog.showModal();
    }
    this.open = true;
  }
  close(): void {
    this.open = false;
    const dialog = this.dialog?.nativeElement;
    if (dialog?.open) dialog.close();
  }
  onNativeClose(): void { this.open = false; }
  onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog?.nativeElement) this.close();
  }
  @HostListener('document:keydown.escape')
  onEscape(): void { if (this.open) this.close(); }
}
