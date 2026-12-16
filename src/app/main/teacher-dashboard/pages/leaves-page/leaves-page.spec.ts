import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeavesPage } from './leaves-page';

describe('LeavesPage', () => {
  let component: LeavesPage;
  let fixture: ComponentFixture<LeavesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeavesPage],
    }).compileComponents();

    fixture = TestBed.createComponent(LeavesPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
