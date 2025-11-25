import { inject, Directive } from '@angular/core';
import { Router } from '@angular/router';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import firebase from 'firebase/compat/app';
import * as firebaseui from 'firebaseui';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AuthBaseService } from '../auth.base.service';
import { AppBaseService } from '@baseapp/app.base.service';
import { AuthBaseConstants } from '../auth.base.constants';
import { AppGlobalService } from '@baseapp/app-global.service';
import { Title } from '@angular/platform-browser';
import { MessageService } from "primeng/api";
import { TranslateService } from '@ngx-translate/core';

@Directive({})
export class GoogleCloudIdentityBaseComponent{

  public router = inject(Router);
  public afAuth = inject(AngularFireAuth);
  public authBaseService = inject(AuthBaseService);
  public appBaseService = inject(AppBaseService);
  public appGlobalService = inject(AppGlobalService);
  public titleService = inject(Title);
  public messageService = inject(MessageService);
  public translateService = inject(TranslateService);
  
  ui!: any;
  app!: any;
  config!: any;
  currentStyles: any;
  appTitle: string = 'Login page';

  emailLogin: any = {
    'passwordless': {
      provider: firebase.auth.EmailAuthProvider.PROVIDER_ID,
      signInMethod: firebase.auth.EmailAuthProvider.EMAIL_LINK_SIGN_IN_METHOD,
      emailLinkSignIn: {
        url: `${window.location.origin}/#/home`, // Should match what’s in Firebase Console
        handleCodeInApp: true
      },
    },
    'passwordBased': {
      provider: firebase.auth.EmailAuthProvider.PROVIDER_ID,
      signInMethod: firebase.auth.EmailAuthProvider.EMAIL_PASSWORD_SIGN_IN_METHOD
    }
  }
  providers: any = {
    google: firebase.auth.GoogleAuthProvider.PROVIDER_ID,
    facebook: firebase.auth.FacebookAuthProvider.PROVIDER_ID,
    github: firebase.auth.GithubAuthProvider.PROVIDER_ID,
    twitter: firebase.auth.TwitterAuthProvider.PROVIDER_ID,
  }

  data: any;

  getUiConfig(loginMethod: any): any {
    let uiConfig: any = {
      signInOptions: [
        this.emailLogin[loginMethod.emailSubAuthenticationType]
       ],
      signInFlow: 'popup',
      signInSuccessUrl: null,
      credentialHelper: firebaseui.auth.CredentialHelper.NONE,
      callbacks: {
        signInSuccessWithAuthResult: async (authResult: any, redirectUrl: any) => {
          const user = authResult?.user;
          const params = {
            email: user?.email || user?.providerData[0]?.email,
            token: await user?.getIdToken(),
            passwordless: false
          };
          setTimeout(() => {
            const infoBar = document.querySelector('.firebaseui-info-bar.firebaseui-id-info-bar');
            if (infoBar instanceof HTMLElement) {
              infoBar.style.display = 'none';
            }
          }, 1);
          this.authBaseService.authenticateGci(params).subscribe((res: any) => {
            this.router.navigateByUrl(res.redirectUrl);
          }
          , (error: any) => {
              setTimeout(() => {
                location.reload();
              }, 3000);
              console.log(error);
            }
          );
          return false; 
        },
        signInFailure: (error: any) => {
          this.showMessage({ severity: 'error', summary: 'Error', detail: 'Signin Failed , Please try again', life: 5000 });
          setTimeout(() => {
            location.reload();
          }, 3000);
          console.log('Signin Failed , Please try again', error);
        }
      }
    };
    if(loginMethod.federatedSubAuthenticationType.length != 0){
      for(let provider of loginMethod.federatedSubAuthenticationType){
        let formattedProvider = {
          provider: this.providers[provider],
          scopes: [
            'profile', 
            'email'    
          ]
        }
        uiConfig.signInOptions.push(formattedProvider);
      }
    }
    return uiConfig;
  }

  showMessage(config: any) {
    this.messageService.clear();
    this.messageService.add(config);
  }

  convertStyle(style: any) {
    const converted: any = {};
  
    for (const key in style) {
      switch (key) {
        case 'backgroundColor':
          converted['background-color'] = style[key];
          break;
        case 'backgroundImage':
          converted['background-image'] = `url("../../../assets/images/${style[key]}")`;
          break;
        default:
          converted[key] = style[key];
      }
    }
  
    return converted;
  }

  setTranslationForLabels() {
    this.translateService.onLangChange.subscribe(() => {
      this.subscribeToTranslation();
    });
  }

  
  subscribeToTranslation() {
    this.translateService.get(this.titleService.getTitle()).subscribe((translatedTitle: string) => {
      this.appTitle = translatedTitle;
    });
  }

  onInit() {
    this.setTranslationForLabels();
    this.appTitle = this.translateService.instant(this.titleService.getTitle());
    this.config = this.appGlobalService.get('firebaseConfig');
    this.currentStyles = this.convertStyle(AuthBaseConstants.loginStylesMap[this.config.env]);
    if(this.config){
      this.app = initializeApp(this.config.firebaseConfig);
      this.appGlobalService.write('firebaseapp', this.app);
      this.ui =  firebaseui.auth.AuthUI.getInstance() || new firebaseui.auth.AuthUI(getAuth(this.app));
      this.ui.start("#firebaseui-auth-container", this.getUiConfig(this.config.loginMethod));
    }
  }  

  onDestroy() {
    // Cleanup: Make sure to destroy the instance when component is destroyed
    // if (this.ui) {
    //   this.ui.cleanup();  // Ensure cleanup of AuthUI instance
    //   this.ui = null;
    // }
  }

  onAfterViewInit() {
    const container = document.getElementById('firebaseui-auth-container');

    const observer = new MutationObserver(() => {
      const emailInput = container?.querySelector<HTMLInputElement>(
        'input[type="email"]'
      );
      const sendButton = container?.querySelector('button[type="submit"]');
      const cancelButton = container?.querySelector('button[type="button"]');

      if (
        emailInput &&
        sendButton &&
        this.config?.loginMethod?.emailSubAuthenticationType == 'passwordless'
      ) {
        const setEmailToLocalStorageHandler = (event: Event) => {
          const keyboardEvent = event as KeyboardEvent;
          if (
            (keyboardEvent.key === 'Enter' || event.type === 'click') &&
            emailInput &&
            emailInput.value
          ) {
            const email = emailInput.value;
            localStorage.setItem('emailForSignIn', email);
          }
        };
        $(emailInput).off().on('keypress', setEmailToLocalStorageHandler);
        $(sendButton).off().on('keydown click', setEmailToLocalStorageHandler);
      }

      if (cancelButton) {
        cancelButton.addEventListener('click', () => {
          localStorage.removeItem('emailForSignIn');
        });
      }
    });

    if (container) {
      observer.observe(container, { childList: true, subtree: true });
    }
  }

}