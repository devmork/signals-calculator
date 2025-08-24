import { NgFor } from '@angular/common';
import { Component, HostListener, signal } from '@angular/core';
import { BUTTONS, STATE } from './constants';
import { ThemeOptionDirective } from './theme-option.directive';

@Component({
  selector: 'app-root',
  imports: [NgFor, ThemeOptionDirective],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  btns = signal(BUTTONS);

  // Logic properties
  firstValue = signal(0);
  operator = signal('');
  allValues = signal('');

  // Design properties
  state = signal(STATE);
  option = signal(1);
  currentOption = signal(this.state()[0]);

  onDesignChange() {
    this.changeUI();
  }

  @HostListener('document:keydown', ['$event'])
  onHandleKeyboardEvent(event: KeyboardEvent) {
    let customKey = event.key;
    this.handleKeyboardEvent(customKey);
  }

  onPress(key: string) {
    this.analyzeKey(key);
  }

  changeUI() {
    this.option.update((c) => c + 1);
    this.option.update((v) => (v > 3 ? 1 : v));
    this.currentOption.set(this.state()[this.option() - 1]);
  }

  handleKeyboardEvent(key: string) {
    switch (key) {
      case 'Enter':
        key = '=';
        break;
      case 'Backspace':
        key = 'DEL';
        break;
      case 'Escape':
        key = 'RESET';
        break;
      case '*':
        key = 'x';
        break;
      default:
        break;
    }
    this.analyzeKey(key);
  }

  analyzeKey(key: string) {
    switch (key) {
      case '0':
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9':
        this.allValues.set(this.allValues() + key);
        break;
      case '.':
        if (this.allValues().length <= 0) {
          this.allValues.set('0.');
        }
        if (!this.allValues().includes('.')) {
          this.allValues.set(this.allValues() + key);
        }
        break;
      case '+':
      case '-':
      case 'x':
      case '/':
        if (this.operator()) {
          if (key === '-') {
            if (this.allValues()[0] !== '-') {
              this.allValues.update((v) => '-' + v);
              break;
            }
          }
        }
        if (!this.operator()) {
          this.firstValue.set(+this.allValues());
          this.allValues.set('');
          this.operator.set(key);
        } else {
          if (this.allValues() && this.allValues() !== '-') {
            this.firstValue.set(this.compute());
            this.allValues.set('');
          }
          this.operator.set(key);
        }
        break;
      case '=':
        if (this.firstValue() && this.allValues() && this.allValues() !== '-') {
          this.allValues.set(String(this.compute()));
          this.operator.set('');
          this.firstValue.set(0);
        }
        break;
      case 'DEL':
        if (this.allValues()) {
          this.allValues.update((v) => v.slice(0, v.length - 1));
        }
        break;
      case 'RESET':
        this.allValues.set('');
        this.operator.set('');
        this.firstValue.set(0);
        break;
      default:
        break;
    }
    this.allValues.set(this.lengthChecker());
  }

  lengthChecker() {
    if (this.allValues().length > 15) {
      return this.allValues().slice(0, 15);
    }
    return this.allValues();
  }

  compute() {
    let ans: number = 0;
    switch (this.operator()) {
      case '+':
        ans = this.firstValue() + +this.allValues();
        break;
      case '-':
        ans = this.firstValue() - +this.allValues();
        break;
      case 'x':
        ans = this.firstValue() * +this.allValues();
        break;
      case '/':
        ans = this.firstValue() / +this.allValues();
        break;
      default:
        break;
    }
    return Math.round(ans * 1000000000000) / 1000000000000;
  }
}
