import { TestBed } from '@angular/core/testing';

import { SampleServiceService } from './sample-service.service';

describe('SampleServiceService', () => {
  let service: SampleServiceService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SampleServiceService);
  });

  it('can edit and delete an unpaired CSV card without affecting another subject', async () => {
    await service.importFromFile(new File([
      'one,uno,Spanish,,,1,2020-01-01,\n',
      'two,one,German,,,1,2020-01-01,2020-01-02\n',
    ], 'vocabulary.csv'));

    const card = service.getItem('1');
    expect(card.due).toBe('2020-01-01');
    expect(card.swappedTo).toBeUndefined();
    service.updateItem({ ...card, question: 'first' });
    expect(service.getItem('1').question).toBe('first');
    service.deleteItem(card);
    expect(service.getItem('1')).toBeUndefined();
    expect(service.getItem('2').question).toBe('two');
  });

  it('updates and deletes a reciprocal CSV pair', async () => {
    await service.importFromFile(new File([
      'one,uno,Spanish,,,1,2020-01-01,\n',
      'uno,one,Spanish,,,1,2020-01-01,\n',
    ], 'vocabulary.csv', { type: 'text/csv' }));

    const card = service.getItem('1');
    expect(card.swappedTo).toBe('2');
    service.updateItem({ ...card, question: 'first' });
    expect(service.getItem('2').answer).toBe('first');
    service.deleteItem(card);
    expect(service.getItemsForSubject('Spanish')).toEqual([]);
  });

  it('ignores a stale pair link already saved by an older import', async () => {
    const cards = {
      1: { question: 'one', answer: 'uno', subject: 'Spanish', swappedTo: '2' },
      2: { question: 'two', answer: 'one', subject: 'German', swappedTo: '1' },
    };
    await service.importFromFile(new File([JSON.stringify(cards)], 'cards.json'));
    service.deleteItem(service.getItem('1'));
    expect(service.getItem('2')).toMatchObject(cards[2]);
  });

  it('rejects malformed JSON and preserves the saved vocabulary', async () => {
    const cards = { 1: { question: 'one', answer: 'uno', subject: 'Spanish' } };
    await service.importFromFile(new File([JSON.stringify(cards)], 'cards.json'));
    await expect(service.importFromFile(new File(['{'], 'invalid.json'))).rejects.toThrow();
    expect(service.getItem('1')).toMatchObject(cards[1]);
    expect(JSON.parse(localStorage.getItem('quizItems'))).toEqual(cards);
  });

  it('retires phase-six cards and preserves their exact storage key', async () => {
    const cards = {
      '01': { question: 'one', answer: 'uno', subject: 'Spanish', due: '2020-01-01', phase: '6' },
      '02': { question: 'two', answer: 'dos', subject: '', due: '2020-01-01', phase: 1 },
    };
    await service.importFromFile(new File([JSON.stringify(cards)], 'cards.json'));
    expect(service.getSubjects()).toEqual([{ subject: 'Spanish', due: 1 }]);
    const card = service.getRandQuizItem('Spanish');
    expect(card.ID).toBe('01');
    service.updateAfterQuiz(card, true);
    expect(service.getNumOfOpenItems('Spanish')).toBe(0);
    expect(service.getItem('01').due).toBe('');
    expect(service.getItem('1')).toBeUndefined();
  });
});
