import { Injectable } from '@angular/core';
import Papa from 'papaparse';

type StoredItem = Omit<QuizItem, 'ID'>;
type Vocabulary = Record<string, StoredItem>;

const STORAGE_KEY = 'quizItems';
const FINAL_PHASE = 6;
const DAYS_BY_PHASE = [0, 1, 3, 10, 30, 90];

@Injectable({
  providedIn: 'root'
})
export class SampleServiceService {
  private items: Vocabulary = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {
    1: { question: 'Hallo', answer: 'hello', subject: 'German as sample', phase: 2, due: '2018-12-25', swappedTo: 2 },
    2: { question: 'hello', answer: 'Hallo', subject: 'German as sample', phase: 2, due: '2018-12-25', swappedTo: 1 },
    3: { question: 'Tschüss', answer: 'bye', subject: 'German as sample', phase: 4, due: '2019-01-14', swappedTo: 4 },
    4: { question: 'bye', answer: 'Tschüss', subject: 'German as sample', phase: 4, due: '2018-12-01', swappedTo: 3 },
  };

  exportJson(): string {
    return JSON.stringify(this.items);
  }

  async importFromFile(file: File): Promise<void> {
    const content = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onabort = () => reject(new Error('Import cancelled'));
      reader.onload = () => resolve(reader.result as string);
      reader.readAsText(file);
    });

    const isCsv = file.type === 'text/csv' || /\.csv$/i.test(file.name);
    const items: Vocabulary = isCsv ? this.parseCsv(content) : JSON.parse(content);
    if (!items || typeof items !== 'object' || Object.values(items).some(item =>
      !item || (item.question != null && typeof item.question !== 'string') ||
      (item.answer != null && typeof item.answer !== 'string') ||
      typeof item.subject !== 'string'
    )) {
      throw new Error('Invalid vocabulary file');
    }
    this.saveProgress(items);
  }

  private parseCsv(content: string): Vocabulary {
    const { data, errors } = Papa.parse<string[]>(content, { skipEmptyLines: true });
    if (errors.length || data.some(row => row.length < 3)) {
      throw new Error('Invalid CSV');
    }

    const items: Vocabulary = {};
    const keysByText = new Map<string, string[]>();
    const textKey = (subject: string, question: string, answer: string) =>
      JSON.stringify([subject, question, answer]);

    for (const [index, row] of data.entries()) {
      const [question, answer, subject, , , phase, initialDue, nextDue] = row;
      const id = String(index + 1);
      items[id] = { question, answer, subject, phase, due: nextDue || initialDue || '' };

      const signature = textKey(subject, question, answer);
      const matchingKeys = keysByText.get(signature) ?? [];
      matchingKeys.push(id);
      keysByText.set(signature, matchingKeys);
    }

    // A pair must be unambiguous in both directions within the same subject.
    for (const [key, item] of Object.entries(items)) {
      const { subject, question, answer } = item;
      const forward = keysByText.get(textKey(subject, question, answer));
      const reverse = keysByText.get(textKey(subject, answer, question));
      if (forward.length === 1 && reverse?.length === 1 && reverse[0] !== key) {
        item.swappedTo = reverse[0];
      }
    }
    return items;
  }

  private saveProgress(items: Vocabulary) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    this.items = items;
  }

  getSubjects(): Subject[] {
    const subjects = new Map<string, Subject>();
    const today = new Date();
    for (const { subject, due } of Object.values(this.items)) {
      if (!subject) continue;
      const entry = subjects.get(subject) ?? { subject, due: 0 };
      if (new Date(due) <= today) entry.due++;
      subjects.set(subject, entry);
    }
    return [...subjects.values()];
  }

  getItemsForSubject(subject: string): QuizItem[] {
    return Object.keys(this.items)
      .filter(id => this.items[id].subject === subject)
      .map(id => this.getItem(id));
  }

  getItem(id: string): QuizItem | undefined {
    if (!Object.hasOwn(this.items, id)) return undefined;
    const { question, answer, subject, phase, due, swappedTo } = this.items[id];
    return { ID: id, question: question ?? '', answer: answer ?? '', subject, phase, due, swappedTo };
  }

  getPairedItem(id: string): QuizItem | undefined {
    const original = this.getItem(id);
    const pairId = String(original?.swappedTo ?? '');
    if (!pairId || pairId === id) return undefined;

    // Stored links from older CSV imports may point to unrelated cards.
    const pair = this.getItem(pairId);
    if (pair && String(pair.swappedTo) === id && pair.subject === original.subject &&
        pair.question === original.answer && pair.answer === original.question) {
      return pair;
    }
  }

  private persistItem({ ID, ...item }: QuizItem, items = this.items) {
    this.saveProgress({ ...items, [ID]: item });
  }

  updateItem(item: QuizItem) {
    const pair = this.getPairedItem(item.ID);
    const items = pair ? {
      ...this.items,
      [pair.ID]: { ...this.items[pair.ID], question: item.answer, answer: item.question },
    } : this.items;
    this.persistItem(item, items);
  }

  deleteItem(item: QuizItem) {
    const pair = this.getPairedItem(item.ID);
    const items = { ...this.items };
    if (pair) delete items[pair.ID];
    delete items[item.ID];
    this.saveProgress(items);
  }

  addItem(item: { question: string; answer: string; subject: string; swapped: boolean }) {
    const { question, answer, subject, swapped } = item;
    const maxId = Object.keys(this.items).reduce((max, key) => Math.max(max, parseInt(key) || 0), 0);
    const id = maxId + 1;
    const card = { question, answer, subject, phase: 1, due: new Date().toISOString().slice(0, 10) };
    const items: Vocabulary = { ...this.items, [id]: card };
    if (swapped) {
      items[id] = { ...card, swappedTo: id + 1 };
      items[id + 1] = { ...card, question: answer, answer: question, swappedTo: id };
    }
    this.saveProgress(items);
  }

  private dueIds(subject: string): string[] {
    const today = new Date();
    return Object.keys(this.items).filter(id => {
      const item = this.items[id];
      return item.subject === subject && new Date(item.due) <= today;
    });
  }

  getRandQuizItem(subject: string): QuizItem | undefined {
    const due = this.dueIds(subject);
    return due.length ? this.getItem(due[Math.floor(Math.random() * due.length)]) : undefined;
  }

  getNumOfOpenItems(subject: string) {
    return this.dueIds(subject).length;
  }

  updateAfterQuiz(item: QuizItem, answerCorrect: boolean) {
    const updated = { ...item };
    const phase = Number(item.phase);
    const days = DAYS_BY_PHASE[phase];
    if (!answerCorrect) {
      updated.phase = 1;
    } else if (phase === FINAL_PHASE) {
      updated.due = '';
    } else if (days) {
      const due = new Date();
      due.setDate(due.getDate() + days);
      updated.due = due.toISOString().slice(0, 10);
      updated.phase = phase + 1;
    }
    this.persistItem(updated);
    return updated;
  }
}

export interface Subject {
  subject: string;
  due: number;
}

export interface QuizItem {
  ID: string;
  question: string;
  answer: string;
  subject: string;
  phase: number | string;
  due: string;
  swappedTo?: number | string;
}
