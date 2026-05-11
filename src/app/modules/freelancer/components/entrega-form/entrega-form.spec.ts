import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EntregaForm } from './entrega-form';

describe('EntregaForm', () => {
  let component: EntregaForm;
  let fixture: ComponentFixture<EntregaForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntregaForm],
    }).compileComponents();

    fixture = TestBed.createComponent(EntregaForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
