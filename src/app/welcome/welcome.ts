import { Component } from '@angular/core';
import { Header } from '../shared/header/header';

@Component({
  imports: [Header],
  selector: 'app-welcome',
  styleUrl: './welcome.css',
  templateUrl: './welcome.html',
  standalone: true
})
export class Welcome {}
