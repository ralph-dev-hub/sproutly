import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SyllabusPage } from './syllabus-page';

describe('SyllabusPage', () => {
  let component: SyllabusPage;
  let fixture: ComponentFixture<SyllabusPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SyllabusPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SyllabusPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
