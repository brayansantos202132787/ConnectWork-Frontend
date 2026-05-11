import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EntregaCard } from './entrega-card';

describe('EntregaCard', () => {
  let component: EntregaCard;
  let fixture: ComponentFixture<EntregaCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntregaCard],
    }).compileComponents();

    fixture = TestBed.createComponent(EntregaCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
