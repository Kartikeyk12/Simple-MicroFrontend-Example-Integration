import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, NgZone } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'shell-app-0';
  receivedData: any = null;
  
  constructor(private cdr: ChangeDetectorRef, private ngZone: NgZone){
    console.log('Shell app: Setting up event listener');
    // Listen for custom events from MFE
    window.addEventListener('formSubmitted', (event: any) => {
      console.log('Shell received data:', event.detail);
      console.log('Shell: receivedData before update:', this.receivedData);
      this.ngZone.run(() => {
        this.receivedData = event.detail;
        console.log('Shell: receivedData after update:', this.receivedData);
        this.cdr.detectChanges(); // Trigger change detection
        console.log('Shell: Change detection triggered');
      });
    });
    console.log('Shell app: Event listener set up complete');
  }
    
}
