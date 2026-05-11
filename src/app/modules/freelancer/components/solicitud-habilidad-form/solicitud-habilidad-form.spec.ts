import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SolicitudHabilidadForm } from './solicitud-habilidad-form';

describe('SolicitudHabilidadForm', () => {
  let component: SolicitudHabilidadForm;
  let fixture: ComponentFixture<SolicitudHabilidadForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SolicitudHabilidadForm],
    }).compileComponents();

    fixture = TestBed.createComponent(SolicitudHabilidadForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
