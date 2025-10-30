import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-form',
  standalone: true,
  imports: [ReactiveFormsModule,CommonModule],
  templateUrl: './form.component.html',
  styleUrl: './form.component.scss'
})
export class FormComponent implements OnInit {
  contactForm!: FormGroup;
  submitted = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      message: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.contactForm.valid) {
      const formData = this.contactForm.value;
      console.log('Form MFE: Sending data to shell', formData);

      // Send data to shell using CustomEvent
      const event = new CustomEvent('formSubmitted', { 
        detail: formData,
        bubbles: true,
        composed: true 
      });
      
      console.log('Form MFE: Dispatching event', event);
      window.dispatchEvent(event);
      console.log('Form MFE: Event dispatched successfully');

      this.submitted = true;
      
      // Reset form after 2 seconds
      setTimeout(() => {
        this.contactForm.reset();
        this.submitted = false;
      }, 2000);
    } else {
      console.log('Form MFE: Form is invalid', this.contactForm.errors);
    }
  }
}

