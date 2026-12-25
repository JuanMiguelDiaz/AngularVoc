import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { QuizItem, SampleServiceService } from '../sample-service.service';

@Component({
  standalone: false,
  selector: 'app-quiz',
  templateUrl: './quiz.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class QuizComponent implements OnInit, AfterViewInit {
  chosenSubject: string;
  quizItem?: QuizItem;
  userAnswer = '';
  showAnswer = false;
  answerCorrect = false;
  numOfOpenItems = 0;
  showNext = false;

  @ViewChild('userAnswerField') private userAnswerField?: ElementRef<HTMLTextAreaElement>;

  constructor(private route: ActivatedRoute, private vocabulary: SampleServiceService) {}

  ngOnInit() {
    this.chosenSubject = this.route.snapshot.paramMap.get('id');
    this.loadNextCard();
  }

  ngAfterViewInit() {
    this.focusOnInput();
  }

  compare() {
    this.showAnswer = true;
    if (this.quizItem?.answer === this.userAnswer) {
      this.userSaysRight();
    }
  }

  userSaysRight() {
    this.saveAnswer(true);
  }

  userSaysWrong() {
    this.saveAnswer(false);
    this.userAnswer = '';
    this.focusOnInput();
  }

  onNext() {
    this.loadNextCard();
    this.focusOnInput();
  }

  private loadNextCard() {
    this.showAnswer = false;
    this.showNext = false;
    this.answerCorrect = false;
    this.userAnswer = '';
    this.numOfOpenItems = this.vocabulary.getNumOfOpenItems(this.chosenSubject);
    this.quizItem = this.vocabulary.getRandQuizItem(this.chosenSubject);
  }

  private saveAnswer(correct: boolean) {
    if (!this.quizItem) return;
    this.quizItem = this.vocabulary.updateAfterQuiz(this.quizItem, correct);
    this.answerCorrect = correct;
    this.showNext = true;
    this.numOfOpenItems = this.vocabulary.getNumOfOpenItems(this.chosenSubject);
  }

  private focusOnInput() {
    this.userAnswerField?.nativeElement.focus();
  }
}
