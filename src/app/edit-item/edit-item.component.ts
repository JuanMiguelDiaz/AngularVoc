import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';

import { SampleServiceService, QuizItem } from '../sample-service.service';

@Component({
  standalone: false,
  selector: 'app-edit-item',
  templateUrl: './edit-item.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class EditItemComponent implements OnInit {

  subject: string;
  quizItem?: QuizItem;

  // TODO: Needs phase and due-date as property binding to allow editing.

  constructor(private route: ActivatedRoute, protected vocabulary: SampleServiceService, private location: Location) { }

  ngOnInit() {
    this.subject = this.route.snapshot.paramMap.get('subject');
    this.quizItem = this.vocabulary.getItem(this.route.snapshot.paramMap.get('id'));
  }

  clickSave() {
    this.vocabulary.updateItem(this.quizItem);
    this.location.back();
  }

  clickDelete() {
    this.vocabulary.deleteItem(this.quizItem);
    this.location.back();
  }
}
