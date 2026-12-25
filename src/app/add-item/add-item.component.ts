import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { SampleServiceService } from '../sample-service.service';

@Component({
  standalone: false,
  selector: 'app-add-item',
  templateUrl: './add-item.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class AddItemComponent implements OnInit, AfterViewInit {
  chosenSubject: string;
  question = '';
  answer = '';
  swapped = false;
  itemsAdded = 0;

  @ViewChild('QuestionInput') private questionInput: ElementRef<HTMLTextAreaElement>;

  constructor(private route: ActivatedRoute, private vocabulary: SampleServiceService) {}

  ngOnInit() {
    this.chosenSubject = this.route.snapshot.paramMap.get('id');
  }

  ngAfterViewInit() {
    this.questionInput.nativeElement.focus();
  }

  clickedSave() {
    this.vocabulary.addItem({
      subject: this.chosenSubject,
      question: this.question,
      answer: this.answer,
      swapped: this.swapped,
    });
    this.question = '';
    this.answer = '';
    this.questionInput.nativeElement.focus();
    this.itemsAdded++;
  }
}
