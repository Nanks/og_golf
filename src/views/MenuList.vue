<template>
  <v-dialog v-model="dialog" fullscreen scrollable>
    <v-card tile>
      <v-card-title class="pa-0">
        <v-row no-gutters v-if="type == 'vegas'" class="vegas vegas-font black--text pa-4">Vegas</v-row>
        <v-row no-gutters v-else-if="type == 'bfg'" class="bfg bfg-font white--text pa-4">BFG</v-row>
        <v-row no-gutters v-else-if="type == 'smss'" class="smss smss-font white--text  pa-4">SM$S</v-row>
        <v-row no-gutters v-else-if="type == 'mbWed'" class="mbwed mbwed-font white--text  pa-4">Aftermath</v-row>
        <v-row no-gutters v-else-if="type == 't4g'" class="t4g t4g-font black--text  pa-4">T4G</v-row>
        <v-row no-gutters v-else-if="type == 'user'" class="headline pa-4 bg3">{{user.name}}</v-row>
      </v-card-title>
       <v-card-actions>
        <v-row class="justify-end pa-2">
          <v-btn text color="primary" to="/">close</v-btn>
        </v-row>
    </v-card-actions>
    <v-divider></v-divider>
      
      <v-card-text class="pa-0">
        
        <v-list v-if="isLive()" class="title py-0">
          <div v-for="(item, text) in menu.group.live" :key="text">
            <v-list-item :to="item.target"><v-icon class="mr-4">{{item.icon}}</v-icon>{{text}}</v-list-item>
            <v-divider></v-divider>
          </div>
        </v-list>

        <v-list v-if="type == 'user'" class="title py-0">
          <v-list-item @click="refreshApp"><v-icon class="mr-4">mdi-refresh</v-icon>Refresh App</v-list-item>
          <v-divider></v-divider>
          <v-list-item :to="'/player-stats/' + user.playerKey"><v-icon class="mr-4">mdi-card-account-details-outline</v-icon>My Stats</v-list-item>
          <v-divider></v-divider>
          <v-list-item @click="logoutOverlay = true"><v-icon class="mr-4">mdi-logout</v-icon>Log Out</v-list-item>
          <v-divider></v-divider>
          <div v-if="user.admin == 'super'">
            <v-list-item  to="/test/"><v-icon class="mr-4">mdi-account-group</v-icon>Update Groups</v-list-item>
            <v-divider></v-divider>
            <v-list-item  to="/edit-current-rounds/"><v-icon class="mr-4">mdi-playlist-edit</v-icon>Edit Live Rounds</v-list-item>
            <v-divider></v-divider>
            <v-list-item  to="/edit-all-players/"><v-icon class="mr-4">mdi-currency-usd</v-icon>Track Money</v-list-item>
            <v-divider></v-divider>
            <v-list-item  to="/edit-rounds/"><v-icon class="mr-4">mdi-cog</v-icon>Edit Rounds</v-list-item>
            <v-divider></v-divider>
            <v-list-item  to="/edit-payout/vegas"><v-icon class="mr-4">mdi-currency-usd</v-icon>Edit Vegas Payout</v-list-item>
            <v-divider></v-divider>
            <v-list-item  to="/edit-payout/mbWed"><v-icon class="mr-4">mdi-currency-usd</v-icon>Edit mbWed Payout</v-list-item>
            <v-divider></v-divider>
          </div>
        </v-list>

        <v-list v-else class="title py-0">
          <div v-for="(item, text) in menu.group.public" :key="text">
            <v-list-item :to="item.target"><v-icon class="mr-4">{{item.icon}}</v-icon>{{text}}</v-list-item>
            <v-divider></v-divider>
          </div>
        </v-list>

        <v-list v-if="isType('vegas') && type == 'vegas'" class="title py-0">
        <!-- <v-list class="title py-0"> -->
          <div v-for="(item, text) in menu.vegas" :key="text">
            <v-list-item :to="item.target"><v-icon class="mr-4">{{item.icon}}</v-icon>{{text}}</v-list-item>
            <v-divider></v-divider>
          </div>
        </v-list>

        <v-list v-if="isType('mbWed') && type == 'mbWed'" class="title py-0">
          <div v-for="(item, text) in menu.mbWed" :key="text">
            <v-list-item :to="item.target"><v-icon class="mr-4">{{item.icon}}</v-icon>{{text}}</v-list-item>
            <v-divider></v-divider>
          </div>
        </v-list>

        <v-list v-if="isType('t4g') && type == 't4g'" class="title py-0">
          <div v-for="(item, text) in menu.t4g" :key="text">
            <v-list-item :to="item.target"><v-icon class="mr-4">{{item.icon}}</v-icon>{{text}}</v-list-item>
            <v-divider></v-divider>
          </div>
        </v-list>

        <v-list v-if="isAdmin()" class="title py-0">
          <div v-for="(item, text) in menu.group.admin" :key="text">
            <v-list-item :to="item.target"><v-icon class="mr-4">{{item.icon}}</v-icon>{{text}}</v-list-item>
            <v-divider></v-divider>
          </div>
        </v-list>

      </v-card-text>
     
    </v-card>
    
    <v-overlay v-model="logoutOverlay">
        <v-card>
          <v-card-title>Logout</v-card-title>
          <v-card-text class="pb-0">
            Are you sure you want to logout?
            </v-card-text>
          <v-card-actions class="d-flex justify-end px-6">
            <v-btn text color="error" @click="logoutOverlay = false">No</v-btn>
            <v-btn text color="primary" @click="logOut">Yes</v-btn>
          </v-card-actions>
        </v-card>
    </v-overlay>
  </v-dialog>

  
</template>

<script>
import moment from 'moment'
import {fa} from '@/db'
import { mixin } from '@/js/mixin'

export default {
  name: 'MenuList',
  mixins: [mixin],
  data() {
    return {
      dialog: true,
      logoutOverlay: false,
      vegasIndex: 0,
    }
  },
  computed: {
    user() {
      return this.$store.getters.getUser
    },
    liveRounds() {
      return this.$store.getters.getLiveRounds
    },
    calendar() {
      return this.$store.getters.getCalendar
    },
    type() {
      return this.$route.params.type
    },
    year() {
      return moment().format('YYYY')
    },
    menu() {
      return {
        user: {
          public: {
            // { text: 'User Info', icon: 'mdi-account', target: '/userinfo', toggle: true },
            // { text: 'My Stats', icon: 'mdi-card-account-details-outline', target:'/mystats', toggle: true},
            'Logout': { icon: 'mdi-logout', target:'/logout/', },  
          },
          admin: {
            'Admin': { icon: 'mdi-cog', target:'/admin/' },
            // 'Test Button': { icon: 'mdi-cog', target:'test' },
          },
        },
        vegas: {
          'Birds': { icon: 'mdi-twitter', target:'/yearlong/vegas/' + this.year + '/birds/'},
          'Deuces': { icon: 'mdi-numeric-2-box-outline', target:'/yearlong/vegas/' + this.year + '/deuces/' },
          'Tee Sheet': { icon: 'mdi-golf-tee', target:'/teesheet/vegas/' + this.year },
          'Payout': { icon: 'mdi-currency-usd', target:'/payouts/vegas/' + this.year },
        },
        mbWed: {
          'Birds': { icon: 'mdi-twitter', target:'/yearlong/mbWed/' + this.year + '/birds/' },
          'Payout': { icon: 'mdi-currency-usd', target:'/payouts/mbWed/' + this.year },
        },
        group: {
          live: {
            'Live Leaderboard': { icon: 'mdi-format-list-numbered', target:'/leaders/live/' + this.type },
            'Start Round': { icon: 'mdi-checkbox-marked-outline', target:'/newround/' + this.type },
          },
          public: {
            'Calendar': { icon: 'mdi-calendar-month', target:'/calendar/' + this.type + '/' + this.year },
          },
          admin: {
            // 'Edit Calendar': { icon: 'mdi-calendar-edit', target:'/edit-calendar/' + this.type + '/' },
            'Players': { icon: 'mdi-account', target:'/players/' + this.type },
          }
        },
      }
    }
  },
  methods: {
    isLive() {
      if (this.calendar && this.type != 'user') {
        return (this.calendar.findIndex(e => e.type == this.type) >= 0)
      }
    },
    isType(t) {
      return (this.user) ? (this.user.groups.includes(t) || this.user.admin == 'super') : false
    },
    isAdmin() {
      if (this.user && this.type != 'user') {
        if (this.user.admin == 'super' || this.user.admin == this.type) return true
      }
      return false
    },
    refreshApp() {
       location.reload(true)
    },
    logOut() {
      fa.signOut()
    }
  },
}
</script>
