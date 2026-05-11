import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecargaForm } from './recarga-form';

describe('RecargaForm', () => {
  let component: RecargaForm;
  let fixture: ComponentFixture<RecargaForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecargaForm],
    }).compileComponents();

    fixture = TestBed.createComponent(RecargaForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
