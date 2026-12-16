import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimetablePage } from './timetable-page';

describe('TimetablePage', () => {
  let component: TimetablePage;
  let fixture: ComponentFixture<TimetablePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimetablePage],
    }).compileComponents();

    fixture = TestBed.createComponent(TimetablePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
