import { AppModule } from '../app.module';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuizComponent } from './quiz.component';

describe('QuizComponent', () => {
  let component: QuizComponent;
  let fixture: ComponentFixture<QuizComponent>;

  beforeEach(() => localStorage.clear());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [provideRouter([]), {provide: ActivatedRoute, useValue: {snapshot: {paramMap: convertToParamMap({subject: 'German as sample', id: 'German as sample'})}}}],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuizComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows a question for a subject with due cards', () => {
    expect(component.quizItem?.subject).toBe('German as sample');
    expect(fixture.nativeElement.textContent).toContain('Vergleichen');
  });
});
