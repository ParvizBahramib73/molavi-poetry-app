import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Poem } from '../../models/models';
import { PoemMeaningComponent } from './poem-meaning.component';

const example: Poem = {
  id: 1,
  title: 'آغاز مثنوی',
  fullTitle: 'مولانا / مثنوی',
  fullUrl: '/moulavi/masnavi/daftar1/sh1',
  verses: [
    { vOrder: 1, text: 'بشنو از نی چون حکایت می‌کند', position: 'RIGHT' },
    { vOrder: 2, text: 'وز جدایی‌ها شکایت می‌کند', position: 'LEFT' },
  ],
  recitations: [],
  translations: [],
};

describe('PoemMeaningComponent', () => {
  let fixture: ComponentFixture<PoemMeaningComponent>;
  let component: PoemMeaningComponent;
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PoemMeaningComponent] }).compileComponents();
    fixture = TestBed.createComponent(PoemMeaningComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('poem', example);
    fixture.detectChanges();
  });

  it('keeps explanation closed until the user asks', () => {
    expect(component.open).toBeFalse();
    expect(fixture.nativeElement.querySelector('.meaning__panel')).toBeNull();
  });

  it('shows the exact verse explanation with interpretations clearly labeled', () => {
    (fixture.nativeElement.querySelector('.meaning__trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('به زبان ساده');
    expect(fixture.nativeElement.textContent).toContain('برداشتی از مفهوم');
    expect(fixture.nativeElement.textContent).toContain('حکایت');
    expect(fixture.nativeElement.querySelector('.meaning__trigger').getAttribute('aria-expanded')).toBe('true');
  });

  it('does not invent meanings for poems missing an editorial entry', () => {
    fixture.componentRef.setInput('poem', { ...example, verses: [
      { vOrder: 1, text: 'شعری که هنوز توضیح ندارد', position: 'RIGHT' },
    ] });
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.meaning__trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('هنوز توضیح بررسی‌شده‌ای آماده نشده');
  });

  it('shows the player meaning above all stacking contexts in a native modal', () => {
    fixture.componentRef.setInput('variant', 'sheet');
    fixture.detectChanges();
    const modal = fixture.nativeElement.querySelector('dialog.meaning__dialog') as HTMLDialogElement;
    expect(modal).not.toBeNull();
    expect(modal.open).toBeFalse();
    (fixture.nativeElement.querySelector('.meaning__trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(modal.open).toBeTrue();
    expect(modal.textContent).toContain('به زبان ساده');
    (modal.querySelector('.meaning__close') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(modal.open).toBeFalse();
    expect(component.open).toBeFalse();
  });

  it('resets the panel when a new poem arrives and closes on Escape', () => {
    component.toggle();
    component.onEscape();
    expect(component.open).toBeFalse();
    component.toggle();
    fixture.componentRef.setInput('poem', { ...example, id: 2 });
    fixture.detectChanges();
    expect(component.open).toBeFalse();
  });
});
