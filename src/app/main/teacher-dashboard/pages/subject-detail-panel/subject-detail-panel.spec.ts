import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SubjectDetailPanel } from './subject-detail-panel';

describe('SubjectDetailPanel', () => {
  let component: SubjectDetailPanel;
  let fixture: ComponentFixture<SubjectDetailPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubjectDetailPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(SubjectDetailPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
