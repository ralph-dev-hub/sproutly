import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoticesCardComponent } from './notices-card-component';

describe('NoticesCardComponent', () => {
  let component: NoticesCardComponent;
  let fixture: ComponentFixture<NoticesCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoticesCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NoticesCardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
