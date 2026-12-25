import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./landing-page.component.css']
})
export class LandingPageComponent implements OnInit {

  currentYear: number;

  ngOnInit() {
    this.currentYear = new Date().getFullYear();
  }
}
