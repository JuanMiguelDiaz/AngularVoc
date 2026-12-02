import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { DomSanitizer, SafeUrl} from '@angular/platform-browser';

import { SampleServiceService } from '../sample-service.service';


@Component({
  standalone: false,
  selector: 'app-subjects',
  templateUrl: './subjects.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./subjects.component.css']
})
export class SubjectsComponent implements OnInit {
  
  public subjects = [];
  public newSubject : string = "";
  public disableNewSubject = true;
  public fileToImport: File = null;
  public downloadJsonHref: SafeUrl;

  constructor(private _sampleServiceService: SampleServiceService, private router: Router, private sanitizer: DomSanitizer) { }

  ngOnInit() {
  	this.subjects = this._sampleServiceService.getSubjects();
    this.downloadJsonHref = this.sanitizer.bypassSecurityTrustUrl(
      "data:text/json;charset=UTF-8," + encodeURIComponent(JSON.stringify(this._sampleServiceService.globalItems))
    );
  }

  goToQuiz(subject){
	  this.router.navigate(['/quiz', subject]);
  }

  goToAddItem(subject){
    this.router.navigate(['/addItem', subject]);
  }

  goToItems(subject) {
    this.router.navigate(['/items', subject]);
  }

  async handleFileInput(files: FileList) {
    await this._sampleServiceService.importFromFile(files?.item(0));
    this.ngOnInit();
  }

}
