import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContratoDetalle } from './contrato-detalle';

describe('ContratoDetalle', () => {
  let component: ContratoDetalle;
  let fixture: ComponentFixture<ContratoDetalle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContratoDetalle],
    }).compileComponents();

    fixture = TestBed.createComponent(ContratoDetalle);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
