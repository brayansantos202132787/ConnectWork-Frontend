import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PerfilInicial } from './perfil-inicial';

describe('PerfilInicial', () => {
  let component: PerfilInicial;
  let fixture: ComponentFixture<PerfilInicial>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilInicial],
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilInicial);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
