import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RemindersCardComponent } from './reminders-card-component';

describe('RemindersCardComponent', () => {
  let component: RemindersCardComponent;
  let fixture: ComponentFixture<RemindersCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RemindersCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RemindersCardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
