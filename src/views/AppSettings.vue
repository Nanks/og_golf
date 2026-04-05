<template>
  <v-container fluid id="app-settings" class="bg2">
    <v-card>
      <v-card-title primary-title>
        <v-row class="justify-space-between">
          <span>App Settings</span>
          <v-btn text color="primary" @click="$router.go(-1)">close</v-btn>
        </v-row>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-list>
          <v-list-item @click="setPref('dark')">
            <v-list-item-content>
              <v-list-item-title><v-switch v-model="user.prefs.dark" label="Dark Mode"></v-switch></v-list-item-title>
            </v-list-item-content>
          </v-list-item>
          <v-divider></v-divider>
          <!-- <v-list-item two-line @click="setPref('course')">
            <v-list-item-content>
              <v-list-item-title>Default Course/Tees</v-list-item-title>
              <v-list-item-subtitle>{{prefs.course}} - {{prefs.tees}}</v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
          <v-divider></v-divider> -->
          <!-- <v-list-item two-line @click="setPref('players')">
            <v-list-item-content>
              <v-list-item-title>Favorite Players</v-list-item-title>
              <v-list-item-subtitle>{{favPlayers}}</v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
          <v-divider></v-divider> -->
        </v-list>
      </v-card-text>
    </v-card>
    
  </v-container>
</template>

<script>
import { fs } from '@/db'
import { setDoc, getDoc, doc } from '@firebase/firestore'

export default {
  data() {
    return {
      player: {}
    }
  },
  computed: {
    user() {
      return this.$store.getters.getUser
    },
    courses() {
      return this.$store.getters.getCourses
    },
    prefs() {
      return this.player.prefs
    },
  },
  methods: {
    setPref(type) {
      switch (type) {
        case 'dark':
          this.$vuetify.theme.dark = !this.$vuetify.theme.dark
          setDoc(doc(fs, 'players', this.user.playerKey), {prefs: {dark: this.$vuetify.theme.dark}}, {merge: true})
          this.user.prefs.dark = this.$vuetify.theme.dark
          break;
      
        default:
          break;
      }
    }
  },
  async created() {
    let p = await getDoc(doc(fs, 'players', this.user.playerKey))
    this.player = p.data()
  }
}
</script>