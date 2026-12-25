import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { SampleServiceService, QuizItem } from '../sample-service.service';

@Component({
  standalone: false,
  selector: 'app-item-list',
  templateUrl: './item-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./item-list.component.css']
})
export class ItemListComponent implements OnInit {

  subject: string;
  itemList: QuizItem[];

  constructor(private route: ActivatedRoute, private vocabulary: SampleServiceService) { }

  ngOnInit() {
    this.subject = this.route.snapshot.paramMap.get('subject');
    this.itemList = this.vocabulary.getItemsForSubject(this.subject);
  }
}
