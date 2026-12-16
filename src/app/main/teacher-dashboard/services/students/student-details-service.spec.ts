import { TestBed } from '@angular/core/testing';
import { StudentDetialsService } from './student-details-service';

describe('StudentDetialsService', () => {
  let service: StudentDetialsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StudentDetialsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
