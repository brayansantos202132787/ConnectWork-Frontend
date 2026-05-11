import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaldoGlobal } from './saldo-global';

describe('SaldoGlobal', () => {
  let component: SaldoGlobal;
  let fixture: ComponentFixture<SaldoGlobal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaldoGlobal],
    }).compileComponents();

    fixture = TestBed.createComponent(SaldoGlobal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
