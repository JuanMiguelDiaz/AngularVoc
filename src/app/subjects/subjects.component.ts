import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

import { SampleServiceService, Subject } from '../sample-service.service';

@Component({
  standalone: false,
  selector: 'app-subjects',
  templateUrl: './subjects.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SubjectsComponent implements OnInit {

  public subjects: Subject[] = [];
  public newSubject = '';
  public importError = false;
  public downloadJsonHref: SafeUrl;

  constructor(private vocabulary: SampleServiceService, private sanitizer: DomSanitizer) { }

  ngOnInit() {
    this.refreshOverview();
  }

  private refreshOverview() {
    this.subjects = this.vocabulary.getSubjects();
    this.downloadJsonHref = this.sanitizer.bypassSecurityTrustUrl(
      `data:text/json;charset=UTF-8,${encodeURIComponent(this.vocabulary.exportJson())}`
    );
  }

  async handleFileInput(files: FileList) {
    const file = files?.item(0);
    if (!file) return;
    this.importError = false;
    try {
      await this.vocabulary.importFromFile(file);
      this.refreshOverview();
    } catch {
      this.importError = true;
    }
  }
}
