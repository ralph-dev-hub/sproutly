import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MarksPage } from './marks-page';

describe('MarksPage', () => {
  let component: MarksPage;
  let fixture: ComponentFixture<MarksPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarksPage],
    }).compileComponents();

    fixture = TestBed.createComponent(MarksPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
