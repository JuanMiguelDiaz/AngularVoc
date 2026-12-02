import { TestBed } from '@angular/core/testing';

import { SampleServiceService } from './sample-service.service';

describe('SampleServiceService', () => {
  beforeEach(() => localStorage.clear());

  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: SampleServiceService = TestBed.inject(SampleServiceService);
    expect(service).toBeTruthy();
  });
});
