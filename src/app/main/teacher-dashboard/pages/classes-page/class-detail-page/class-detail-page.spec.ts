import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClassDetailPage } from './class-detail-page';

describe('ClassDetailPage', () => {
  let component: ClassDetailPage;
  let fixture: ComponentFixture<ClassDetailPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClassDetailPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ClassDetailPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
