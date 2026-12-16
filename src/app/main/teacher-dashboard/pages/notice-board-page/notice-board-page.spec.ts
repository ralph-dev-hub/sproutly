import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoticeBoardPage } from './notice-board-page';

describe('NoticeBoardPage', () => {
  let component: NoticeBoardPage;
  let fixture: ComponentFixture<NoticeBoardPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoticeBoardPage],
    }).compileComponents();

    fixture = TestBed.createComponent(NoticeBoardPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
