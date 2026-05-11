import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropuestaCard } from './propuesta-card';

describe('PropuestaCard', () => {
  let component: PropuestaCard;
  let fixture: ComponentFixture<PropuestaCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropuestaCard],
    }).compileComponents();

    fixture = TestBed.createComponent(PropuestaCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
