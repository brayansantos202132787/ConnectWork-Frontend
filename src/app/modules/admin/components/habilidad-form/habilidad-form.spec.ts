import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HabilidadForm } from './habilidad-form';

describe('HabilidadForm', () => {
  let component: HabilidadForm;
  let fixture: ComponentFixture<HabilidadForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HabilidadForm],
    }).compileComponents();

    fixture = TestBed.createComponent(HabilidadForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
