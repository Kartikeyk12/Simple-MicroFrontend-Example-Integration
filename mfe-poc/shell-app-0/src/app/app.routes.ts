import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';


export const routes: Routes = [

  {
    path: '',
    loadComponent: () => {
      console.log('Loading formMfe component...');
      return loadRemoteModule('formMfe', './Component')
        .then(m => {
          console.log('FormMfe loaded successfully:', m);
          return m.FormComponent;
        })
        .catch(err => {
          console.error('Error loading formMfe:', err);
          throw err;
        });
    }
  }
];
