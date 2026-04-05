<template>
  <div>
    <v-dialog :value="loginDialog" fullscreen scrollable>
      <v-row no-gutters justify="center">
        <v-col xs="12" sm="6">
          <v-card>
            <v-card-title>Login</v-card-title>
            <!-- <v-card-text class="pb-0">
              <v-text-field outlined dense :error-messages="emailError" label="Email" type="email" v-model="email"></v-text-field>
              <v-text-field outlined dense :error-messages="passwordError" label="Password" type="password" v-model="password"></v-text-field>
            </v-card-text>
            <v-card-actions class="d-flex justify-space-between px-6">
              <v-btn small text color="accent" to="/forgot">Forgot Password?</v-btn>
              <v-btn color="primary" @click="submitForm" :loading="loading">Login</v-btn>
            </v-card-actions>
            <div class="d-flex justify-center pa-4">OR</div> -->
            <v-card-text>
              <v-text-field outlined dense :error-messages="phoneError" label="Phone (eg 6051234567)" type="number" v-model="phone"></v-text-field>
            </v-card-text>
            <v-card-actions class="d-flex justify-space-between px-6">
              <v-btn color="primary" @click="sendCode" id="send-code" :loading="loading">Send Code</v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-dialog>

    <v-dialog :value="codeDialog" fullscreen scrollable>
      <v-row no-gutters justify="center">
        <v-col xs="12" sm="6">
          <v-card>
            <v-card-title>Enter Code</v-card-title>
            <v-card-text>
              <v-text-field outlined dense :error-messages="codeError" label="Enter Code" type="number" v-model="code"></v-text-field>
            </v-card-text>
            <v-card-actions class="d-flex justify-space-between px-6">
              <v-btn color="primary" @click="enterCode" :loading="loading">Login</v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-dialog>
    <div id="recaptcha-container"></div>
  </div>
</template>

<script>
import { signInWithEmailAndPassword, signInWithPhoneNumber, RecaptchaVerifier } from 'firebase/auth'
import { fa, playerRef } from '@/db'
import { getDocs, where, query } from '@firebase/firestore'


export default {
  name: 'Login',
  data() {
    return {
      email: null,
      password: null,
      phone: null,
      code: null,
      emailError: null,
      passwordError: null,
      phoneError: null,
      codeError: null,
      loginDialog: true,
      codeDialog: false,
      loading: false,
      appVerifier: '',
    }
  },
  computed: {
    
  },
  methods: {
    submitForm() {
      this.emailError = (!this.emailIsValid()) ? 'Invalid email address' : null
      this.passwordError = (!this.passwordIsValid()) ? 'Password must be at least 6 characters' : null
      if (!this.emailError && !this.passwordError) {
        this.loading = true
        signInWithEmailAndPassword(fa, this.email, this.password).then(() => {
          console.log('User logged in') 
          this.loading = false 
        }).catch(error => {
          console.log(error.message);
          this.$store.dispatch('setSnackbar', error.message)
          this.loading = false
        })
      }
    },
    sendCode() {
      this.phoneError = (!this.phoneIsValid()) ? 'Invalid phone number' : null
      if (!this.phoneError) {
        // const appVerifier = window.recaptchaVerifier;
        this.loading = true
        let p = "+1" + this.phone.replace(/\D/g, "")
        console.log('phone', p);
        let pRef = query(playerRef, where('phone', '==', p))
        getDocs(pRef).then(doc => {
          console.log('doc', doc);
          if (doc.docs.length > 0) {
            signInWithPhoneNumber(fa, p, this.appVerifier)
              .then((confirmationResult) => {
                window.confirmationResult = confirmationResult;
                this.loginDialog = false
                this.codeDialog = true
                this.loading = false
              }).catch((error) => {
                console.log(error);
                this.phoneError = 'Error ! SMS not sent'
                this.loading = false
            })
          } else {
            this.phoneError = 'Phone number not found'
            this.loading = false
          }
        })
      }
    },
    enterCode() {
      this.codeError = (this.codeIsValid()) ? null : 'Invalid code'
      if (!this.codeError) {
        this.loading = true
        window.confirmationResult.confirm(this.code).then(() => {
            this.loading = false
        }).catch(error => {
            this.codeError = error.message()
            this.loading = false
        })
      }
    },
    initReCaptcha(){
      setTimeout(()=>{
        window.recaptchaVerifier = new RecaptchaVerifier('send-code', {
          'size': 'invisible',
          'callback': () => {
            
          }
        }, fa);
        //
        this.appVerifier =  window.recaptchaVerifier
      },1000)
    },
    emailIsValid() {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)
    },
    passwordIsValid() {
      return (!this.password || this.password.length < 6) ? false : true
    },
    phoneIsValid() {
      return (!this.phone || this.phone.replace(/\D/g, "") < 10) ? false : true
    },
    codeIsValid() {
      console.log(this.code, !this.code, !this.code.length != 6);
      return (this.code.length == 6) ? true : false
    }
  },
  created() {
    this.initReCaptcha()
    // window.recaptchaVerifier = new RecaptchaVerifier('send-code', {
    //   'size': 'invisible',
    //   'callback': (response) => {
    //     // reCAPTCHA solved, allow signInWithPhoneNumber.
    //     onSignInSubmit();
    //   }
    // }, fa);
  }

}
</script>

<style>

</style>