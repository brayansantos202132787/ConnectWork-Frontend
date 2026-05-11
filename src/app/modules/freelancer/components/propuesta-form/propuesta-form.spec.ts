import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropuestaForm } from './propuesta-form';

describe('PropuestaForm', () => {
  let component: PropuestaForm;
  let fixture: ComponentFixture<PropuestaForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropuestaForm],
    }).compileComponents();

    fixture = TestBed.createComponent(PropuestaForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
